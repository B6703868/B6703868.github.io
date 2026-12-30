import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, s, tw, EASE} from '../components/anim';
import {Outlined, PawShape} from '../components/ui';
import durations from './vo-durations.json';
import {VO} from './timeline';

export type Rect = [number, number, number, number]; // x y w h ในพิกัดภาพหน้าจอ 1170×2532
export type View = {x: number; y: number; z: number};
export type Key = View & {t: number};

/** การ์ดที่โชว์หน้าจอจริง */
export const CARD = {left: 90, top: 352, w: 900, h: 1076}; // เว้นใต้การ์ดไว้วางป้าย "หน้าจอจริง"
const SW = 1170, SH = 2532;

/** เวลาในฉาก: แปลงวินาทีของทั้งคลิป → เฟรมของฉากนั้น */
export const useAt = (start: number) => {
  const f = useCurrentFrame();
  return {f, a: (sec: number) => s(sec - start), after: (sec: number) => f >= s(sec - start), between: (x: number, y: number) => f >= s(x - start) && f < s(y - start)};
};

const smooth = (n: number) => n * n * (3 - 2 * n);
export const cam = (f: number, start: number, keys: Key[]): View => {
  let k: View = keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1], fa = s(a.t - start), fb = s(b.t - start);
    if (f >= fb) { k = b; continue; }
    if (f >= fa) return {x: tw(f, fa, fb, a.x, b.x, smooth), y: tw(f, fa, fb, a.y, b.y, smooth), z: tw(f, fa, fb, a.z, b.z, smooth)};
    break;
  }
  return k;
};

/** พิกัดภาพหน้าจอ → พิกัดบนวิดีโอ ตามกล้อง */
export const toStage = (v: View, x: number, y: number) => {
  const k = (CARD.w / SW) * v.z;
  const off = (size: number, view: number, c: number) => (size * k <= view ? (view - size * k) / 2 : Math.min(0, Math.max(view - size * k, view / 2 - c * k)));
  const ox = off(SW, CARD.w, v.x), oy = off(SH, CARD.h, v.y);
  return {x: CARD.left + ox + x * k, y: CARD.top + oy + y * k, k, ox, oy};
};
export const center = (r: Rect): [number, number] => [r[0] + r[2] / 2, r[1] + r[3] / 2];

export type Shot = {t: number; src: string; mode?: 'cut' | 'fade' | 'sheet' | 'push'; sheet?: Rect};

/** หน้าจอจริงในกรอบ: สลับสถานะก่อน/หลังกด (ภาพแคปจริงจากเดโม) */
export const Phone: React.FC<{start: number; shots: Shot[]; view: View; children?: React.ReactNode}> = ({start, shots, view, children}) => {
  const f = useCurrentFrame();
  let i = 0;
  while (i + 1 < shots.length && f >= s(shots[i + 1].t - start)) i++;
  const cur = shots[i], prev = shots[Math.max(0, i - 1)];
  const {k, ox, oy} = toStage(view, 0, 0);
  const at = s(cur.t - start);
  const img = (src: string, style?: React.CSSProperties) => <Img src={staticFile(`v2/screens/${src}.webp`)} style={{position: 'absolute', left: ox, top: oy, width: SW * k, height: SH * k, ...style}} />;
  const p = tw(f, at, at + 22, 0, 1, EASE.out);
  return (
    <div style={{position: 'absolute', left: CARD.left - 10, top: CARD.top - 10, width: CARD.w, height: CARD.h, border: `10px solid ${C.white}`, outline: `6px solid ${C.brown}`, borderRadius: 56, overflow: 'hidden', background: C.rose, boxShadow: '0 36px 60px rgba(94,58,40,.32)'}}>
      {(cur.mode === 'fade' && p < 1) && img(prev.src)}
      {(!cur.mode || cur.mode === 'cut') && img(cur.src)}
      {cur.mode === 'fade' && img(cur.src, {opacity: tw(f, at, at + 9, 0, 1)})}
      {cur.mode === 'push' && (<>{p < 1 && img(prev.src, {translate: `0 ${-p * 160}px`, opacity: 1 - p})}{img(cur.src, {translate: `0 ${(1 - p) * 160}px`, opacity: Math.min(1, p * 2)})}</>)}
      {cur.mode === 'sheet' && cur.sheet && (
        <>
          {img(prev.src)}
          {img(cur.src, {opacity: p, clipPath: `inset(0 0 ${100 - (cur.sheet[1] / SH) * 100}% 0)`})}
          {img(cur.src, {translate: `0 ${(1 - p) * cur.sheet[3] * k}px`, clipPath: `inset(${(cur.sheet[1] / SH) * 100}% 0 0 0)`})}
        </>
      )}
      {children}
    </div>
  );
};

/** หรี่ส่วนที่ไม่เกี่ยว แล้วส่องจุดสำคัญ (วางเป็นลูกของ Phone) */
export type SpotKey = {from: number; to: number; rect: Rect; pad?: number};
export const Spot: React.FC<{start: number; view: View; keys: SpotKey[]}> = ({start, view, keys}) => {
  const f = useCurrentFrame();
  const i = keys.findIndex((k) => f >= s(k.from - start) && f < s(k.to - start));
  if (i < 0) return null;
  const k = keys[i];
  const prev = i > 0 && keys[i - 1].to >= k.from - 0.05 ? keys[i - 1] : null;
  const p = tw(f, s(k.from - start), s(k.from - start) + 18, 0, 1);
  const pad = k.pad ?? 18;
  const box = (r: Rect, z: number) => {
    const a = toStage(view, r[0], r[1]);
    return {x: a.x - CARD.left - z, y: a.y - CARD.top - z, w: r[2] * a.k + z * 2, h: r[3] * a.k + z * 2};
  };
  const to = box(k.rect, pad);
  const from = prev ? box(prev.rect, prev.pad ?? 18) : {x: to.x - 90, y: to.y - 90, w: to.w + 180, h: to.h + 180};
  const m = (a: number, b: number) => a + (b - a) * p;
  const fadeOut = i === keys.length - 1 || keys[i + 1].from > k.to + 0.05 ? tw(f, s(k.to - start) - 8, s(k.to - start), 1, 0) : 1;
  const pulse = 1 + 0.5 * Math.max(0, Math.sin((f - s(k.from - start)) / 9));
  return (
    <div style={{position: 'absolute', left: m(from.x, to.x), top: m(from.y, to.y), width: m(from.w, to.w), height: m(from.h, to.h), borderRadius: 30, border: `8px solid ${C.accent}`,
      boxShadow: `0 0 0 ${5 * pulse}px rgba(255,253,249,.95), 0 0 0 4000px rgba(52,30,18,${0.62 * (prev ? 1 : p) * fadeOut})`, opacity: fadeOut}} />
  );
};

/** อุ้งเท้าแมวเป็นเคอร์เซอร์: เดินตาม path (พิกัดวิดีโอ) และกดพร้อมคลื่น */
export const Paw: React.FC<{start: number; path: {t: number; x: number; y: number}[]; taps: number[]; hide?: number}> = ({start, path, taps, hide}) => {
  const f = useCurrentFrame();
  const first = s(path[0].t - start);
  if (f < first || (hide !== undefined && f > s(hide - start))) return null;
  let x = path[0].x, y = path[0].y;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1], fa = s(a.t - start), fb = s(b.t - start);
    if (f >= fb) { x = b.x; y = b.y; continue; }
    if (f >= fa) { x = tw(f, fa, fb, a.x, b.x, EASE.inOut); y = tw(f, fa, fb, a.y, b.y, EASE.inOut); }
    break;
  }
  const tap = taps.map((t) => s(t - start)).find((t) => f >= t - 5 && f < t + 30);
  const press = tap !== undefined && f < tap + 7 ? 0.8 : 1;
  return (
    <>
      {taps.map((t) => {
        const at = s(t - start);
        if (f < at || f > at + 30) return null;
        return [0, 8].map((d) => {
          const r = tw(f, at + d, at + d + 22, 0, 1);
          const pt = path.reduce((acc, q) => (q.t <= t + 0.001 ? q : acc), path[0]);
          return <div key={`${t}-${d}`} style={{position: 'absolute', left: pt.x - 100, top: pt.y - 100, width: 200, height: 200, borderRadius: 999, border: `12px solid ${d ? C.white : C.accent}`, scale: String(r * 1.3), opacity: f < at + d ? 0 : 1 - r}} />;
        });
      })}
      <svg width={170} height={170} viewBox="-100 -90 200 250" style={{position: 'absolute', left: x - 52, top: y - 22, scale: String(press), rotate: '-24deg', opacity: tw(f, first, first + 8, 0, 1) * (hide !== undefined ? tw(f, s(hide - start) - 8, s(hide - start), 1, 0) : 1), filter: 'drop-shadow(0 10px 8px rgba(52,30,18,.35))'}}>
        <PawShape />
      </svg>
    </>
  );
};

/** ป้ายหัวฉากเดโม: เริ่มด้วย "ปัญหา" แล้วพลิกเป็น "ประโยชน์" หลังกดเสร็จ */
export const Banner: React.FC<{start: number; n: string; problem: string; benefit: string; flip: number}> = ({start, n, problem, benefit, flip}) => {
  const f = useCurrentFrame();
  const done = f >= s(flip - start);
  const p = pop(f, done ? s(flip - start) : 6, 11, 200);
  return (
    <div style={{position: 'absolute', left: 540, top: 132, translate: '-50% 0', scale: String(0.7 + 0.3 * p), rotate: `${done ? 1.2 : -1.4}deg`, width: 880, opacity: Math.min(1, p * 3)}}>
      <div style={{background: done ? C.mint : C.white, border: `6px solid ${C.brown}`, borderRadius: 40, boxShadow: '0 14px 0 6px rgba(94,58,40,.13)', padding: '26px 30px 14px', textAlign: 'center'}}>
        <div style={{font: `600 ${problemSize(done ? benefit : problem)}px/1.5 ${F.bold}`, color: C.ink, whiteSpace: 'nowrap'}}>{done ? benefit : problem}</div>
      </div>
      <div style={{position: 'absolute', left: 26, top: -26, font: `700 34px/1.5 ${F.cute}`, color: C.white, background: done ? '#5F8F7E' : C.accent, border: `4px solid ${C.white}`, borderRadius: 99, padding: '0 26px', rotate: '-4deg'}}>
        {done ? '✓ ได้อะไร' : `ปัญหา ${n}`}
      </div>
    </div>
  );
};
const problemSize = (t: string) => (t.length > 26 ? 54 : t.length > 21 ? 62 : 72);

/** ซับตามเสียงพากย์ */
export const VoCaps: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / 60;
  let cur: [string, number, string] | undefined;
  for (const v of VO) if (sec >= v[1] - 0.05) cur = v;
  if (!cur) return null;
  const [id, at, text] = cur;
  if (sec > at + (durations as Record<string, number>)[id] + 0.3 || /^(h|z|p[123])/.test(id)) return null;
  const p = pop(f, s(at - 0.05), 13, 300);
  return (
    <div style={{position: 'absolute', left: 530, top: 1500, translate: '-50% 0', scale: String(0.8 + 0.2 * p), width: 'max-content', maxWidth: 940}}>
      <div style={{font: `700 ${text.length > 24 ? 46 : 52}px/1.5 ${F.text}`, color: C.white, background: C.ink, padding: '6px 34px 8px', borderRadius: 30, border: `5px solid ${C.white}`, textAlign: 'center', whiteSpace: 'pre', boxShadow: '0 10px 24px rgba(94,58,40,.3)'}}>{text}</div>
    </div>
  );
};

/** มุกลายมือ: ตัวหนังสือขอบขาว + ลูกศรวาดเอง */
export const Scribble: React.FC<{start: number; at: number; out?: number; x: number; y: number; size?: number; rot?: number; color?: string; children: string; arrow?: string}> = ({start, at, out, x, y, size = 62, rot = -6, color = C.ink, children, arrow}) => {
  const f = useCurrentFrame();
  const a = s(at - start), o = out === undefined ? Infinity : s(out - start);
  if (f < a || f >= o) return null;
  const p = pop(f, a, 9, 220);
  const k = tw(f, a + 6, a + 26, 0, 1);
  return (
    <>
      {arrow && (
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <path d={arrow} fill="none" stroke={C.white} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
          <path d={arrow} fill="none" stroke={C.accent} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
        </svg>
      )}
      <div style={{position: 'absolute', left: x, top: y + float(f, x, 4, 20), translate: '-50% 0', rotate: `${rot}deg`, scale: String(p), font: `700 ${size}px/1.4 ${F.cute}`, color, whiteSpace: 'pre', textAlign: 'center', filter: 'drop-shadow(0 6px 6px rgba(52,30,18,.3))'}}>
        <Outlined text={children} stroke={18} />
      </div>
    </>
  );
};

/** สติกเกอร์มุก (กระแทกเข้าแบบ meme) */
export const Meme: React.FC<{start: number; at: number; out?: number; x: number; y: number; size?: number; rot?: number; bg?: string; color?: string; sub?: string; children: React.ReactNode}> = ({start, at, out, x, y, size = 64, rot = -5, bg = C.white, color = C.ink, sub, children}) => {
  const f = useCurrentFrame();
  const a = s(at - start), o = out === undefined ? Infinity : s(out - start);
  if (f < a || f >= o) return null;
  const p = tw(f, a, a + 9, 0, 1, EASE.back);
  return (
    <div style={{position: 'absolute', left: x, top: y, translate: '-50% 0', rotate: `${rot}deg`, scale: String(2 - p), opacity: Math.min(1, p * 2), textAlign: 'center'}}>
      <div style={{font: `600 ${size}px/1.45 ${F.bold}`, color, background: bg, padding: `${size * 0.16}px ${size * 0.5}px`, borderRadius: 26, border: `6px solid ${C.brown}`, outline: `8px solid ${C.white}`, whiteSpace: 'pre', boxShadow: '0 18px 0 6px rgba(94,58,40,.18)'}}>{children}</div>
      {sub && <div style={{font: `600 30px/1.8 ${F.text}`, color: C.white, background: C.ink, borderRadius: 99, padding: '0 22px', display: 'inline-block', marginTop: 24, whiteSpace: 'nowrap'}}>{sub}</div>}
    </div>
  );
};

/** ป้ายมุมการ์ด: บอกว่าเป็นหน้าจอจริง ข้อมูลสมมติ */
export const RealTag: React.FC = () => (
  <div style={{position: 'absolute', left: 104, top: 1446, font: `600 24px/1.7 ${F.text}`, color: C.ink, background: 'rgba(255,253,249,.94)', padding: '0 18px', borderRadius: 99, border: `3px solid ${C.brown}`, whiteSpace: 'nowrap'}}>หน้าจอจริง · ข้อมูลตัวอย่าง</div>
);

export const Sprite: React.FC<{name: string; w: number; x: number; y: number; style?: React.CSSProperties}> = ({name, w, x, y, style}) => (
  <Img src={staticFile(`v2/img/${name}.webp`)} style={{position: 'absolute', left: x - w / 2, top: y, width: w, ...style}} />
);

/** เปลี่ยนฉากแบบต่าง ๆ (ไม่ใช้ท่าเดียวกันทุกฉาก) */
export const Enter: React.FC<{kind: 'paper' | 'whip' | 'zoom' | 'iris' | 'drop'; children: React.ReactNode}> = ({kind, children}) => {
  const f = useCurrentFrame();
  const p = tw(f, 0, 14, 0, 1);
  const style: React.CSSProperties =
    kind === 'paper' ? {clipPath: `polygon(0 0, ${p * 130}% 0, ${p * 130 - 18}% 25%, ${p * 130}% 50%, ${p * 130 - 18}% 75%, ${p * 130 - 4}% 100%, 0 100%)`}
      : kind === 'whip' ? {translate: `${(1 - p) * 1080}px 0`, filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined}
        : kind === 'zoom' ? {scale: String(1.35 - 0.35 * p), opacity: Math.min(1, p * 3)}
          : kind === 'drop' ? {translate: `0 ${(1 - p) * -1920}px`}
            : {clipPath: `circle(${p * 1200}px at 50% 55%)`};
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};
