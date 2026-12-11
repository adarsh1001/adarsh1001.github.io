/* A small fake shell for the hero. Static output uses a tiny markup:
   {g:text} green · {b:text} blue · {a:text} amber · {d:text} dim · {r:text} red · {w:text} bold
   [label](url) link. User input is always inserted as text, never as HTML. */
(() => {
  'use strict';
  const body = document.getElementById('term-body');
  const form = document.getElementById('term-form');
  const input = document.getElementById('term-in');
  const term = document.getElementById('terminal');
  if (!body || !form || !input) return;

  let birjuAudio = null;
  const SOULS_TITLE = 'tarnished@lands-between: ~';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RESUME = 'resume.pdf';
  const GITHUB = 'https://github.com/adarsh1001';
  const LINKEDIN = 'https://www.linkedin.com/in/adarsh-pal-singh-3b1522172/';
  const EMAIL = 'adarshpal.singh@pm.me';
  const started = Date.now();

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function fmt(s) {
    return esc(s)
      .replace(/\{([gbadrw]):([^}]*)\}/g, '<span class="$1">$2</span>')
      .replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^)\s]+)\)/g, (_, label, url) => {
        const ext = /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '';
        return `<a href="${url}"${ext}>${label}</a>`;
      });
  }

  function print(lines) {
    (Array.isArray(lines) ? lines : [lines]).forEach((l) => {
      const div = document.createElement('div');
      div.className = 'ln';
      if (typeof l === 'string') div.innerHTML = fmt(l); else div.textContent = l.t; // {t} = untrusted plain text
      body.appendChild(div);
    });
    body.scrollTop = body.scrollHeight;
  }
  function echo(cmd) {
    const div = document.createElement('div');
    div.className = 'ln cmd';
    div.textContent = cmd;
    body.appendChild(div);
  }
  const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });

  /* ---------- filesystem (for ls / cat) ---------- */
  const files = {
    'about.txt': () => cmds.about(),
    'experience.md': () => cmds.experience(),
    'stack.json': () => cmds.stack(),
    'talks.md': () => cmds.talks(),
    'contact.txt': () => cmds.contact(),
    // resume hidden until the public version is ready:
    // 'resume.pdf': () => ['{d:binary file. try} {g:resume} {d:to open it.}'],
  };

  /* ---------- commands ---------- */
  const cmds = {
    help: () => [
      '{w:available commands}',
      '  {g:whoami}        who is this guy',
      '  {g:about}         the short version',
      '  {g:experience}    where I\'ve worked',
      '  {g:impact}        numbers I\'m proud of',
      '  {g:stack}         tools of the trade',
      '  {g:talks}         talks & papers',
      '  {g:contact}       how to reach me',
      // '  {g:resume}        open resume.pdf', // hidden until the public resume is ready
      '  {g:theme} {d:[mode]}  auto | light | dark',
      '  {g:ls}, {g:cat}, {g:cd}, {g:clear}, {g:history} … and a few easter eggs',
      '{d:tip: ↑/↓ for history, tab to autocomplete}',
    ],
    whoami: () => [
      '{w:Adarsh Pal Singh}',
      'Senior Software Engineer (Backend) · 6+ yrs · New Delhi, IN',
      'Previously at {a:Gojek}, working on GoFood discovery.',
    ],
    about: () => [
      'I build backend systems that stay fast and reliable at scale.',
      'Fluent in {b:Go} and {b:Clojure}. Relationship status: committed to {b:Postgres}, cached in {b:Redis}, stretched by {b:Elasticsearch}, and it\'s all a bit {b:Kafka}esque.',
      'Before industry: B.Tech + M.S. by Research at {a:IIIT Hyderabad}, two papers, one patent, one gold medal.',
    ],
    experience: () => [
      '{a:2020–2026}  {w:Gojek (GoTo)}  Senior Software Engineer',
      '           {d:├─} GoFood Consumer Discovery {d:(homepage, search, listings)}',
      '           {d:└─} GoFood Merchant & Payments',
      '{a:2019}       {w:EY}  ML engineer intern {d:(clustering, CI/CD, PPO)}',
      '{a:2018}       {w:Linux Foundation}  LFN intern, OPNFV {d:(edge k8s)}',
      '{a:2018}       {w:NTNU}  research intern {d:(transfer learning for IoT)}',
      '{d:→ details:} {g:cd experienced}',
    ],
    impact: () => [
      '{g:100k+}  requests/min on discovery APIs',
      '{g:10%}    MoM order growth on GoFood Flash {d:(owned e2e)}',
      '{g:2.5×}   new-user activation on GoFood Hemat {d:(led backend)}',
      '{g:−30%}   p99 on menu search {d:(ES query + index partitioning)}',
      '{g:−25%}   p99 on restaurant listing {d:(concurrent downstreams)}',
      '{g:−30%}   load on Postgres {d:(caching layer)}',
    ],
    stack: () => [
      '{d:{}',
      '  {b:"languages"}: ["Go", "Clojure"],',
      '  {b:"data"}:      ["Elasticsearch", "Postgres", "Redis", "BigQuery"],',
      '  {b:"streaming"}: ["Kafka", "Airflow"],',
      '  {b:"apis"}:      ["REST", "gRPC"],',
      '  {b:"tooling"}:   ["Docker", "Git", "Claude Code"]',
      '{d:}}',
    ],
    talks: () => [
      '{a:2020} ACM SAC: Embedded ML-Based Data Reduction in IoT Networks',
      '{a:2019} OPNFV Plugfest, Paris: Edge Cloud-Native Cluster',
      '{a:2018} ONS Europe, Amsterdam: Edge of Tomorrow',
      '{a:2018} IEEE Globecom: ML-Based Occupancy Estimation',
    ],
    contact: () => [
      `email     [${EMAIL}](mailto:${EMAIL})`,
      `github    [github.com/adarsh1001](${GITHUB})`,
      `linkedin  [in/adarsh-pal-singh](${LINKEDIN})`,
    ],
    // resume hidden until the public version is ready:
    // resume: () => { window.open(RESUME, '_blank', 'noopener'); return ['{d:opening} resume.pdf {d:…}']; },
    github: () => { window.open(GITHUB, '_blank', 'noopener'); return ['{d:opening github …}']; },
    linkedin: () => { window.open(LINKEDIN, '_blank', 'noopener'); return ['{d:opening linkedin …}']; },
    email: () => { location.href = 'mailto:' + EMAIL; return [`{d:composing mail to} ${EMAIL}`]; },
    theme: (args) => {
      const m = args[0];
      if (!m) return [`current theme: {g:${window.getTheme ? window.getTheme() : 'auto'}}  {d:usage: theme auto|light|dark}`];
      return window.setTheme && window.setTheme(m) ? [`theme → {g:${m}}`] : ['{r:usage:} theme auto|light|dark'];
    },
    ls: () => ['{b:sections/}  ' + Object.keys(files).join('  ')],
    cat: (args) => {
      if (!args[0]) return ['{r:usage:} cat <file>'];
      const f = files[args[0]];
      return f ? f() : [{ t: `cat: ${args[0]}: No such file or directory` }];
    },
    cd: (args) => {
      const ids = ['experienced', 'fluent', 'published', 'building', 'curious', 'reachable'];
      const map = Object.fromEntries(ids.map((i) => [i, i]));
      Object.assign(map, { work: 'experienced', experience: 'experienced', stack: 'fluent', talks: 'published', papers: 'published', projects: 'building', archive: 'building', about: 'curious', contact: 'reachable', '~': 'top', '/': 'top', '..': 'top' });
      const t = (args[0] || '~').replace(/^sections\//, '').replace(/\/$/, '');
      if (!map[t]) return [{ t: `cd: no such section: ${t}` }, '{d:try: ' + ids.join(', ') + '}'];
      scrollToId(map[t]);
      return [];
    },
    pwd: () => ['/home/adarsh/portfolio'],
    date: () => [new Date().toString()],
    uptime: () => {
      const s = Math.floor((Date.now() - started) / 1000);
      return [`up ${Math.floor(s / 60)}m ${s % 60}s, 1 user, load average: 0.00 (it's a static site)`];
    },
    uname: () => ['adarsh.is 6.0.0-github-pages #1 SMP static x86_64 HTML/CSS/JS'],
    echo: (args) => [{ t: args.join(' ') }],
    history: () => hist.map((h, i) => ({ t: `  ${String(i + 1).padStart(3)}  ${h}` })),
    clear: () => { body.innerHTML = ''; return []; },
    ping: () => {
      const ms = () => (8 + Math.random() * 6).toFixed(1);
      return ['PING adarsh.is: 56 data bytes', ...[0, 1, 2].map((i) => `64 bytes: icmp_seq=${i} ttl=57 time=${ms()} ms`), '{g:the site is up.} you\'re looking at it.'];
    },
    sudo: () => ['{r:you are not in the sudoers file.} This incident will be reported to adarsh. 👀'],
    rm: () => ['{r:rm: cannot remove:} read-only file system (it\'s GitHub Pages)'],
    vim: () => ['{d:you are now trapped in vim. just kidding. try} {g::q}'],
    ':q': () => ['{d:nothing to quit. but nice reflexes.}'],
    exit: () => ['{d:there is no exit. only scrolling.}'],
    hire: () => ['{g:great idea.} → ' + `[${EMAIL}](mailto:${EMAIL})`],
    coffee: () => ['{a:☕} brewing… {d:418 I\'m a teapot}'],
    hello: () => ['hey there 👋 type {g:help} to look around.'],
    anime: () => weeb.toggle(),
    birju: () => {
      // Easter egg for a friend: a line of text plus a short sound clip (typing the command is the
      // user gesture browsers need before they allow audio).
      birjuAudio ||= new Audio('assets/audio/birju.mp3');
      birjuAudio.currentTime = 0;
      birjuAudio.play().catch(() => {});
      return ['My good friend who loves {a:Genshin} ✨', '{d:♪ now playing: loose_screw.mp3}'];
    },
  };
  const alias = { '?': 'help', man: 'help', work: 'experience', jobs: 'experience', exp: 'experience', skills: 'stack', papers: 'talks', mail: 'email', hi: 'hello', 'hire-me': 'hire', cls: 'clear', ll: 'ls', dir: 'ls', 'ls -la': 'ls', manga: 'anime', weeb: 'anime', otaku: 'anime' };

  function run(raw) {
    const line = raw.trim();
    echo(line);
    if (!line) return;
    hist.push(line);
    if (isNuke(line)) { nuke(); return; }
    if (souls.isTrigger(line)) { souls.enter(); return; }
    const [name0, ...args] = line.split(/\s+/);
    let name = alias[line] || alias[name0.toLowerCase()] || name0.toLowerCase();
    const fn = (weeb.on && weeb.cmds[name]) || cmds[name];
    if (!fn) {
      print([{ t: `command not found: ${name0}` }, weeb.on ? '{d:gomen nasai (｡•́︿•̀｡) try} {g:help}' : "{d:try 'help'}"]);
      return;
    }
    const out = fn(args);
    if (out && out.length) print(out);
  }

  /* ---------- easter egg: rm -rf / ---------- */
  // Matches `rm -rf /`, `sudo rm -rf /*`, `rm -r -f ~`, `rm --recursive --force /`, `rm *` etc.
  const NUKE_TARGETS = new Set(['/', '/*', '~', '~/', '~/*', '*', '.', './*']);
  function isNuke(line) {
    const tokens = line.split(/\s+/);
    while (tokens[0] === 'sudo') tokens.shift();
    if (tokens.shift() !== 'rm') return false;
    const flags = tokens.filter((t) => t.startsWith('-'));
    const targets = tokens.filter((t) => !t.startsWith('-'));
    const recursive = flags.some((f) => f === '--recursive' || (/^-[a-zA-Z]+$/.test(f) && /[rR]/.test(f)));
    const hits = targets.filter((t) => NUKE_TARGETS.has(t));
    // Wildcards (`rm *`, `sudo rm /*`) count even without -r.
    return hits.length > 0 && (recursive || hits.some((t) => t.includes('*')));
  }
  function nuke() {
    const steps = [
      "{d:rm: removing '/bin' …}",
      "{d:rm: removing '/etc' …}",
      "{d:rm: removing '/home/adarsh/career' …}",
      '{r:rm: removing \'/home/adarsh/will_to_live\' …}',
      '',
      '{g:nice try lol 😏🔥} this is a static site, there\'s nothing here to delete.',
      '{d:(and even if there were, it lives on GitHub. git remembers everything.)}',
    ];
    if (reduceMotion) { print(steps); return; }
    steps.forEach((l, i) => setTimeout(() => print(l), i < 4 ? i * 350 : 4 * 350 + (i - 4) * 250 + 400));
  }

  /* ---------- easter egg: anime (weeb mode) ---------- */
  // Favourite anime for the rain: Japanese title (used 80% of the time) and English/romaji.
  const ANIME = [
    ['ワンピース', 'One Piece'],
    ['進撃の巨人', 'Shingeki no Kyojin'],
    ['STEINS;GATE', 'Steins;Gate'],
    ['コードギアス', 'Code Geass'],
    ['3月のライオン', '3-gatsu no Lion'],
    ['MONSTER', 'Monster'],
    ['スラムダンク', 'Slam Dunk'],
    ['デスノート', 'Death Note'],
    ['鋼の錬金術師', 'Fullmetal Alchemist: Brotherhood'],
    ['ちはやふる', 'Chihayafuru'],
    ['バクマン。', 'Bakuman'],
    ['SHIROBAKO', 'Shirobako'],
    ['君の名は。', 'Your Name'],
    ['Re:ゼロ', 'Re:Zero'],
    ['葬送のフリーレン', 'Sousou no Frieren'],
    ['プラネテス', 'Planetes'],
    ['宇宙兄弟', 'Space Brothers'],
    ['鬼滅の刃', 'Demon Slayer'],
    ['ReLIFE', 'ReLIFE'],
    ['Fate/stay night: Unlimited Blade Works', 'Fate/stay night: Unlimited Blade Works'],
    ['BLEACH', 'Bleach'],
    ['Vivy', 'Vivy: Fluorite Eye\'s Song'],
    ['サイコパス', 'Psycho-Pass'],
  ];
  const weeb = (() => {
    const title = term.querySelector('.term__title');
    const ps = term.querySelector('.term__ps');
    const normal = { title: title?.textContent, ps: ps?.textContent };
    const api = { on: false };

    // Matrix-style rain of anime titles, drawn on a canvas behind the terminal text.
    // Each column is a whole title gliding down smoothly (time-based), so it stays readable.
    let canvas, ctx, raf = 0, cols = [], fs = 15, lh = 18, w = 0, h = 0, last = 0, visible = true, ro, io2;
    const pick = () => [...ANIME[(Math.random() * ANIME.length) | 0][Math.random() < 0.8 ? 0 : 1].toUpperCase()];
    // A column is a steady stream of titles at one speed; the next title follows the previous
    // one after a short gap, so the terminal never runs empty. y = lowest (brightest) character.
    const gap = () => lh * (5 + Math.random() * 12);
    const strip = (y) => ({ chars: pick(), y });
    const top = (st) => st.y - (st.chars.length - 1) * lh;
    function newCol() {
      const col = { speed: 40 + Math.random() * 40, strips: [strip(Math.random() * h)] }; // px per second
      fill(col);
      return col;
    }
    function fill(col) { // keep titles queued above the visible area
      let t;
      while ((t = top(col.strips[col.strips.length - 1])) > -lh) col.strips.push(strip(t - gap()));
    }
    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${fs}px ${getComputedStyle(body).fontFamily}, "Noto Sans JP", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      const n = Math.ceil(w / (fs * 1.3));
      while (cols.length < n) cols.push(newCol());
      cols.length = n;
    }
    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      cols.forEach((c, x) => {
        const px = x * fs * 1.3 + fs * 0.65;
        c.strips.forEach((st) => {
          st.y += c.speed * dt;
          const n = st.chars.length;
          for (let k = 0; k < n; k++) {
            const py = st.y - (n - 1 - k) * lh;
            if (py < -lh || py > h) continue;
            const head = k === n - 1;
            ctx.globalAlpha = head ? 1 : 0.55 + 0.45 * (k / n); // tail fades a little toward the top
            ctx.fillStyle = head ? '#fff3fb' : '#ff7ac6';
            ctx.fillText(st.chars[k], px, py);
          }
        });
        while (c.strips.length && top(c.strips[0]) > h) c.strips.shift(); // fell off the bottom
        if (!c.strips.length) c.strips.push(strip(-lh));
        fill(c);
      });
      ctx.globalAlpha = 1;
    }
    function loop(t) {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((t - (last || t)) / 1000, 0.1);
      last = t;
      if (!visible || document.hidden) return;
      draw(dt);
    }
    function startRain() {
      if (reduceMotion) return;
      canvas = document.createElement('canvas');
      canvas.className = 'term__rain';
      canvas.setAttribute('aria-hidden', 'true');
      term.prepend(canvas);
      ctx = canvas.getContext('2d');
      cols = [];
      size();
      ro = new ResizeObserver(size); ro.observe(canvas);
      io2 = new IntersectionObserver((e) => { visible = e.some((x) => x.isIntersecting); }); io2.observe(term);
      requestAnimationFrame(() => canvas.classList.add('is-on'));
      raf = requestAnimationFrame(loop);
    }
    function stopRain() {
      if (!canvas) return;
      cancelAnimationFrame(raf); last = 0; ro.disconnect(); io2.disconnect();
      const c = canvas; canvas = null;
      c.classList.remove('is-on');
      setTimeout(() => c.remove(), 600);
    }

    function enter() {
      api.on = true;
      body.innerHTML = '';
      term.classList.add('is-weeb');
      if (title) title.textContent = 'adarsh-kun@portfolio: ~';
      if (ps) ps.textContent = '✿';
      startRain();
      return ['{g:おかえりなさい、ご主人様！} (≧◡≦) ♡', '{b:weeb mode activated ✨}'];
    }
    function leave() {
      api.on = false;
      term.classList.remove('is-weeb');
      if (title) title.textContent = term.classList.contains('is-souls') ? SOULS_TITLE : normal.title;
      if (ps) ps.textContent = term.classList.contains('is-souls') ? '✦' : normal.ps;
      stopRain();
      return ['{d:weeb mode off. sayonara (´• ω •`)ﾉ}'];
    }
    api.toggle = () => (api.on ? leave() : enter());
    api.cmds = {
      exit: leave, normie: leave,
      help: () => ['{a:n-nani?! you need help, senpai?} (⁄ ⁄>⁄ ▽ ⁄<⁄ ⁄)', ...cmds.help(),
        '{w:weeb mode}', '  {g:exit}          back to normie mode'],
      sudo: () => ['{r:muri muri!} not even senpai has root here. (╯°□°)╯'],
      hello: () => ['konnichiwa! (◕‿◕)ノ'],
    };
    return api;
  })();

  /* ---------- easter egg: elden lord / elden ring (souls mode) ---------- */
  // Typing a trigger opens a menu (no typing allowed) with Elden Ring-inspired banners.
  // "Discover Lost Grace" leaves the menu but keeps the gold theme; "Exit" restores the normal terminal.
  const souls = (() => {
    const TRIGGERS = new Set(['elden lord', 'elden ring']);
    const title = term.querySelector('.term__title');
    const ps = term.querySelector('.term__ps');
    const normal = { title: title?.textContent, ps: ps?.textContent };
    const api = { menuOpen: false };
    let busy = false, sel = 0, deaths = 0, menuEl = null;

    const OPTIONS = [
      { label: 'Discover Lost Grace', run: grace },
      { label: 'Battle Malenia', run: malenia },
      { label: 'Battle Living Jar', run: jar },
      { label: 'Exit', run: leave },
    ];

    function loadFont() { // Cinzel is only needed here, so load it on first use
      if (document.getElementById('font-cinzel')) return;
      const l = document.createElement('link');
      l.id = 'font-cinzel'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&display=swap';
      document.head.appendChild(l);
    }

    // Full-width banner across the terminal (YOU DIED, ENEMY FELLED, …). Resolves when it has faded out.
    function banner(text, kind) {
      return new Promise((resolve) => {
        const b = document.createElement('div');
        b.className = `souls-banner souls-banner--${kind}`;
        b.setAttribute('aria-hidden', 'true');
        b.innerHTML = '<span></span>';
        b.firstChild.textContent = text;
        term.appendChild(b);
        const done = () => { b.remove(); resolve(); };
        if (reduceMotion) setTimeout(done, 2200);
        else b.addEventListener('animationend', done, { once: true });
      });
    }

    function renderMenu() {
      menuEl?.remove();
      print(['', '{a:What will you do, Tarnished?}' + (deaths ? `  {d:(deaths to Malenia: ${deaths})}` : '')]);
      menuEl = document.createElement('div');
      menuEl.className = 'souls-menu';
      menuEl.setAttribute('role', 'menu');
      OPTIONS.forEach((o, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'menuitem');
        btn.textContent = o.label;
        btn.addEventListener('click', (e) => { e.stopPropagation(); choose(i); });
        btn.addEventListener('mouseenter', () => select(i));
        menuEl.appendChild(btn);
      });
      body.appendChild(menuEl);
      body.scrollTop = body.scrollHeight;
      select(sel);
      api.focus();
    }
    function select(i) {
      sel = (i + OPTIONS.length) % OPTIONS.length;
      menuEl?.querySelectorAll('button').forEach((b, j) => b.classList.toggle('is-sel', j === sel));
    }
    api.focus = () => menuEl?.querySelectorAll('button')[sel]?.focus({ preventScroll: true });

    async function choose(i) {
      if (busy || !api.menuOpen) return;
      busy = true;
      select(i);
      menuEl.remove(); menuEl = null;
      echo(OPTIONS[i].label);
      await OPTIONS[i].run();
      busy = false;
      if (api.menuOpen) renderMenu();
    }

    async function grace() {
      await banner('LOST GRACE DISCOVERED', 'gold');
      closeMenu();
      print(['{a:Grace restored.} The terminal keeps its golden hue, Tarnished.', '{d:type} {g:elden ring} {d:to return, or pick} {g:Exit} {d:there to leave the Lands Between.}']);
      input.focus({ preventScroll: true });
    }
    async function malenia() {
      if (Math.random() < 0.01) {
        await banner('GREAT ENEMY FELLED', 'gold');
        print(['{a:Malenia, Blade of Miquella, has fallen.}', `{d:a 1% chance, and you took it${deaths ? ` after ${deaths} death${deaths > 1 ? 's' : ''}` : ' on your first try'}. let me solo her? you just did.}`]);
        deaths = 0;
      } else {
        deaths++;
        await banner('YOU DIED', 'red');
        print(['{d:"I am Malenia, Blade of Miquella." Waterfowl Dance. Again.}']);
      }
    }
    async function jar() {
      await banner('ENEMY FELLED', 'gold');
      print(['{d:The Living Jar shatters. It never stood a chance.}']);
    }
    function closeMenu() {
      api.menuOpen = false;
      term.classList.remove('is-souls-menu');
    }
    function leave() {
      closeMenu();
      term.classList.remove('is-souls');
      if (title) title.textContent = normal.title;
      if (ps) ps.textContent = normal.ps;
      print(['{d:You leave the Lands Between. Farewell, Tarnished.}']);
      input.focus({ preventScroll: true });
      return Promise.resolve();
    }

    api.isTrigger = (line) => TRIGGERS.has(line.toLowerCase().replace(/\s+/g, ' '));
    api.enter = () => {
      if (api.menuOpen) return;
      if (weeb.on) weeb.toggle(); // one easter egg at a time
      loadFont();
      body.innerHTML = '';
      api.menuOpen = true;
      sel = 0;
      term.classList.add('is-souls', 'is-souls-menu');
      if (title) title.textContent = SOULS_TITLE;
      if (ps) ps.textContent = '✦';
      input.blur();
      print(['{a:Arise now, ye Tarnished.}', '{d:↑/↓ to choose, enter to confirm.}']);
      renderMenu();
    };

    // Keyboard control of the menu (typing is disabled while it is open).
    term.addEventListener('keydown', (e) => {
      if (!api.menuOpen) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!busy) { select(sel + (e.key === 'ArrowDown' ? 1 : -1)); api.focus(); }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        choose(sel);
      } else if (/^[1-4]$/.test(e.key)) {
        choose(+e.key - 1);
      } else if (e.key === 'Escape') {
        choose(OPTIONS.length - 1);
      }
    });
    return api;
  })();

  /* ---------- input handling ---------- */
  const hist = [];
  let hIdx = 0;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(input.value);
    input.value = '';
    hIdx = hist.length;
    body.scrollTop = body.scrollHeight;
  });

  const completions = [...Object.keys(cmds), ...Object.keys(files)];
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      if (!hist.length) return;
      e.preventDefault();
      hIdx = Math.max(0, hIdx - 1);
      input.value = hist[hIdx] || '';
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      hIdx = Math.min(hist.length, hIdx + 1);
      input.value = hist[hIdx] || '';
    } else if (e.key === 'Tab') {
      const parts = input.value.split(' ');
      const last = parts.pop();
      if (!last) return;
      e.preventDefault();
      const pool = parts.length ? Object.keys(files).concat(['auto', 'light', 'dark', 'experienced', 'fluent', 'published', 'building', 'curious', 'reachable']) : completions;
      const hits = pool.filter((c) => c.startsWith(last));
      if (hits.length === 1) input.value = [...parts, hits[0]].join(' ') + (parts.length ? '' : ' ');
      else if (hits.length > 1) { echo(input.value); print({ t: hits.join('  ') }); }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      body.innerHTML = '';
    } else if (e.key === 'Escape') {
      input.blur();
    }
  });

  // Click anywhere in the terminal (that isn't a link or a text selection) focuses the prompt.
  term.addEventListener('click', (e) => {
    if (e.target.closest('a') || String(getSelection())) return;
    if (souls.menuOpen) { souls.focus(); return; }
    input.focus({ preventScroll: true });
  });

  // "/" focuses the terminal from anywhere on the page.
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t.matches && t.matches('input, textarea, [contenteditable="true"]')) return;
    e.preventDefault();
    term.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    if (souls.menuOpen) souls.focus(); else input.focus({ preventScroll: true });
  });

  /* ---------- boot sequence ---------- */
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let userTyped = false;
  input.addEventListener('input', () => { userTyped = true; }, { once: true });

  async function typeCmd(cmd) {
    const div = document.createElement('div');
    div.className = 'ln cmd';
    body.appendChild(div);
    for (const ch of cmd) {
      if (userTyped) break;
      div.textContent += ch;
      await sleep(55 + Math.random() * 60);
    }
    div.textContent = cmd;
    await sleep(220);
    hist.push(cmd); hIdx = hist.length;
    const out = cmds[cmd]();
    if (out.length) print(out);
  }

  async function boot() {
    print(['{d:Last login: ' + new Date().toDateString() + ' on ttys001}']);
    if (reduceMotion) { cmds.whoami && print(cmds.whoami()); print(['', 'Type {g:help} to explore.']); return; }
    await sleep(500);
    await typeCmd('whoami');
    await sleep(500);
    print(['', 'Type {g:help} to explore, or try {g:impact}, {g:experience}, {g:theme dark}.']);
  }

  // Start the boot animation once the terminal is on screen.
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); boot(); }
  }, { threshold: .3 });
  io.observe(term);
})();
