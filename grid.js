// Archive field: the kit's corner / step pattern rendered on canvas.
// Each tile can sit anywhere between its two states (t = 0 corner, t = 1 step);
// the pointer pushes nearby tiles into their in-between frames.
// Static single frame for reduced motion; paused offscreen and in hidden tabs.

const lerp = (a, b, t) => a + (b - a) * t;

// Both states decomposed into three rectangles [x, y, w, h] in a unit tile.
const BAR = 0.2;
const C = 1 / 3;
const CORNER = [[0, BAR, BAR, 1 - BAR], [0, 0, 0.5, BAR], [0.5, 0, 0.5, BAR]];
const STEP = [[0, 2 * C, C, C], [C, C, C, C], [2 * C, 0, C, C]];

export function createGrid(canvas, { reduced = false } = {}) {
  const ctx = canvas.getContext('2d', { alpha: true });
  let w = 0, h = 0, dpr = 1, tiles = [], raf = 0, visible = true, running = false;
  const pointer = { x: -9999, y: -9999, active: false };
  let amber = null;
  let lastIdle = 0;
  let idleTimer = 0;
  let lastActivity = performance.now();

  function layout() {
    const rect = canvas.getBoundingClientRect();
    w = rect.width; h = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const narrow = w < 700;
    const pitch = narrow ? 58 : Math.max(64, Math.min(96, w / 18));
    const size = pitch * 0.56;
    const cols = Math.ceil(w / pitch) + 1;
    const rows = Math.ceil(h / pitch) + 1;
    const ox = (w - (cols - 1) * pitch - size) / 2;
    const oy = (h - (rows - 1) * pitch - size) / 2;
    tiles = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const base = (r + c) % 2; // 0 corner, 1 step
        tiles.push({ x: ox + c * pitch, y: oy + r * pitch, s: size, base, t: base, target: base, glow: 0, glowTarget: 0 });
      }
    }
    // Amber belongs to the slogan's cell in the hero, so the field itself stays parchment-only.
    amber = null;
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const tile of tiles) {
      const alpha = 0.1 + tile.glow * 0.5;
      const isAmber = tile === amber;
      ctx.fillStyle = isAmber ? 'rgba(217,164,65,0.95)' : `rgba(242,238,227,${alpha.toFixed(3)})`;
      for (let i = 0; i < 3; i++) {
        const a = CORNER[i], b = STEP[i];
        const x = tile.x + lerp(a[0], b[0], tile.t) * tile.s;
        const y = tile.y + lerp(a[1], b[1], tile.t) * tile.s;
        const rw = lerp(a[2], b[2], tile.t) * tile.s;
        const rh = lerp(a[3], b[3], tile.t) * tile.s;
        ctx.fillRect(x, y, rw + 0.4, rh + 0.4);
      }
    }
  }

  function tick(now) {
    raf = 0;
    if (!visible) { running = false; return; }
    const radius = Math.max(140, Math.min(w, h) * 0.22);
    let moving = false;
    // ambient: every ~1.6s one random tile drifts to its opposite state and back,
    // only within 5s of load or of the visitor's last pointer movement (WCAG 2.2.2)
    if (now - lastActivity < 5000 && now - lastIdle > 1600 && tiles.length) {
      lastIdle = now;
      const tile = tiles[Math.floor(Math.random() * tiles.length)];
      if (tile !== amber) { tile.target = 1 - tile.base; tile.idleUntil = now + 1400; }
    }
    for (const tile of tiles) {
      const cx = tile.x + tile.s / 2, cy = tile.y + tile.s / 2;
      const d = pointer.active ? Math.hypot(cx - pointer.x, cy - pointer.y) : Infinity;
      const influence = d < radius ? 1 - d / radius : 0;
      if (influence > 0) {
        tile.target = tile.base === 0 ? influence : 1 - influence;
        tile.glowTarget = influence;
      } else {
        if (!tile.idleUntil || now > tile.idleUntil) tile.target = tile.base;
        tile.glowTarget = 0;
      }
      const dt = tile.target - tile.t;
      const dg = tile.glowTarget - tile.glow;
      if (Math.abs(dt) > 0.001 || Math.abs(dg) > 0.001) {
        tile.t += dt * 0.14;
        tile.glow += dg * 0.12;
        moving = true;
      } else {
        tile.t = tile.target; tile.glow = tile.glowTarget;
      }
    }
    // settle: once nothing moves and no pointer is near, drop to a slow idle cadence
    draw();
    if (moving || pointer.active) raf = requestAnimationFrame(tick);
    else if (now - lastActivity < 5000) idleTimer = setTimeout(() => { if (running) raf = requestAnimationFrame(tick); }, 400);
    // otherwise dormant: no frames are drawn until the pointer moves again (onMove restarts it)
  }

  function start() {
    if (reduced || running) return;
    running = true;
    raf = requestAnimationFrame(tick);
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    clearTimeout(idleTimer);
    raf = 0;
  }

  const onMove = event => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = pointer.y >= 0 && pointer.y <= rect.height;
    if (pointer.active) {
      lastActivity = performance.now();
      if (running && !raf) { clearTimeout(idleTimer); raf = requestAnimationFrame(tick); }
    }
  };
  const onLeave = () => { pointer.active = false; };
  const onVisibility = () => { if (document.hidden) stop(); else if (visible) start(); };

  let resizeTimer = 0;
  const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(layout, 150); };

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start(); else stop();
  });

  layout();
  if (!reduced) {
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVisibility);
    io.observe(canvas);
  }
  window.addEventListener('resize', onResize);

  return {
    destroy() {
      stop();
      io.disconnect();
      clearTimeout(resizeTimer);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    }
  };
}
