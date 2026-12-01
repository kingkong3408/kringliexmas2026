(() => {
  const canvas = document.getElementById('winter-snow');
  const context = canvas?.getContext('2d');
  const toggle = document.querySelector('.snow-toggle');
  if (!canvas || !context || !toggle) return;

  const preferenceKey = 'kringlie-christmas-2026-snow';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let storedPreference = null;
  try { storedPreference = localStorage.getItem(preferenceKey); } catch {}
  let enabled = !reducedMotion.matches && storedPreference !== 'off';
  let width = 0;
  let height = 0;
  let animationFrame = null;
  let lastFrameTime = 0;
  let elapsed = 0;
  let flakes = [];
  const random = (min, max) => min + Math.random() * (max - min);

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const density = Math.max(0.35, Math.min(1.5, width * height / 1100000));
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    // Quiet distant snow, a middle layer, and just a few soft nearby flakes.
    const layers = [
      { count: 74, radius: [0.55, 1.1], speed: [10, 20], opacity: [0.13, 0.28], drift: [2, 5] },
      { count: 38, radius: [1.1, 1.8], speed: [20, 34], opacity: [0.23, 0.43], drift: [4, 8] },
      { count: 12, radius: [2.1, 3.1], speed: [30, 44], opacity: [0.18, 0.32], drift: [6, 12] }
    ];
    flakes = layers.flatMap((layer, depth) =>
      Array.from({ length: Math.round(layer.count * density) }, () => ({
        x: random(-20, width + 20),
        y: random(-20, height + 20),
        radius: random(...layer.radius),
        speed: random(...layer.speed),
        opacity: random(...layer.opacity),
        drift: random(...layer.drift),
        phase: random(0, Math.PI * 2),
        depth
      }))
    );
    if (!enabled) context.clearRect(0, 0, width, height);
  }

  function paint(delta) {
    elapsed += delta;
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#f8f5ed';
    const breeze = Math.sin(elapsed / 12) * 3;
    for (const flake of flakes) {
      flake.x += (flake.drift + breeze + Math.sin(elapsed / 3 + flake.phase) * 5) * delta;
      flake.y += flake.speed * delta;
      if (flake.y > height + 12) { flake.y = -12; flake.x = random(-20, width + 20); }
      if (flake.x > width + 20) flake.x = -20;
      if (flake.x < -20) flake.x = width + 20;
      context.globalAlpha = flake.opacity;
      context.shadowColor = '#ffffff60';
      context.shadowBlur = flake.depth === 2 ? 2 : 0;
      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    context.shadowBlur = 0;
  }

  function tick(time) {
    animationFrame = null;
    if (!enabled || document.hidden) return;
    const delta = lastFrameTime ? Math.min((time - lastFrameTime) / 1000, 0.05) : 0;
    lastFrameTime = time;
    paint(delta);
    animationFrame = requestAnimationFrame(tick);
  }

  function syncAnimation() {
    if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    animationFrame = null;
    lastFrameTime = 0;
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.textContent = enabled ? '❄ Snow: On' : '❄ Snow: Off';
    if (enabled && !document.hidden) animationFrame = requestAnimationFrame(tick);
    else if (!enabled) context.clearRect(0, 0, width, height);
  }

  toggle.addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem(preferenceKey, enabled ? 'on' : 'off'); } catch {}
    syncAnimation();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) { enabled = false; syncAnimation(); }
  });
  document.addEventListener('visibilitychange', syncAnimation);
  window.addEventListener('resize', resize);
  resize();
  toggle.hidden = false;
  syncAnimation();
})();
