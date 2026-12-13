'use strict';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- CONFIG: edit these ---------- */
const CONTACT_EMAIL = 'your-email@example.com'; // TODO: put your real email here

/* ---------- Loader ---------- */
window.addEventListener('load', () => setTimeout(() => $('#loader').classList.add('done'), 700));

/* ---------- Year ---------- */
$('#year').textContent = new Date().getFullYear();

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- Placeholder links (GitHub, LinkedIn, demos, certificates) ---------- */
$$('a[data-placeholder]').forEach(a => {
  a.addEventListener('click', e => {
    if (a.getAttribute('href') === '#') {
      e.preventDefault();
      toast(a.dataset.placeholder + ' link coming soon');
    }
  });
});

/* ---------- Theme toggle ---------- */
const root = document.documentElement;
const themeBtn = $('#themeToggle');
function setTheme(t) {
  root.setAttribute('data-theme', t);
  themeBtn.textContent = t === 'dark' ? '🌙' : '☀️';
  try { localStorage.setItem('theme', t); } catch (e) {}
}
let saved = null;
try { saved = localStorage.getItem('theme'); } catch (e) {}
setTheme(saved || 'dark');
themeBtn.addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

/* ---------- Mobile menu ---------- */
const menu = $('#menu'), menuBtn = $('#menuBtn');
menuBtn.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? '✕' : '☰';
});
$$('#menu a').forEach(a => a.addEventListener('click', () => {
  menu.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.textContent = '☰';
}));

/* ---------- Typing animation ---------- */
const phrases = ['Aspiring Software Developer', 'B.Tech CSE (AI & ML) Student', 'Web Development Enthusiast'];
const typed = $('#typed');
if (reduceMotion) {
  typed.textContent = phrases[0];
} else {
  let p = 0, c = 0, deleting = false;
  (function type() {
    const word = phrases[p];
    typed.textContent = word.slice(0, c);
    if (!deleting && c === word.length) { deleting = true; return setTimeout(type, 1500); }
    if (deleting && c === 0) { deleting = false; p = (p + 1) % phrases.length; }
    c += deleting ? -1 : 1;
    setTimeout(type, deleting ? 40 : 80);
  })();
}

/* ---------- Scroll reveal ---------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
  });
}, { threshold: 0.15 });
$$('.reveal').forEach((el, i) => {
  el.style.transitionDelay = (i % 4) * 80 + 'ms';
  io.observe(el);
});

/* ---------- Active nav link + back to top ---------- */
const links = $$('#menu a');
const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
const toTop = $('#toTop');
function onScroll() {
  const y = window.scrollY;
  toTop.classList.toggle('show', y > 500);
  let current = sections[0];
  sections.forEach(s => { if (s.offsetTop - 140 <= y) current = s; });
  links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current.id));
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

/* ---------- 3D tilt on project and certificate cards ---------- */
if (!reduceMotion) {
  $$('.tilt').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(10px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}

/* ---------- Custom cursor (mouse devices only) ---------- */
if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const dot = $('.cursor-dot'), ring = $('.cursor-ring');
  let mx = 0, my = 0, rx = 0, ry = 0;
  document.body.classList.add('has-cursor');
  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px,${my}px)`;
  });
  (function follow() {
    rx += (mx - rx) * 0.15; ry += (my - ry) * 0.15;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(follow);
  })();
  $$('a, button, input, textarea').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });
}

/* ---------- Particle background ---------- */
if (!reduceMotion) {
  const cv = $('#particles'), ctx = cv.getContext('2d');
  let W, H, pts = [];
  const mouse = { x: -999, y: -999 };
  function resize() {
    W = cv.width = window.innerWidth; H = cv.height = window.innerHeight;
    const n = Math.min(90, Math.floor(W * H / 16000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4, r: Math.random() * 1.8 + .6
    }));
  }
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  (function draw() {
    ctx.clearRect(0, 0, W, H);
    const light = root.getAttribute('data-theme') === 'light';
    const rgb = light ? '20,110,230' : '34,228,255';
    pts.forEach((a, i) => {
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > W) a.vx *= -1;
      if (a.y < 0 || a.y > H) a.vy *= -1;
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283);
      ctx.fillStyle = `rgba(${rgb},.8)`; ctx.fill();
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120) {
          ctx.strokeStyle = `rgba(${rgb},${.18 * (1 - d / 120)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 150) {
        ctx.strokeStyle = `rgba(${rgb},${.3 * (1 - md / 150)})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    });
    requestAnimationFrame(draw);
  })();
}

/* ---------- Contact form validation ---------- */
const form = $('#contactForm');
const fields = [
  { el: $('#name'), err: $('#nameErr'), test: v => v.trim().length >= 2, msg: 'Enter your name (at least 2 characters).' },
  { el: $('#email'), err: $('#emailErr'), test: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), msg: 'Enter a valid email address.' },
  { el: $('#message'), err: $('#msgErr'), test: v => v.trim().length >= 10, msg: 'Write a message of at least 10 characters.' }
];
function check(f) {
  const ok = f.test(f.el.value);
  f.err.textContent = ok ? '' : f.msg;
  f.el.setAttribute('aria-invalid', !ok);
  return ok;
}
fields.forEach(f => f.el.addEventListener('input', () => f.err.textContent && check(f)));
form.addEventListener('submit', e => {
  e.preventDefault();
  const valid = fields.map(check).every(Boolean);
  const status = $('#formStatus');
  if (!valid) { status.textContent = 'Please fix the highlighted fields.'; return; }
  const [n, em, m] = fields.map(f => f.el.value.trim());
  const subject = encodeURIComponent('Portfolio message from ' + n);
  const body = encodeURIComponent(m + '\n\nFrom: ' + n + ' (' + em + ')');
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  status.textContent = 'Opening your email app to send the message.';
  form.reset();
});
