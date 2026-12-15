// Motion system for the draft site: plain JS + CSS + Web Animations (the site is plain HTML, so Framer Motion,
// a React library, does not apply). Sounds live in sound.js; the developer-style UI is devUI() at the bottom.
// Hierarchy, so things never all move at once:
//   1. terminal page transition (wipe on leave, boot + scan-line lift on arrival)  ~0.5 s / 0.5–1.4 s
//   2. hero / section headings rise word by word (masked)  ~900 ms, 60 ms stagger
//   3. content blocks fade up, groups stagger              ~900 ms, 50 ms stagger
//   4. micro-interactions (magnetic buttons, tilt, zoom)    200–400 ms
// Everything is skipped under prefers-reduced-motion; touch screens get reveals but no wheel smoothing,
// magnet or tilt. Classes are only added by JS, so if this file fails nothing stays hidden
// (the curtain has a CSS fallback that lifts it after 2.5 s).

import { sound } from './sound.js?v=7';

const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- 1. page transitions: a terminal screen ---------- */
// leave: digital wipe down with a scan line + a short glitch, the command types itself, then navigate (~0.5 s)
// arrive: first page of the visit boots (whoami from the content file + loading bar); later pages just confirm
//         the command, then the screen lifts with a scan line while the page fades/scales in
const PAGE = u => { const p = new URL(u, location.href); return p.hash === '#about' ? 'about' : /projects/.test(p.pathname) ? 'projects' : 'home'; };
const WHOAMI = {   // content/portfolio-content.md, section 12 (whoami)
  th: ['Chophaka Choknak (Namtan)', 'นักศึกษาปี 3 เทคโนโลยีดิจิทัล', 'มหาวิทยาลัยเทคโนโลยีสุรนารี', 'กำลังหาที่ฝึกสหกิจ: Fullstack Developer Intern'],
  en: ['Chophaka Choknak (Namtan)', '3rd-year Digital Technology student', 'Suranaree University of Technology', 'Looking for a co-op: Fullstack Developer Intern'],
};
const wait = ms => new Promise(r => setTimeout(r, ms));
let term = null;
function screen() {
  if (term) return term;
  term = document.createElement('div'); term.className = 'term'; term.setAttribute('aria-hidden', 'true');
  term.innerHTML = '<div class="term-in"><pre class="term-out"></pre></div><i class="term-scan"></i>';
  document.body.append(term); root.classList.add('pt-term');
  return term;
}
function line(text = '', cls = '') {
  const o = term.querySelector('.term-out'), row = document.createElement('span');
  row.className = cls; row.textContent = text;
  if (o.childNodes.length) o.append('\n');            // newline before, so the cursor sits on the line being typed
  o.append(row); return row;
}
async function type(text, speed, cls) {
  const row = line('', cls);
  for (let i = 0; i < text.length; i++) { row.textContent += text[i]; if (i % 2 === 0) sound.play('key'); await wait(speed); }
  return row;
}
async function bar(label, ms) {
  const row = line('', 'dim'), t0 = performance.now();
  for (;;) {
    const k = Math.min(1, (performance.now() - t0) / ms), n = Math.round(k * 24);
    row.textContent = `${label} [${'#'.repeat(n)}${'.'.repeat(24 - n)}] ${String(Math.round(k * 100)).padStart(3)}%`;
    if (k >= 1) return; await wait(16);
  }
}

let leaving = false;
export async function pageLeave(url) {
  if (calm) { location.href = url; return; }
  if (leaving) return; leaving = true;
  sound.play('whoosh');
  const t = screen();
  t.querySelector('.term-out').textContent = '';
  t.classList.remove('lift'); t.classList.add('wipe', 'glitch');
  setTimeout(() => t.classList.remove('glitch'), 180);
  const page = PAGE(url); sessionStorage.setItem('ptCmd', page);
  await wait(120);
  await type(`namtan@portfolio:~$ open ${page}`, 11, 'cmd');
  await wait(90);
  location.href = url;
}
window.pageLeave = pageLeave;

async function arrive() {
  if (!root.classList.contains('pt-in')) { dispatchEvent(new Event('pt:reveal')); return; }
  screen();
  let skip = false; const sk = () => { skip = true; };
  addEventListener('keydown', sk, { once: true }); addEventListener('pointerdown', sk, { once: true });
  const cmd = sessionStorage.getItem('ptCmd'); sessionStorage.removeItem('ptCmd');
  if (!sessionStorage.getItem('booted')) {           // first page of this visit: a short boot
    sessionStorage.setItem('booted', '1');
    const l = (localStorage.getItem('lang') || 'th') === 'th' ? 'th' : 'en';
    line('portfolio · system init', 'dim');
    await type('namtan@portfolio:~$ whoami', 20, 'cmd');
    for (const s of WHOAMI[l]) { if (skip) break; line(s); await wait(80); }
    if (!skip) await bar(l === 'th' ? 'กำลังโหลด' : 'loading', 420);
  } else {
    line(`namtan@portfolio:~$ open ${cmd || PAGE(location.href)}`, 'cmd');
    await bar('[ok]', 200);
  }
  term.classList.add('lift');                          // scan-line reveal
  root.classList.add('pt-go');
  document.querySelector('main')?.animate([{ opacity: .35, scale: .985 }, { opacity: 1, scale: 1 }], { duration: 650, easing: 'cubic-bezier(.16, 1, .3, 1)' });
  dispatchEvent(new Event('pt:reveal'));
  setTimeout(() => { term?.remove(); term = null; root.classList.remove('pt-term', 'pt-in', 'pt-go'); }, 620);
}
// back/forward cache: the page comes back exactly as it was left (covered), so take the screen away
addEventListener('pageshow', e => {
  if (!e.persisted) return;
  leaving = false; term?.remove(); term = null; root.classList.remove('pt-term', 'pt-in', 'pt-go', 'pt-leave');
});

// other internal links (brand, buttons, folder cards) leave through the curtain too; the menu calls pageLeave itself
document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]');
  if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || !/\.html$|\/$/.test(u.pathname)) return;   // mail, tel, pdf, other sites
  if (u.pathname === location.pathname) {                                         // same page: just scroll
    if (u.hash) { const t = document.querySelector(u.hash); if (t) { e.preventDefault(); t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); } }
    return;
  }
  e.preventDefault(); pageLeave(u.href);
});

// run after site.js has written the current language into the page (it is evaluated right after this module)
setTimeout(() => { devUI(); if (calm) dispatchEvent(new Event('pt:reveal')); else init(); }, 0);

function init() {
  /* ---------- 2. text: words rise out of a mask ---------- */
  const splitWords = el => {
    if (el.dataset.split === 'chars') return splitChars(el);
    const out = [];
    let n = 0;
    el.childNodes.forEach(node => {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { out.push(document.createTextNode(part)); return; }
          out.push(wrap(document.createTextNode(part), n++));
        });
      } else out.push(wrap(node.cloneNode(true), n++));
    });
    el.replaceChildren(...out);
  };
  const splitChars = el => {
    const text = el.textContent; el.textContent = '';
    [...text].forEach((ch, i) => el.append(wrap(document.createTextNode(ch), i)));
  };
  function wrap(node, i) {
    const w = document.createElement('span'); w.className = 'w';
    const inner = document.createElement('span'); inner.className = 'wi'; inner.style.setProperty('--i', i);
    inner.append(node); w.append(inner); return w;
  }
  const HEADS = '.giant, .hello .script, .sec-title, .folder-sec h2, .creator .dark-pill, .facts-head h2, .foot h2, .more h2';
  const heads = [...document.querySelectorAll(HEADS)];
  heads.forEach(h => { if (h.classList.contains('giant')) h.dataset.split = 'chars'; splitWords(h); h.classList.add('split'); });
  // the language switch rewrites these headings: split them again and keep them shown if they already were
  document.addEventListener('langchange', () => heads.forEach(h => { if (h.hasAttribute('data-th')) splitWords(h); }));

  /* ---------- 3. blocks fade up; groups stagger ---------- */
  const mark = (sel, cls = 'rv') => document.querySelectorAll(sel).forEach(el => el.classList.add(cls));
  const GROUPS = '.chips, .stars, .stats, .brands, .links, .more ol, .facts-grid, .btns, .panel';
  document.querySelectorAll(GROUPS).forEach(g => [...g.children].forEach((c, i) => { c.classList.add('rv'); c.style.setProperty('--i', i); }));
  mark('.groups h3, .creator-row > div:first-child > *, .labels, .col, .corner, .hero-hint, .side-word, .facts-head p, .folder-sec > p:not(.aside), .folder-sec > .btn, .folder-sec .dark-pill, .aside, .photo-wrap, .meta-row');
  mark('.stage', 'rv-scale');
  mark('.brands .logo, .wordmark', 'rv-mask');

  // play one element's entrance; fill: 'backwards' holds the start state through the delay
  const E = 'cubic-bezier(.16, 1, .3, 1)', M = 'cubic-bezier(.76, 0, .24, 1)';
  const show = (el, base = 0) => {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    const i = +getComputedStyle(el).getPropertyValue('--i') || 0;
    if (el.classList.contains('split')) {
      const giant = el.classList.contains('giant'), off = giant && el.classList.contains('r') ? 170 : 0;
      el.querySelectorAll('.wi').forEach((w, n) => w.animate([{ translate: '0 105%' }, { translate: '0 0' }],
        { duration: giant ? 1150 : 1000, delay: base + off + (giant ? 120 + n * 55 : n * 60), easing: E, fill: 'backwards' }));
    } else if (el.classList.contains('rv')) {
      el.animate([{ opacity: 0, translate: '0 26px' }, { opacity: 1, translate: '0 0' }], { duration: 900, delay: base + i * 55, easing: E, fill: 'backwards' });
    } else if (el.classList.contains('rv-scale')) {
      el.animate([{ opacity: 0, scale: .94 }, { opacity: 1, scale: 1 }], { duration: 1200, delay: base, easing: E, fill: 'backwards' });
    } else if (el.classList.contains('rv-mask')) {
      const k = [...el.parentElement.parentElement.children].indexOf(el.parentElement);
      el.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1100, delay: base + Math.max(0, k) * 70, easing: M, fill: 'backwards' });
    }
  };
  // a masked element (clip-path fully closed) never counts as visible to the observer, so watch its parent instead
  const maskOf = new Map();
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const t = en.target; io.unobserve(t);
    if (t.matches('.split, .rv, .rv-scale')) show(t);
    maskOf.get(t)?.forEach(el => show(el)); maskOf.delete(t);
  }), { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
  const watch = () => document.querySelectorAll('.split:not(.in), .rv:not(.in), .rv-scale:not(.in), .rv-mask:not(.in)').forEach(el => {
    // the hero waits for the curtain; everything else reveals when it scrolls into view
    if (el.closest('.hero') || el.closest('.wall')) return;
    if (el.classList.contains('rv-mask')) {
      const p = el.parentElement;
      maskOf.set(p, [...(maskOf.get(p) || []), el]); io.observe(p);
    } else io.observe(el);
  });
  addEventListener('pt:reveal', () => {
    document.querySelectorAll('.hero .split, .wall .split').forEach(el => show(el));
    document.querySelectorAll('.hero .rv, .wall .rv').forEach(el => show(el, 450));
    watch();
  }, { once: true });
  arrive();

  /* ---------- parallax: decorations drift slightly against the scroll ---------- */
  const drift = [...document.querySelectorAll('.deco:not(.pens):not(.earphones), .ghost-word')].map((el, i) => ({
    el, sec: el.closest('section, footer') || el.parentElement, k: (i % 2 ? .06 : -.05) * (el.classList.contains('ghost-word') ? 1.6 : 1),
  }));
  let pr = 0;
  const para = () => {
    pr = 0; const vh = innerHeight;
    drift.forEach(d => {
      const r = d.sec.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      d.el.style.translate = `0 ${((r.top + r.height / 2 - vh / 2) * d.k).toFixed(1)}px`;
    });
  };
  addEventListener('scroll', () => { if (!pr) pr = requestAnimationFrame(para); }, { passive: true });
  para();

  if (!fine) return;

  /* ---------- smooth wheel scrolling (desktop mouse only) ---------- */
  let target = scrollY, cur = scrollY, sr = 0;
  const max = () => document.documentElement.scrollHeight - innerHeight;
  const step = () => {
    cur += (target - cur) * 0.12;
    if (Math.abs(target - cur) < 0.5) cur = target;
    scrollTo({ top: cur, behavior: 'instant' });   // the page has scroll-behavior: smooth; don't smooth twice
    sr = cur === target ? 0 : requestAnimationFrame(step);
  };
  addEventListener('wheel', e => {
    if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    // let inner scroll areas (project details, the 3D scene) keep their own wheel
    for (let n = e.target; n && n !== document.body; n = n.parentElement) {
      if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return;
    }
    e.preventDefault();
    if (!sr) cur = scrollY, target = scrollY;
    target = Math.max(0, Math.min(max(), target + e.deltaY * (e.deltaMode === 1 ? 40 : 1)));
    if (!sr) sr = requestAnimationFrame(step);
  }, { passive: false });
  addEventListener('scroll', () => { if (!sr) target = cur = scrollY; }, { passive: true });   // keyboard, scrollbar, anchors

  /* ---------- 4. micro-interactions ---------- */
  // magnetic buttons: drift a few px toward the cursor
  document.querySelectorAll('.btn, .lang button, .links .copy').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
      b.style.translate = `${(x * 8).toFixed(1)}px ${(y * 6).toFixed(1)}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });
  // 3D tilt on the info cards
  document.querySelectorAll('.sheet').forEach(c => {
    c.classList.add('tilt');
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

/* ---------- developer-style UI: sound switch, tooltips, status, cursor, feedback ---------- */
function devUI() {
  const th = () => document.documentElement.lang === 'th';

  // sound switch + volume, next to the language buttons
  const bar = document.querySelector('.topbar'), langEl = bar?.querySelector('.lang');
  if (langEl) {
    const tools = document.createElement('div'); tools.className = 'tools';
    langEl.replaceWith(tools);
    const snd = document.createElement('div'); snd.className = 'snd';
    snd.innerHTML = `<button class="snd-switch" type="button" role="switch"><span class="lbl"></span><span class="knob" aria-hidden="true"></span></button>
      <div class="snd-pop"><label><span class="vl"></span> <input type="range" min="0" max="100" step="5"></label><output></output></div>`;
    tools.append(snd, langEl);
    const sw = snd.querySelector('.snd-switch'), range = snd.querySelector('input'), outp = snd.querySelector('output');
    const paint = () => {
      sw.setAttribute('aria-checked', String(sound.on));
      snd.querySelector('.lbl').textContent = th() ? 'เสียง' : 'Sound';   // content file: ปุ่มเสียง "เสียง / Sound"
      snd.querySelector('.vl').textContent = th() ? 'ระดับ' : 'vol';
      sw.setAttribute('aria-label', th() ? 'เสียงคลิก' : 'Click sounds');
      range.value = Math.round(sound.volume * 100); outp.textContent = range.value + '%';
      range.setAttribute('aria-label', th() ? 'ระดับเสียง' : 'Volume');
    };
    sw.addEventListener('click', () => { sound.setOn(!sound.on); paint(); if (sound.on) setTimeout(() => sound.play('toggle'), 30); });
    range.addEventListener('input', () => { sound.setVolume(range.value / 100); outp.textContent = range.value + '%'; });
    range.addEventListener('change', () => sound.play('blip'));
    addEventListener('soundchange', paint); document.addEventListener('langchange', paint); paint();
  }

  // sounds mapped to interactions (pointerdown = instant feedback); hover blips only on the menu and buttons
  // order matters: the first match wins; anything else you can press gets the mechanical click
  const SEL = [
    ['toggle', '.lang button, .view button'],
    ['pop', '.brands figure'],
    ['click', 'button:not(.snd-switch):not(#prev):not(#next), a[href], [role="button"], .fcard, .s6, .chip, .sheet, .snap, input[type="range"]'],
  ];
  document.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    for (const [name, sel] of SEL) if (e.target.closest(sel)) { sound.play(name); return; }
  });
  document.addEventListener('keydown', e => {   // keyboard users hear the same click on Enter / Space
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('button, a[href]')) sound.play('click');
  });
  if (fine) document.addEventListener('pointerover', e => {
    const t = e.target.closest('.pill a, .btn');
    if (t && !t.contains(e.relatedTarget)) sound.play('blip');
  });

  // terminal-style tooltips: one shared element, text types itself in
  const tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('role', 'tooltip'); document.body.append(tip);
  document.querySelectorAll('.stars [title]').forEach(el => { el.dataset.tip = el.title; el.removeAttribute('title'); });
  document.querySelectorAll('.brands figure').forEach(f => { f.dataset.tip = f.querySelector('figcaption')?.textContent || ''; });
  let tipFor = null, tipTimer = 0;
  const place = el => {
    const r = el.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = Math.max(8, r.top - tip.offsetHeight - 10) + 'px';
  };
  function say(el, text, cls = '') {
    tipFor = el; clearInterval(tipTimer);
    tip.className = 'tip on ' + cls; tip.textContent = calm ? text : '';
    let i = 0; place(el);
    if (!calm) tipTimer = setInterval(() => { tip.textContent = text.slice(0, ++i); place(el); if (i >= text.length) clearInterval(tipTimer); }, 18);
  }
  const hush = () => { tipFor = null; clearInterval(tipTimer); tip.classList.remove('on'); };
  document.addEventListener('pointerover', e => { const el = e.target.closest('[data-tip]'); if (el && el !== tipFor) say(el, el.dataset.tip); });
  document.addEventListener('pointerout', e => { const el = e.target.closest('[data-tip]'); if (el && !el.contains(e.relatedTarget)) hush(); });
  document.addEventListener('focusin', e => { const el = e.target.closest('[data-tip]'); if (el) say(el, el.dataset.tip); });
  document.addEventListener('focusout', hush);
  addEventListener('scroll', () => { if (tipFor && !tip.classList.contains('note')) hush(); }, { passive: true });

  // command feedback for other scripts (the e-mail copy button): a short terminal note + success / error sound
  window.termNote = (el, ok, text) => {
    sound.play(ok ? 'success' : 'error');
    say(el, text, 'note ' + (ok ? 'ok' : 'err'));
    setTimeout(() => { if (tipFor === el) hush(); }, 1800);
  };

  // digital cursor: corner brackets that trail the pointer, widen over controls and pinch on press (desktop only)
  if (!fine || calm) return;
  const cur = document.createElement('div'); cur.className = 'cursor off'; cur.setAttribute('aria-hidden', 'true'); document.body.append(cur);
  let x = -100, y = -100, cx = x, cy = y, raf = 0;
  const loop = () => {
    cx += (x - cx) * 0.28; cy += (y - cy) * 0.28;
    cur.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.2 ? requestAnimationFrame(loop) : 0;
  };
  const HOT = 'a, button, input, [role="switch"], .hang, .fcard, .brands figure, [data-tip], iframe';
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY; cur.classList.remove('off');
    cur.classList.toggle('hot', !!e.target.closest(HOT));
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  addEventListener('pointerdown', () => cur.classList.add('down'));
  addEventListener('pointerup', () => cur.classList.remove('down'));
  document.addEventListener('pointerleave', () => cur.classList.add('off'));
  addEventListener('blur', () => cur.classList.add('off'));
}
