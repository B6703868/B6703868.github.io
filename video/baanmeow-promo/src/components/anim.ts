import {Easing, interpolate, spring} from 'remotion';

export const FPS = 60;
export const s = (sec: number) => Math.round(sec * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.7, 0, 0.2, 1),
  in: Easing.bezier(0.6, 0, 0.9, 0.3),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
};
export const tw = (f: number, a: number, b: number, from: number, to: number, easing = EASE.out) =>
  interpolate(f, [a, b], [from, to], {...clamp, easing});
/** สปริงเด้งเกินแล้วนิ่ง (overshoot & settle) 0→1 */
export const pop = (f: number, at: number, damping = 11, stiffness = 180) =>
  f < at ? 0 : spring({frame: f - at, fps: FPS, config: {damping, stiffness, mass: 0.8}});
/** squash & stretch ตอนกระแทกพื้น: คืนค่า [scaleX, scaleY] */
export const squash = (f: number, hit: number, amt = 0.22): [number, number] => {
  const t = f - hit;
  if (t < 0) return [1 - amt * 0.35, 1 + amt * 0.5];
  const k = amt * Math.exp(-t / 7) * Math.cos(t / 3.2);
  return [1 + k, 1 - k];
};
/** ลอยเบา ๆ */
export const float = (f: number, seed = 0, amp = 8, speed = 40) => Math.sin(f / speed + seed * 1.7) * amp;
/** สุ่มแบบคงที่ */
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
