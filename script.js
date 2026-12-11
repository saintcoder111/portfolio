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

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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

    // Users who prefer reduced motion get a single static frame.
    if (!reduceMotion.matches) requestAnimationFrame(draw);
  }

  draw();

  const modal = document.getElementById('successModal');
  let lastFocused = null;
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function onModalKeydown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      window.closeModal();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = Array.from(modal.querySelectorAll(FOCUSABLE));
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function openModal() {
    lastFocused = document.activeElement;
    modal.classList.add('active');
    modal.removeAttribute('inert');
    modal.setAttribute('aria-hidden', 'false');
    document.addEventListener('keydown', onModalKeydown);
    const btn = modal.querySelector('button');
    if (btn) btn.focus();
  }

  window.closeModal = function () {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('inert', '');
    document.removeEventListener('keydown', onModalKeydown);
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  };

  modal.addEventListener('click', (e) => {
    if (e.target === modal) window.closeModal();
  });

  const form = document.getElementById('contactForm');
  if (form) {
    const nameInput = form.querySelector('[name="name"]');
    const contactInput = form.querySelector('[name="contact"]');

    nameInput.addEventListener('input', () => {
      nameInput.value = nameInput.value.replace(/[^a-zA-Zа-яА-ЯёЁ\s]/g, '');
    });

    const isValidContact = (val) => {
      const isTelegram = /^@[a-zA-Z0-9_]{4,}$/.test(val);
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      return isTelegram || isEmail;
    };

    contactInput.addEventListener('input', () => {
      const val = contactInput.value.trim();
      if (!isValidContact(val)) {
        contactInput.setCustomValidity('Введите email (user@mail.com) или Telegram (@username)');
      } else {
        contactInput.setCustomValidity('');
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = nameInput.value.trim();
      const contact = contactInput.value.trim();
      const message = form.querySelector('[name="message"]').value.trim();

      if (!isValidContact(contact)) {
        contactInput.setCustomValidity('Введите email (user@mail.com) или Telegram (@username)');
        contactInput.reportValidity();
        return;
      }

      const lastSent = localStorage.getItem('lastSentTime');
      const lastData = localStorage.getItem('lastSentData');
      const currentData = `${name}|${contact}|${message}`;
      const now = Date.now();

      if (lastSent && now - parseInt(lastSent) < 60000) {
        const sec = Math.ceil((60000 - (now - parseInt(lastSent))) / 1000);
        alert(`Подождите ещё ${sec} сек. перед повторной отправкой.`);
        return;
      }

      if (lastData === currentData) {
        alert('Такая заявка уже была отправлена.');
        return;
      }

      try {
        await fetch('/.netlify/functions/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, contact, message })
        });
      } catch (err) {}

      localStorage.setItem('lastSentTime', now.toString());
      localStorage.setItem('lastSentData', currentData);

      form.reset();
      contactInput.setCustomValidity('');
      openModal();
    });
  }
});