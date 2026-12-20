(() => {
  if (window.__ZG_EFFECTS_LOADED__) return;
  window.__ZG_EFFECTS_LOADED__ = true;

  const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  const prefs = {
    scene: localStorage.getItem('zg_fx_scene') || 'snow', // snow | stars | sakura | off
    pet: localStorage.getItem('zg_fx_pet') !== 'off',
    cursor: !isTouch && localStorage.getItem('zg_fx_cursor') !== 'off'
  };

  function savePrefs() {
    localStorage.setItem('zg_fx_scene', prefs.scene);
    localStorage.setItem('zg_fx_pet', prefs.pet ? 'on' : 'off');
    localStorage.setItem('zg_fx_cursor', prefs.cursor ? 'on' : 'off');
  }

  // 注入样式
  const style = document.createElement('style');
  style.textContent = `
    #zg-fx-canvas {
      position: fixed; inset: 0; width: 100vw; height: 100vh;
      pointer-events: none; z-index: 9990;
    }

    /* 自定义光环光标 */
    body.zg-custom-cursor, body.zg-custom-cursor a, body.zg-custom-cursor button {
      cursor: none !important;
    }
    #zg-cursor-dot, #zg-cursor-ring {
      position: fixed; left: 0; top: 0; pointer-events: none; z-index: 10002;
      transform: translate(-50%, -50%); transition: opacity 0.2s;
    }
    #zg-cursor-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: #07c160; box-shadow: 0 0 12px rgba(7, 193, 96, 0.9);
    }
    #zg-cursor-ring {
      width: 34px; height: 34px; border-radius: 50%;
      border: 1.5px solid rgba(7, 193, 96, 0.65);
      background: rgba(7, 193, 96, 0.06);
      transition: width 0.18s ease, height 0.18s ease, background 0.18s ease, border-color 0.18s ease;
    }
    #zg-cursor-ring.hovering {
      width: 50px; height: 50px;
      background: rgba(7, 193, 96, 0.14);
      border-color: rgba(7, 193, 96, 0.95);
    }
    #zg-cursor-ring.clicking {
      width: 24px; height: 24px;
      background: rgba(7, 193, 96, 0.25);
    }

    /* 3D 卡片聚光灯 */
    .zg-tilt-card {
      position: relative;
      transform-style: preserve-3d;
      will-change: transform;
      overflow: hidden;
    }
    .zg-tilt-card::after {
      content: "";
      position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
      opacity: 0; transition: opacity 0.25s ease;
      background: radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), rgba(7, 193, 96, 0.14), transparent 65%);
    }
    .zg-tilt-card:hover::after { opacity: 1; }

    /* 桌面互动萌宠 */
    #zg-pet {
      position: fixed; right: 24px; bottom: 82px; z-index: 9996;
      width: 84px; user-select: none; touch-action: none;
      display: flex; flex-direction: column; align-items: center;
      transition: filter 0.2s ease;
    }
    #zg-pet.hidden { display: none; }
    #zg-pet-bubble {
      position: absolute; bottom: 92px; right: 0;
      min-width: 150px; max-width: 220px;
      background: rgba(17, 24, 39, 0.92); color: #fff;
      font-size: 12px; line-height: 1.5; padding: 8px 12px;
      border-radius: 14px; box-shadow: 0 10px 24px rgba(0,0,0,0.22);
      opacity: 0; transform: translateY(8px) scale(0.95);
      pointer-events: none; transition: all 0.22s ease; text-align: center;
    }
    #zg-pet-bubble.show { opacity: 1; transform: translateY(0) scale(1); }
    #zg-pet-svg {
      width: 78px; height: 78px; filter: drop-shadow(0 10px 16px rgba(15, 23, 42, 0.22));
      animation: zgPetBob 2.8s ease-in-out infinite;
    }
    #zg-pet.sleeping #zg-pet-svg { animation: zgPetSleep 3.6s ease-in-out infinite; opacity: 0.88; }
    @keyframes zgPetBob {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-6px); }
    }
    @keyframes zgPetSleep {
      0%, 100% { transform: translateY(0px) scaleY(0.96); }
      50% { transform: translateY(2px) scaleY(0.92); }
    }
    .zg-heart {
      position: fixed; pointer-events: none; z-index: 10001; font-size: 16px;
      animation: zgHeartFly 0.95s ease-out forwards;
    }
    @keyframes zgHeartFly {
      0% { opacity: 1; transform: translate(-50%, 0) scale(0.7); }
      100% { opacity: 0; transform: translate(-50%, -58px) scale(1.25); }
    }

    /* 悬浮特效控制台 */
    #zg-fx-dock {
      position: fixed; right: 20px; bottom: 20px; z-index: 9998;
      display: flex; flex-direction: column; align-items: flex-end; gap: 10px;
    }
    #zg-fx-toggle {
      border: 1px solid rgba(7, 193, 96, 0.35);
      background: rgba(20, 26, 34, 0.88); color: #fff;
      backdrop-filter: blur(12px);
      padding: 9px 15px; border-radius: 999px; font-size: 13px; font-weight: 700;
      box-shadow: 0 10px 26px rgba(15, 23, 42, 0.22);
      display: inline-flex; align-items: center; gap: 6px;
    }
    #zg-fx-panel {
      display: none; width: 236px;
      background: rgba(20, 26, 34, 0.94); color: #f3f4f6;
      backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.12);
      border-radius: 18px; padding: 14px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);
      font-size: 12.5px;
    }
    #zg-fx-panel.open { display: block; }
    .zg-p-title { font-weight: 700; color: #9ca3af; font-size: 11px; margin-bottom: 8px; }
    .zg-scene-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; margin-bottom: 12px; }
    .zg-chip {
      border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.06);
      color: #e5e7eb; padding: 7px 8px; border-radius: 10px; font-size: 12px; font-weight: 600;
      text-align: center;
    }
    .zg-chip.active { background: #07c160; color: #fff; border-color: #07c160; }
    .zg-row {
      display: flex; align-items: center; justify-content: space-between;
      padding: 7px 2px; border-top: 1px solid rgba(255,255,255,0.08);
    }
    .zg-switch {
      padding: 4px 10px; border-radius: 999px; border: none; font-size: 11px; font-weight: 700;
      background: rgba(255,255,255,0.12); color: #9ca3af;
    }
    .zg-switch.on { background: #07c160; color: #fff; }
  `;
  document.head.appendChild(style);

  // ============== 1. 全屏粒子 Canvas（飘雪 / 星空 / 樱花 + 点击烟花 + 光标星尘） ==============
  const canvas = document.createElement('canvas');
  canvas.id = 'zg-fx-canvas';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let W = innerWidth, H = innerHeight;
  function resize() {
    W = canvas.width = innerWidth;
    H = canvas.height = innerHeight;
  }
  resize();
  addEventListener('resize', resize);

  const mouse = { x: -999, y: -999, active: false };
  let particles = [];
  const bursts = [];
  const trails = [];

  function initSceneParticles() {
    particles = [];
    if (prefs.scene === 'off') return;
    const count = Math.min(isTouch ? 45 : 85, Math.floor((W * H) / 16000));
    for (let i = 0; i < count; i++) {
      particles.push(makeParticle(true));
    }
  }

  function makeParticle(randomY = false) {
    if (prefs.scene === 'snow') {
      return {
        x: Math.random() * W,
        y: randomY ? Math.random() * H : -12,
        r: 1.5 + Math.random() * 3.8,
        vy: 0.65 + Math.random() * 1.4,
        vx: (Math.random() - 0.5) * 0.6,
        sway: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.6
      };
    }
    if (prefs.scene === 'sakura') {
      return {
        x: Math.random() * W,
        y: randomY ? Math.random() * H : -16,
        r: 5 + Math.random() * 6,
        vy: 0.8 + Math.random() * 1.2,
        vx: -0.6 - Math.random() * 0.8,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.05,
        alpha: 0.55 + Math.random() * 0.4
      };
    }
    // stars
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.3 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      alpha: 0.35 + Math.random() * 0.55
    };
  }

  function spawnBurst(x, y) {
    const colors = ['#07c160', '#38bdf8', '#f59e0b', '#f43f5e', '#a855f7'];
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.3;
      const spd = 1.6 + Math.random() * 3.2;
      bursts.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 2.5,
        life: 1,
        color: colors[i % colors.length]
      });
    }
  }

  function tickCanvas() {
    ctx.clearRect(0, 0, W, H);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    // 氛围粒子
    if (prefs.scene === 'snow') {
      for (const p of particles) {
        p.sway += 0.02;
        p.x += p.vx + Math.sin(p.sway) * 0.45;
        p.y += p.vy;
        // 鼠标轻拂推开雪花
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 100 && dist > 0) {
          p.x += (dx / dist) * 1.8;
          p.y += (dy / dist) * 0.8;
        }
        if (p.y > H + 12) { p.y = -12; p.x = Math.random() * W; }
        if (p.x < -12) p.x = W + 12;
        if (p.x > W + 12) p.x = -12;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(255, 255, 255, ${p.alpha})`
          : `rgba(148, 197, 255, ${Math.min(0.9, p.alpha + 0.15)})`;
        ctx.shadowColor = isDark ? 'rgba(255,255,255,0.6)' : 'rgba(56,189,248,0.45)';
        ctx.shadowBlur = 6;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    } else if (prefs.scene === 'sakura') {
      for (const p of particles) {
        p.x += p.vx + Math.sin(p.rot) * 0.5;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > H + 20 || p.x < -20) {
          p.y = -16; p.x = Math.random() * (W + 120);
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(251, 146, 179, ${p.alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (prefs.scene === 'stars') {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? `rgba(52, 211, 153, ${p.alpha})` : `rgba(7, 193, 96, ${p.alpha * 0.85})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 110) {
            ctx.strokeStyle = `rgba(16, 185, 129, ${(1 - d / 110) * 0.18})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 140) {
          ctx.strokeStyle = `rgba(16, 185, 129, ${(1 - dm / 140) * 0.38})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
    }

    // 光标星尘尾迹
    for (let i = trails.length - 1; i >= 0; i--) {
      const t = trails[i];
      t.life -= 0.045;
      t.y -= 0.35;
      if (t.life <= 0) { trails.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r * t.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(16, 185, 129, ${t.life * 0.55})`;
      ctx.fill();
    }

    // 点击烟花微粒
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx; b.y += b.vy;
      b.vx *= 0.94; b.vy *= 0.94;
      b.life -= 0.032;
      if (b.life <= 0) { bursts.splice(i, 1); continue; }
      ctx.globalAlpha = b.life;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(tickCanvas);
  }
  initSceneParticles();
  requestAnimationFrame(tickCanvas);

  // ============== 2. 自定义流光光标 ==============
  const dot = document.createElement('div'); dot.id = 'zg-cursor-dot';
  const ring = document.createElement('div'); ring.id = 'zg-cursor-ring';
  document.body.append(dot, ring);

  let rx = -100, ry = -100;
  function updateCursorState() {
    if (prefs.cursor && !isTouch) {
      document.body.classList.add('zg-custom-cursor');
      dot.style.display = 'block';
      ring.style.display = 'block';
    } else {
      document.body.classList.remove('zg-custom-cursor');
      dot.style.display = 'none';
      ring.style.display = 'none';
    }
  }
  updateCursorState();

  function animateRing() {
    if (prefs.cursor && !isTouch) {
      rx += (mouse.x - rx) * 0.18;
      ry += (mouse.y - ry) * 0.18;
      dot.style.left = `${mouse.x}px`;
      dot.style.top = `${mouse.y}px`;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
    }
    requestAnimationFrame(animateRing);
  }
  requestAnimationFrame(animateRing);

  let lastTrail = 0;
  addEventListener('mousemove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
    const interactive = e.target.closest && e.target.closest('a, button, select, .project-item, .game-card, #zg-pet');
    ring.classList.toggle('hovering', Boolean(interactive));

    if (prefs.cursor && !isTouch && performance.now() - lastTrail > 24) {
      lastTrail = performance.now();
      trails.push({ x: e.clientX, y: e.clientY, r: 2.8, life: 1 });
    }
    updatePetEyes(e.clientX, e.clientY);
  });

  addEventListener('mousedown', e => {
    ring.classList.add('clicking');
    spawnBurst(e.clientX, e.clientY);
  });
  addEventListener('mouseup', () => ring.classList.remove('clicking'));

  // ============== 3. 3D 卡片微倾与聚光灯高光 ==============
  if (!isTouch) {
    document.querySelectorAll('.card, .project-item, .game-card').forEach(card => {
      card.classList.add('zg-tilt-card');
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        const rotY = ((x / rect.width) - 0.5) * 5;
        const rotX = ((y / rect.height) - 0.5) * -5;
        card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ============== 4. 互动桌面萌宠「小刚喵」 ==============
  const petWrap = document.createElement('div');
  petWrap.id = 'zg-pet';
  petWrap.innerHTML = `
    <div id="zg-pet-bubble">喵~ 欢迎来 zhigang.cc ✨</div>
    <svg id="zg-pet-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <!-- 尾巴 -->
      <path d="M90 88 Q112 78 106 58" fill="none" stroke="#1f2937" stroke-width="10" stroke-linecap="round"/>
      <!-- 身体 -->
      <ellipse cx="60" cy="86" rx="34" ry="26" fill="#1f2937"/>
      <ellipse cx="60" cy="91" rx="20" ry="15" fill="#374151"/>
      <!-- 耳朵 -->
      <polygon points="28,46 34,16 54,36" fill="#1f2937"/>
      <polygon points="92,46 86,16 66,36" fill="#1f2937"/>
      <polygon points="33,40 37,24 48,36" fill="#f472b6"/>
      <polygon points="87,40 83,24 72,36" fill="#f472b6"/>
      <!-- 头部 -->
      <ellipse cx="60" cy="54" rx="34" ry="28" fill="#1f2937"/>
      <!-- 霓虹绿项圈 -->
      <path d="M35 74 Q60 84 85 74" fill="none" stroke="#07c160" stroke-width="6" stroke-linecap="round"/>
      <circle cx="60" cy="81" r="5" fill="#fbbf24"/>
      <!-- 眼白 -->
      <circle cx="46" cy="52" r="9.5" fill="#ffffff"/>
      <circle cx="74" cy="52" r="9.5" fill="#ffffff"/>
      <!-- 会追踪鼠标的瞳孔 -->
      <circle id="zg-eye-l" cx="46" cy="52" r="5" fill="#0f172a"/>
      <circle id="zg-eye-r" cx="74" cy="52" r="5" fill="#0f172a"/>
      <circle cx="48" cy="50" r="1.8" fill="#ffffff"/>
      <circle cx="76" cy="50" r="1.8" fill="#ffffff"/>
      <!-- 鼻子与微笑 -->
      <polygon points="57,60 63,60 60,64" fill="#f472b6"/>
      <path d="M53 66 Q56.5 70 60 66 Q63.5 70 67 66" fill="none" stroke="#e5e7eb" stroke-width="2.2" stroke-linecap="round"/>
      <!-- 腮红 -->
      <ellipse cx="34" cy="60" rx="5" ry="3" fill="rgba(244,114,182,0.45)"/>
      <ellipse cx="86" cy="60" rx="5" ry="3" fill="rgba(244,114,182,0.45)"/>
    </svg>
  `;
  document.body.appendChild(petWrap);

  const bubble = document.getElementById('zg-pet-bubble');
  const eyeL = document.getElementById('zg-eye-l');
  const eyeR = document.getElementById('zg-eye-r');
  let bubbleTimer = null;

  const PET_LINES = [
    '喵~ 欢迎来到 zhigang.cc ✨',
    '摸摸头，今天写代码零 Bug！',
    '试试右下角切换 ❄️飘雪 / ✨星空 / 🌸樱花！',
    '点上面可以玩 5 款摸鱼小游戏哦 🎮',
    '去看看今天的全球 AI 每日早报吧 📰',
    '把我拖到屏幕任意角落都行，双击我可以睡觉 💤',
    '咕噜咕噜… 你已经获得 +10 幸运值 ❤️'
  ];

  function say(text) {
    bubble.textContent = text;
    bubble.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove('show'), 3200);
  }

  function updatePetEyes(mx, my) {
    if (!prefs.pet || petWrap.classList.contains('sleeping')) return;
    const rect = petWrap.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const ang = Math.atan2(my - cy, mx - cx);
    const ox = Math.cos(ang) * 3.2;
    const oy = Math.sin(ang) * 3.2;
    eyeL.setAttribute('cx', (46 + ox).toFixed(1));
    eyeL.setAttribute('cy', (52 + oy).toFixed(1));
    eyeR.setAttribute('cx', (74 + ox).toFixed(1));
    eyeR.setAttribute('cy', (52 + oy).toFixed(1));
  }

  function spawnHeart(x, y) {
    const h = document.createElement('div');
    h.className = 'zg-heart';
    h.textContent = ['❤️', '✨', '💚', '🐾'][Math.floor(Math.random() * 4)];
    h.style.left = `${x}px`;
    h.style.top = `${y}px`;
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 950);
  }

  // 拖拽 + 点击互动
  let dragging = false, moved = false, dragOffX = 0, dragOffY = 0;
  petWrap.addEventListener('pointerdown', e => {
    dragging = true; moved = false;
    const r = petWrap.getBoundingClientRect();
    dragOffX = e.clientX - r.left;
    dragOffY = e.clientY - r.top;
    petWrap.setPointerCapture(e.pointerId);
  });
  petWrap.addEventListener('pointermove', e => {
    if (!dragging) return;
    moved = true;
    petWrap.style.right = 'auto';
    petWrap.style.bottom = 'auto';
    petWrap.style.left = `${Math.max(0, Math.min(W - 84, e.clientX - dragOffX))}px`;
    petWrap.style.top = `${Math.max(0, Math.min(H - 84, e.clientY - dragOffY))}px`;
  });
  petWrap.addEventListener('pointerup', e => {
    dragging = false;
    if (!moved) {
      petWrap.classList.remove('sleeping');
      spawnHeart(e.clientX, e.clientY - 16);
      say(PET_LINES[Math.floor(Math.random() * PET_LINES.length)]);
    }
  });
  petWrap.addEventListener('dblclick', () => {
    const sleep = petWrap.classList.toggle('sleeping');
    say(sleep ? 'zzZ… 我先打个盹 💤' : '喵！精神满满醒来啦 ⚡');
  });

  function updatePetState() {
    petWrap.classList.toggle('hidden', !prefs.pet);
  }
  updatePetState();
  if (prefs.pet) setTimeout(() => say('喵~ 冬天啦，给你下了场雪 ❄️'), 1100);

  // ============== 5. 右下角特效控制台 ==============
  const dock = document.createElement('div');
  dock.id = 'zg-fx-dock';
  dock.innerHTML = `
    <div id="zg-fx-panel">
      <div class="zg-p-title">氛围粒子特效</div>
      <div class="zg-scene-grid">
        <button class="zg-chip" data-scene="snow">❄️ 冬日飘雪</button>
        <button class="zg-chip" data-scene="stars">✨ 极客星空</button>
        <button class="zg-chip" data-scene="sakura">🌸 樱花飘落</button>
        <button class="zg-chip" data-scene="off">🚫 关闭粒子</button>
      </div>
      <div class="zg-row">
        <span>🐾 桌面萌宠</span>
        <button class="zg-switch" id="zg-sw-pet">开</button>
      </div>
      ${!isTouch ? `
      <div class="zg-row">
        <span>🖱️ 炫酷光标</span>
        <button class="zg-switch" id="zg-sw-cursor">开</button>
      </div>` : ''}
    </div>
    <button id="zg-fx-toggle">✨ 特效</button>
  `;
  document.body.appendChild(dock);

  const panel = document.getElementById('zg-fx-panel');
  const toggleBtn = document.getElementById('zg-fx-toggle');
  const swPet = document.getElementById('zg-sw-pet');
  const swCursor = document.getElementById('zg-sw-cursor');

  function syncDockUI() {
    panel.querySelectorAll('.zg-chip').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.scene === prefs.scene);
    });
    swPet.classList.toggle('on', prefs.pet);
    swPet.textContent = prefs.pet ? '已开启' : '已关闭';
    if (swCursor) {
      swCursor.classList.toggle('on', prefs.cursor);
      swCursor.textContent = prefs.cursor ? '已开启' : '已关闭';
    }
  }
  syncDockUI();

  toggleBtn.onclick = () => panel.classList.toggle('open');
  panel.querySelectorAll('.zg-chip').forEach(btn => {
    btn.onclick = () => {
      prefs.scene = btn.dataset.scene;
      savePrefs();
      initSceneParticles();
      syncDockUI();
      if (prefs.pet) {
        const msgMap = { snow: '下雪啦 ❄️ 鼠标可以吹雪哦', stars: '进入极客星空模式 ✨', sakura: '浪漫樱花雨来啦 🌸', off: '已切换为极简无粒子模式' };
        say(msgMap[prefs.scene]);
      }
    };
  });

  swPet.onclick = () => {
    prefs.pet = !prefs.pet;
    savePrefs();
    updatePetState();
    syncDockUI();
  };

  if (swCursor) {
    swCursor.onclick = () => {
      prefs.cursor = !prefs.cursor;
      savePrefs();
      updateCursorState();
      syncDockUI();
    };
  }
})();
