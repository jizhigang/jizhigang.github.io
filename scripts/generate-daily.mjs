import fs from 'node:fs'
import path from 'node:path'

const API_KEY = process.env.GEMINI_API_KEY
if (!API_KEY) {
  console.log('未配置 GEMINI_API_KEY，跳过自动生成（配置仓库 Secret 后自动生效）。')
  process.exit(0)
}

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
const DATA_PATH = path.resolve(process.cwd(), 'daily/data.json')

function getBeijingDate() {
  const now = new Date(Date.now() + 8 * 3600 * 1000)
  return now.toISOString().slice(0, 10)
}

function getBeijingTimestamp() {
  const now = new Date(Date.now() + 8 * 3600 * 1000)
  return now.toISOString().replace('T', ' ').slice(0, 16)
}

async function main() {
  const today = getBeijingDate()
  const raw = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'))
  const issues = Array.isArray(raw.issues) ? raw.issues : []

  if (issues.some(i => i.date === today)) {
    console.log(`今天（${today}）的早报已存在，跳过生成。`)
    return
  }

  const nextIssueNo = issues.length > 0 ? Math.max(...issues.map(i => i.issueNo || 0)) + 1 : 1

  const prompt = `今天是 ${today}。请联网检索最近 24~48 小时**全球范围（以美国硅谷、欧洲及全球开源社区前沿动态为主，占比约 70%～80%，同时兼顾 1~2 条具有全球影响力的中国头部 AI 动态）**最值得关注的 6 条人工智能行业重点资讯（涵盖 OpenAI、Google DeepMind、Anthropic、Meta、NVIDIA、xAI、GitHub Trending 开源项目、重磅投融资、开发者工具与 DeepSeek/Qwen 等），并用简体中文输出严格合法的 JSON（不要输出任何 Markdown 代码块标记或多余解释文字）。

JSON 格式如下：
{
  "title": "本期总标题（28字以内，提炼1~2个全球最重磅看点）",
  "summary": "本期导读（60~90字，概括本期全球看点）",
  "items": [
    {
      "region": "区域标签（如：🇺🇸 硅谷前沿 / 🇪🇺 欧洲动态 / 🌐 开源生态 / 🌍 全球安全 / 🇺🇸 全球资本 / 🇨🇳 国产出海 / 🌍 国际治理）",
      "category": "分类（从：模型动态 / 产品与工具 / 开源生态 / 产业资本 / 行业治理 / 前沿观察 中选一）",
      "headline": "新闻标题（简明有力）",
      "detail": "核心事实摘要（60~100字，客观准确）",
      "takeaway": "一句话洞察（面向个人开发者或普通用户的启发，30~50字）",
      "source": "信息来源媒体或官方名称"
    }
  ]
}`

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: {
        temperature: 0.3
      }
    })
  })

  if (!resp.ok) {
    const errText = await resp.text()
    throw new Error(`Gemini API 请求失败 (${resp.status}): ${errText}`)
  }

  const result = await resp.json()
  const text = (result.candidates?.[0]?.content?.parts || [])
    .map(p => p.text || '')
    .join('\n')
    .trim()

  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error(`无法从模型输出中提取 JSON:\n${text}`)
  }

  const generated = JSON.parse(jsonMatch[0])
  if (!generated.title || !Array.isArray(generated.items) || generated.items.length === 0) {
    throw new Error('生成的早报结构不完整')
  }

  const newIssue = {
    date: today,
    issueNo: nextIssueNo,
    title: generated.title,
    summary: generated.summary || '',
    items: generated.items
  }

  const nextData = {
    updatedAt: getBeijingTimestamp(),
    issues: [newIssue, ...issues].slice(0, 60)
  }

  fs.writeFileSync(DATA_PATH, JSON.stringify(nextData, null, 2) + '\n', 'utf8')
  console.log(`已生成第 ${nextIssueNo} 期早报（${today}），共 ${newIssue.items.length} 条资讯。`)
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
