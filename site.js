import './motion.js?v=11';   // page curtain, reveals, smooth scroll, micro-interactions
// language switch shared by every page: elements carry data-th / data-en
const LANG_KEY = 'lang';
export let lang = localStorage.getItem(LANG_KEY) || 'th';

export function applyLang(l) {
  lang = l; localStorage.setItem(LANG_KEY, l);
  document.documentElement.lang = l;
  document.querySelectorAll('[data-th]').forEach(el => { el.innerHTML = el.dataset[l]; });
  document.querySelectorAll('[data-alt-th]').forEach(el => { el.alt = el.dataset[l === 'th' ? 'altTh' : 'altEn']; });
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  // the 3D badge lives in an iframe on the home page
  const badge = document.querySelector('iframe.badge-frame');
  try { badge?.contentWindow?.__badge?.setLang(l); } catch {}
  document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
}

document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang)));

/* TH mode: Cormorant has no Thai, so a line that mixes Thai with Latin or digits ("ปี 3", "BOI-STEM++ ระบบ…")
   rendered as two fonts side by side. Such lines, and any list (ul / ol / dl / .links) holding Thai rows,
   get .th-sans: Anuphan for the whole line or list. English-only lines keep Cormorant.
   Re-run on language change and whenever a page rebuilds its content (projects detail panel). */
const TH = /[฀-๿]/, LAT = /[A-Za-z0-9]/;
const SKIP = 'h1, .term, .tip, script, style, .giant, .wordmark, .ghost-word, .count';
const serif = el => getComputedStyle(el).fontFamily.startsWith('"Cormorant');
// the element's own text as lines: text nodes and inline children, split at <br>
const lineText = el => [...el.childNodes].map(n => n.nodeType === 3 ? n.textContent : n.nodeName === 'BR' ? '\n'
  : n.nodeType === 1 && getComputedStyle(n).display.startsWith('inline') ? n.textContent : '').join('').split('\n');
let marking = false;
function thaiLines() {
  marking = true;
  document.querySelectorAll('.th-sans').forEach(e => e.classList.remove('th-sans'));
  if (document.documentElement.lang === 'th') {
    document.querySelectorAll('body *').forEach(el => {
      if (el.closest(SKIP) || !serif(el)) return;
      const lines = lineText(el);
      if (!lines.some(l => TH.test(l))) return;
      const group = el.closest('ul, ol, dl, .links');
      if (group) group.classList.add('th-sans');
      else if (lines.some(l => TH.test(l) && LAT.test(l))) el.classList.add('th-sans');
    });
  }
  requestAnimationFrame(() => { marking = false; });
}
let queued = 0;
const requeue = () => { if (!marking && !queued) queued = requestAnimationFrame(() => { queued = 0; thaiLines(); }); };
document.addEventListener('langchange', requeue);
new MutationObserver(requeue).observe(document.body, { childList: true, subtree: true });
document.fonts?.ready.then(requeue);
thaiLines();
applyLang(lang);

// the badge loads its model asynchronously; tell it the language once it is ready
const frame = document.querySelector('iframe.badge-frame');
frame?.addEventListener('load', () => {
  let tries = 0;
  const t = setInterval(() => {
    const b = frame.contentWindow?.__badge;
    if (b?.ready || ++tries > 60) { clearInterval(t); b?.setLang(lang); }
  }, 250);
});

// main menu: the chrome capsule sits under the current page and slides to the next one
const pill = document.querySelector('.pill');
if (pill) {
  const ind = pill.querySelector('.ind'), links = [...pill.querySelectorAll('a')];
  const here = Math.max(0, links.findIndex(a => a.getAttribute('aria-current') === 'page'));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const place = i => { const a = links[i]; ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px'; };
  // arrive from the page we came from, then glide to this one
  const from = Number(sessionStorage.getItem('navFrom'));
  sessionStorage.removeItem('navFrom');
  ind.classList.add('still'); place(Number.isInteger(from) && links[from] && !calm ? from : here);
  // glide once the page curtain has lifted (motion.js fires pt:reveal; straight away without it)
  let glided = false;
  const glide = () => { if (glided) return; glided = true; requestAnimationFrame(() => requestAnimationFrame(() => { ind.classList.remove('still'); ind.classList.add('on'); place(here); spy(); })); };
  addEventListener('pt:reveal', glide, { once: true }); setTimeout(glide, 1500);
  // scroll-spy: on a long page the capsule jumps to the menu item of the section in view (sections carry data-nav)
  let spot = here;
  const mark = i => links.forEach((a, n) => a.classList.toggle('spot', n === i));
  const spy = () => {
    const y = innerHeight * 0.45;
    const sec = [...document.querySelectorAll('[data-nav]')].find(d => { const r = d.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    const i = sec ? links.findIndex(a => a.dataset.key === sec.dataset.nav) : here;
    const next = i < 0 ? here : i;
    if (next !== spot) { spot = next; place(spot); mark(spot); }
  };
  mark(here); addEventListener('scroll', spy, { passive: true });
  // labels change width with the language and once the web fonts arrive
  const settle = () => { ind.classList.add('still'); place(spot); requestAnimationFrame(() => ind.classList.remove('still')); };
  document.addEventListener('langchange', settle); addEventListener('resize', settle); document.fonts?.ready.then(settle);
  links.forEach((a, i) => a.addEventListener('click', e => {
    if (a.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
    // a link to a section of this page (About -> index.html#about) just scrolls there
    const same = a.pathname === location.pathname && a.hash && document.querySelector(a.hash);
    if (same) { e.preventDefault(); same.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); history.replaceState(null, '', a.hash); return; }
    if (i === here) { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); return; }
    if (calm || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); sessionStorage.setItem('navFrom', String(spot)); place(i);
    window.pageLeave ? window.pageLeave(a.href) : setTimeout(() => { location.href = a.href; }, 380);
  }));
}

// top bar gets its backing band once the page has scrolled
{
  const tb = document.querySelector('.topbar');
  const lift = () => tb?.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', lift, { passive: true }); lift();
}
// top bar text turns white while a dark section sits under it
const bar = document.querySelector('.topbar'), darks = [...document.querySelectorAll('.folder-sec, [data-tone="dark"]')];
if (bar && darks.length) {
  const tone = () => {
    const y = bar.offsetHeight / 2;
    bar.classList.toggle('on-dark', darks.some(d => { const r = d.getBoundingClientRect(); return r.top <= y && r.bottom >= y; }));
  };
  addEventListener('scroll', tone, { passive: true }); addEventListener('resize', tone); tone();
}
