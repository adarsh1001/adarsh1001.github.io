/* Site chrome: theme, nav, scroll effects, small niceties. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- theme: auto → light → dark ---------- */
  const THEMES = ['auto', 'light', 'dark'];
  const toggle = document.querySelector('.theme-toggle');

  function currentTheme() { return root.dataset.theme || 'auto'; }

  function applyTheme(mode) {
    if (mode === 'auto') delete root.dataset.theme; else root.dataset.theme = mode;
    try { mode === 'auto' ? localStorage.removeItem('theme') : localStorage.setItem('theme', mode); } catch (e) {}
    if (toggle) {
      toggle.dataset.mode = mode;
      toggle.setAttribute('aria-label', 'Theme: ' + mode);
      toggle.title = 'Theme: ' + mode + ' (click to change)';
    }
    window.dispatchEvent(new CustomEvent('themechange', { detail: mode }));
  }
  window.setTheme = (mode) => { if (THEMES.includes(mode)) applyTheme(mode); return THEMES.includes(mode); };
  window.getTheme = currentTheme;

  applyTheme(currentTheme());
  toggle && toggle.addEventListener('click', () => {
    applyTheme(THEMES[(THEMES.indexOf(currentTheme()) + 1) % THEMES.length]);
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    window.dispatchEvent(new CustomEvent('themechange', { detail: currentTheme() }));
  });

  /* ---------- mobile menu ---------- */
  const nav = document.querySelector('.nav');
  const menuBtn = document.querySelector('.nav__menu');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    document.querySelectorAll('.nav__links a').forEach((a) => a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }));
  }

  /* ---------- scroll: progress bar, nav border, current section ---------- */
  const progress = document.querySelector('.progress');
  const links = new Map([...document.querySelectorAll('.nav__links a[href^="#"]')].map((a) => [a.hash.slice(1), a]));
  const sections = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  let current = null;

  // Which section is under a line 40% down the viewport ('' = hero / top of page).
  function sectionInView() {
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) return sections[sections.length - 1].id;
    const line = innerHeight * 0.4;
    let id = '';
    for (const s of sections) if (s.getBoundingClientRect().top <= line) id = s.id;
    return id;
  }

  function setSection(id) {
    if (id === current) return;
    current = id;
    links.forEach((a, key) => a.classList.toggle('is-active', key === id));
    typePath(id ? '/' + id : '');
    // Keep the address bar in step (adarsh.is/#reachable) without adding history entries.
    const url = id ? '#' + id : location.pathname + location.search;
    if ((location.hash || '') !== (id ? '#' + id : '')) history.replaceState(null, '', url);
  }

  let ticking = false;
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
    nav.classList.toggle('is-scrolled', scrollY > 8);
    if (sections.length) setSection(sectionInView());
    ticking = false;
  }

  /* ---------- live logo: ~/adarsh.is/<section>, typed like a shell ---------- */
  const pathEl = document.querySelector('.nav__path');
  let shown = '', target = '', typer = 0;
  function typePath(next) {
    target = next;
    if (!pathEl) return;
    if (reduceMotion) { shown = target; pathEl.textContent = shown; return; }
    if (typer) return; // the running loop will pick up the new target
    (function step() {
      if (shown === target) { typer = 0; return; }
      // Backspace until `shown` is a prefix of `target`, then type the rest.
      shown = target.startsWith(shown) ? target.slice(0, shown.length + 1) : shown.slice(0, -1);
      pathEl.textContent = shown;
      typer = setTimeout(step, target.startsWith(shown) ? 45 : 22);
    })();
  }

  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- reveal on scroll ---------- */
  const revealTargets = document.querySelectorAll('.section__head, .job, .card, .archive li, .stack, .about__photo, .honors, .contact__mail');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealTargets.forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }

  /* ---------- count-up stats ---------- */
  // data-count counts a number up; data-words steps through words instead (e.g. Tens → … → Millions).
  const counters = document.querySelectorAll('[data-count], [data-words]');
  function runCount(el) {
    if (el.dataset.words) {
      const words = el.dataset.words.split(','), t0 = performance.now(), dur = 1400;
      (function step(t) {
        const k = Math.min(1, (t - t0) / dur);
        el.textContent = words[Math.min(words.length - 1, Math.floor(k * words.length))];
        if (k < 1) requestAnimationFrame(step);
      })(t0);
      return;
    }
    const end = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '', dec = +el.dataset.decimals || 0;
    const t0 = performance.now(), dur = 1400;
    (function step(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = pre + (end * e).toFixed(dec) + suf;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  if (!reduceMotion) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } });
    }, { threshold: .6 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- hero spotlight follows pointer ---------- */
  const hero = document.querySelector('.hero');
  const glow = document.querySelector('.hero__glow');
  if (hero && glow && !reduceMotion && matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      glow.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      glow.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }

  /* ---------- archive carousel ---------- */
  const track = document.getElementById('archive-track');
  if (track) {
    const btns = document.querySelectorAll('.archive__btn');
    const update = () => {
      const max = track.scrollWidth - track.clientWidth - 2;
      btns.forEach((b) => { b.disabled = +b.dataset.dir < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max; });
    };
    btns.forEach((b) => b.addEventListener('click', () => {
      const card = track.querySelector('li');
      const step = card ? card.getBoundingClientRect().width + 16 : track.clientWidth * .8;
      track.scrollBy({ left: +b.dataset.dir * step, behavior: reduceMotion ? 'auto' : 'smooth' });
    }));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        document.querySelector(`.archive__btn[data-dir="${e.key === 'ArrowRight' ? 1 : -1}"]`).click();
      }
    });
    addEventListener('resize', update);
    update();
  }

  /* ---------- copy email ---------- */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = 'copied ✓';
      } catch (e) {
        btn.textContent = 'press ⌘/Ctrl+C';
      }
      setTimeout(() => { btn.textContent = 'copy'; }, 1800);
    });
  });

  /* ---------- footer year ---------- */
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
