// Central UI sound manager. Sounds are short real recordings (Kenney "Interface Sounds", CC0, see sfx/LICENSE-kenney.txt),
// decoded once and played through the Web Audio API.
// - one AudioContext and one master gain for the whole page; the 13 small mp3 files load once
// - nothing plays until the visitor's first click / key press (browser autoplay rules)
// - each sound has a minimum gap, and at most 10 voices run at once, so nothing stacks up or gets loud
// - on/off and volume are remembered in localStorage

const KEY_ON = 'snd', KEY_VOL = 'sndVol';
const state = {
  on: localStorage.getItem(KEY_ON) !== 'off',
  vol: Math.min(1, Math.max(0, parseFloat(localStorage.getItem(KEY_VOL) ?? '0.6'))),
};
let ctx = null, master = null, voices = 0;
const last = {};
const GAP = { slide: 260, riffle: 500, flip: 220, print: 170, blip: 90, click: 40, key: 28, whoosh: 300, toggle: 80, pop: 120, success: 300, error: 300 };

const FILES = ['click', 'key1', 'key2', 'key3', 'tick', 'switch', 'whoosh', 'pop', 'success', 'error', 'slide', 'riffle', 'print'];
const buf = {};
// one recording, at a gain, optionally later and at a slightly different speed (pitch) so repeats never sound identical
function sample(f, gain, at = 0, rate = 0.97 + Math.random() * 0.06) {
  const b = buf[f]; if (!b) return;
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain;
  s.connect(g).connect(master); s.start(t); voice(b.duration / rate + at);
}

// The context is made as soon as the page loads. Chrome lets it run straight away when the visitor already clicked
// on the previous page of this site; otherwise it waits (suspended) and the first click / key press starts it.
function init() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || ctx) return;
  ctx = new AC();
  // master -> gentle low-pass (no sharp highs) -> soft limiter (nothing ever jumps out) -> speakers
  master = ctx.createGain(); master.gain.value = state.vol;
  const warm = ctx.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 7000; warm.Q.value = 0.5;   // just takes the edge off
  const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -24; limit.knee.value = 18; limit.ratio.value = 6; limit.attack.value = 0.003; limit.release.value = 0.15;
  master.connect(warm).connect(limit).connect(ctx.destination);
  for (const f of FILES) fetch(new URL(`sfx/${f}.mp3`, import.meta.url)).then(r => r.arrayBuffer()).then(a => ctx.decodeAudioData(a)).then(b => { buf[f] = b; }).catch(() => {});
}
function unlock() { init(); if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); }
init();
['pointerdown', 'pointerup', 'click', 'keydown', 'touchstart', 'touchend'].forEach(t => addEventListener(t, unlock, { capture: true, passive: true }));
// back / forward cache: pause the device while the page is away, pick it up again when it comes back
addEventListener('pagehide', () => { ctx?.suspend().catch(() => {}); });
addEventListener('pageshow', e => { if (e.persisted) unlock(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) unlock(); });

function voice(dur) {
  voices++; setTimeout(() => voices--, dur * 1000 + 50);
}

const SOUNDS = {   // gains are before the master volume (default 60%)
  click()   { sample('click', 0.32); },                                        // buttons and links
  key()     { sample(['key1', 'key2', 'key3'][Math.random() * 3 | 0], 0.3); },  // keycaps: a different key each press
  blip()    { sample('tick', 0.1); },                                          // hover: barely there
  flip()    { sample('tick', 0.14, 0, 0.9 + Math.random() * 0.1); },          // pointing at a folder card
  toggle()  { sample('switch', 0.3); },                                        // sound switch, TH / EN
  whoosh()  { sample('whoosh', 0.2); },                                        // page change
  pop()     { sample('pop', 0.26); },                                          // panel / picture viewer opens
  success() { sample('success', 0.24); },                                      // copied
  error()   { sample('error', 0.22); },
  slide()   { sample('slide', 0.26); },                                        // projects: next card
  riffle()  { for (let i = 0; i < 3; i++) sample('riffle', 0.2 - i * 0.05, i * 0.06, 0.92 + i * 0.07); },   // cards fanning out of the folder
  print()   { sample('print', 0.12); },                                        // photo strip moving
};

export function play(name) {
  if (!state.on || !ctx || !SOUNDS[name]) return;
  if (ctx.state !== 'running') { ctx.resume().catch(() => {}); return; }   // still locked: no click on this page yet
  const now = performance.now();
  if (now - (last[name] || 0) < (GAP[name] || 60) || voices > 10) return;
  last[name] = now;
  SOUNDS[name]();
}
export const sound = {
  play,
  get on() { return state.on; },
  get volume() { return state.vol; },
  get status() { return ctx ? ctx.state : 'locked'; },   // 'locked' until the first click / key press
  setOn(v) { state.on = !!v; localStorage.setItem(KEY_ON, state.on ? 'on' : 'off'); dispatchEvent(new Event('soundchange')); },
  setVolume(v) {
    state.vol = Math.min(1, Math.max(0, +v)); localStorage.setItem(KEY_VOL, String(state.vol));
    if (master) master.gain.setTargetAtTime(state.vol, ctx.currentTime, 0.02);
    dispatchEvent(new Event('soundchange'));
  },
};
window.uiSound = sound;
