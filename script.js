document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  let mouse = { x: null, y: null };
  let particles = [];
  const COUNT = 80;
  const CONNECT_DIST = 150;
  const GRAB_DIST = 180;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    document.documentElement.style.setProperty('--cursor-x', e.clientX + 'px');
    document.documentElement.style.setProperty('--cursor-y', e.clientY + 'px');
  });

  window.addEventListener('pointerleave', () => { mouse.x = null; mouse.y = null; });

  window.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    mouse.x = t.clientX;
    mouse.y = t.clientY;
    document.documentElement.style.setProperty('--cursor-x', t.clientX + 'px');
    document.documentElement.style.setProperty('--cursor-y', t.clientY + 'px');
  });

  canvas.addEventListener('click', (e) => {
    for (let i = 0; i < 3; i++) addParticle(e.clientX, e.clientY);
  });

  function randBetween(a, b) { return a + Math.random() * (b - a); }

  function addParticle(x, y) {
    particles.push({
      x: x ?? randBetween(0, canvas.width),
      y: y ?? randBetween(0, canvas.height),
      vx: randBetween(-0.6, 0.6),
      vy: randBetween(-0.6, 0.6),
      r: randBetween(1.5, 3),
      opacity: randBetween(0.2, 0.5)
    });
  }

  for (let i = 0; i < COUNT; i++) addParticle();

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(99, 140, 255, ${p.opacity})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECT_DIST) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(59, 130, 246, ${0.18 * (1 - dist / CONNECT_DIST)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      if (mouse.x !== null) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < GRAB_DIST) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(59, 130, 246, ${0.55 * (1 - dist / GRAB_DIST)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    if (particles.length > COUNT + 30) particles.splice(0, particles.length - COUNT);

    requestAnimationFrame(draw);
  }

  draw();
});