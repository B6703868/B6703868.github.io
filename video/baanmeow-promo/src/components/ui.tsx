import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, rnd, s, tw} from './anim';
import type {Cap} from '../content';

export const Pic: React.FC<{src: string; w: number; x: number; y: number; rot?: number; sx?: number; sy?: number; style?: React.CSSProperties; origin?: string}> = ({src, w, x, y, rot = 0, sx = 1, sy = 1, style, origin = '50% 100%'}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', left: x - w / 2, top: y, width: w, rotate: `${rot}deg`, scale: `${sx} ${sy}`, transformOrigin: origin, ...style}} />
);

/** พื้นกระดาษมีตารางเล็กและเกรน */
export const Paper: React.FC<{color?: string; grid?: string; drift?: boolean}> = ({color = C.cream, grid = 'rgba(154,100,64,.11)', drift = true}) => {
  const f = useCurrentFrame();
  const d = drift ? (f * 0.25) % 54 : 0;
  return (
    <AbsoluteFill style={{background: color}}>
      <AbsoluteFill style={{backgroundImage: `linear-gradient(${grid} 2px, transparent 2px), linear-gradient(90deg, ${grid} 2px, transparent 2px)`, backgroundSize: '54px 54px', backgroundPosition: `${d}px ${d}px`}} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('img/grain.png')})`, opacity: 0.5, mixBlendMode: 'multiply'}} />
    </AbsoluteFill>
  );
};

export const Tape: React.FC<{x: number; y: number; w?: number; rot?: number; color?: string; at?: number}> = ({x, y, w = 190, rot = -8, color = C.mint, at = 0}) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 14, 220);
  return <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 54, rotate: `${rot}deg`, scale: `${p} 1`, opacity: p ? 0.88 : 0,
    background: `repeating-linear-gradient(45deg, ${color} 0 16px, rgba(255,255,255,.55) 16px 30px)`, clipPath: 'polygon(3% 0,100% 6%,97% 25%,100% 48%,96% 72%,99% 100%,2% 94%,5% 70%,0 46%,4% 20%)', boxShadow: '0 3px 8px rgba(94,58,40,.18)'}} />;
};

export const Sparkle: React.FC<{x: number; y: number; size?: number; at?: number; color?: string; seed?: number}> = ({x, y, size = 60, at = 0, color = '#F4C95D', seed = 0}) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 9, 200);
  const tw_ = 0.8 + 0.2 * Math.sin((f + seed * 13) / 7);
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{position: 'absolute', left: x - size / 2, top: y - size / 2, scale: String(p * tw_), rotate: `${float(f, seed, 12, 18)}deg`, overflow: 'visible'}}>
      <path d="M0-48 C6-12 12-6 48 0 C12 6 6 12 0 48 C-6 12-12 6-48 0 C-12-6-6-12 0-48Z" fill={color} stroke={C.white} strokeWidth={7} strokeLinejoin="round" />
    </svg>
  );
};

export const Heart: React.FC<{size: number; color?: string; style?: React.CSSProperties}> = ({size, color = C.accent, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 92" style={style}>
    <path d="M50 88C20 66 5 48 5 29 5 15 16 5 29 5c9 0 17 5 21 13C54 10 62 5 71 5c13 0 24 10 24 24 0 19-15 37-45 59Z" fill={color} stroke={C.white} strokeWidth={8} />
  </svg>
);

export const PawShape: React.FC<{fill?: string; pad?: string}> = ({fill = C.white, pad = C.accent}) => (
  <g>
    <path d="M-95 40C-105-35-55-70 0-70S105-35 95 40C85 120 45 150 0 150S-85 120-95 40Z" fill={fill} stroke={C.brown} strokeWidth={9} />
    <path d="M0 5C38 5 62 58 45 85 30 105 15 82 0 82S-30 105-45 85C-62 58-38 5 0 5Z" fill={pad} />
    <ellipse cx={-62} cy={-12} rx={22} ry={29} fill={pad} transform="rotate(-25 -62 -12)" />
    <ellipse cx={-21} cy={-38} rx={22} ry={29} fill={pad} />
    <ellipse cx={27} cy={-38} rx={22} ry={29} fill={pad} />
    <ellipse cx={66} cy={-10} rx={22} ry={29} fill={pad} transform="rotate(25 66 -10)" />
  </g>
);

export const PawStamp: React.FC<{x: number; y: number; size?: number; rot?: number; at?: number; opacity?: number; color?: string}> = ({x, y, size = 80, rot = 0, at = 0, opacity = 0.75, color = C.accent}) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 12, 260);
  if (!p) return null;
  return (
    <svg width={size} height={size} viewBox="-100 -90 200 200" style={{position: 'absolute', left: x - size / 2, top: y - size / 2, rotate: `${rot}deg`, scale: String(2 - p), opacity: opacity * Math.min(1, p)}}>
      <path d="M0 5C38 5 62 58 45 85 30 105 15 82 0 82S-30 105-45 85C-62 58-38 5 0 5Z" fill={color} />
      {[[-62, -12, -25], [-21, -40, 0], [27, -40, 0], [66, -10, 25]].map(([cx, cy, r]) => <ellipse key={cx} cx={cx} cy={cy} rx={22} ry={29} fill={color} transform={`rotate(${r} ${cx} ${cy})`} />)}
    </svg>
  );
};

/** กล่องพัสดุวาดเอง ลายเส้นน้ำตาลตามโทนบ้าน */
export const Parcel: React.FC<{w: number; tape?: string; stamp?: boolean}> = ({w, tape = C.blush, stamp = true}) => (
  <svg width={w} height={w * 0.86} viewBox="0 0 200 172" style={{display: 'block', overflow: 'visible'}}>
    <path d="M8 46 L40 8 H176 L194 46Z" fill="#EBC59B" stroke={C.brown} strokeWidth={5} strokeLinejoin="round" />
    <rect x={8} y={46} width={186} height={118} rx={8} fill={C.kraft} stroke={C.brown} strokeWidth={5} />
    <path d="M160 46H194V156q0 8-8 8H160Z" fill={C.kraftDark} opacity={0.55} />
    <path d="M88 8H122L122 46V92l-9-9-8 9-9-9-8 9V46Z" fill={tape} stroke={C.brown} strokeWidth={4} strokeLinejoin="round" />
    {stamp && <g transform="translate(46 122) scale(.17)"><PawShape fill="none" pad={C.brown} /></g>}
    <rect x={132} y={116} width={44} height={28} rx={4} fill={C.white} stroke={C.brown} strokeWidth={3} />
    <path d="M138 125h30M138 134h20" stroke={C.brown} strokeWidth={3} strokeLinecap="round" />
  </svg>
);

/** สติกเกอร์ข้อความ ขอบขาว+เส้นน้ำตาล */
export const Sticker: React.FC<{children: React.ReactNode; x: number; y: number; at?: number; out?: number; rot?: number; bg?: string; color?: string; size?: number; font?: string; tape?: boolean; bob?: number}> = ({children, x, y, at = 0, out, rot = -4, bg = C.white, color = C.ink, size = 50, font = F.cute, tape, bob = 4}) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 10, 200);
  const o = out === undefined ? 1 : tw(f, out, out + 12, 1, 0);
  if (!p || !o) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y + float(f, x, bob), translate: '-50% 0', rotate: `${rot + (1 - p) * -18}deg`, scale: String(p * o)}}>
      <div style={{font: `700 ${size}px/1.45 ${font}`, color, background: bg, padding: `${size * 0.16}px ${size * 0.55}px`, borderRadius: 999, border: `5px solid ${C.brown}`, outline: `8px solid ${C.white}`, whiteSpace: 'nowrap', boxShadow: '0 14px 0 6px rgba(94,58,40,.13)'}}>{children}</div>
      {tape && <div style={{position: 'absolute', left: -34, top: -22, width: 90, height: 34, background: C.mint, opacity: 0.9, rotate: '-30deg'}} />}
    </div>
  );
};

/** ขอบขาวแบบสองชั้น: ขอบอยู่หลังทั้งคำ จึงไม่ทับสระ/วรรณยุกต์ของตัวข้าง ๆ */
export const Outlined: React.FC<{text: string; stroke: number}> = ({text, stroke}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    <span aria-hidden="true" style={{position: 'absolute', inset: 0, color: C.white, WebkitTextStroke: `${stroke}px ${C.white}`}}>{text}</span>
    <span style={{position: 'relative'}}>{text}</span>
  </span>
);

/** ข้อความใหญ่เด้งทีละชิ้น */
export const Kinetic: React.FC<{words: string[]; y: number; size: number; at?: number; stagger?: number; colors?: string[]; font?: string; weight?: number; x?: number; from?: 'drop' | 'spin' | 'pop'; stroke?: number; gap?: number}> = ({words, y, size, at = 0, stagger = 7, colors = [C.ink], font = F.bold, weight = 600, x = 540, from = 'drop', stroke = 16, gap = 0.18}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, translate: '-50% 0', display: 'flex', gap: size * gap, whiteSpace: 'nowrap'}}>
      {words.map((w, i) => {
        const p = pop(f, at + i * stagger, 10, 170);
        const dy = from === 'drop' ? (1 - p) * -260 : 0;
        const r = from === 'spin' ? (1 - p) * -90 : (i % 2 ? 3 : -3) * p;
        return (
          <span key={i} style={{display: 'inline-block', font: `${weight} ${size}px/1.4 ${font}`, color: colors[i % colors.length], filter: 'drop-shadow(0 9px 0 rgba(94,58,40,.22))',
            translate: `0 ${dy + float(f, i, 4, 22)}px`, rotate: `${r}deg`, scale: String(from === 'drop' ? Math.min(1, p * 4) : p), opacity: p ? 1 : 0}}><Outlined text={w} stroke={stroke} /></span>
        );
      })}
    </div>
  );
};

/** ซับชั้นล่าง ทีละวลีสั้น */
export const Captions: React.FC<{caps: Cap[]; y?: number}> = ({caps, y = 1420}) => {
  const f = useCurrentFrame();
  const c = caps.find(([a, b]) => f >= s(a) && f < s(b));
  if (!c) return null;
  const p = pop(f, s(c[0]), 12, 260);
  return (
    <div style={{position: 'absolute', left: 510, top: y, translate: '-50% 0', scale: String(0.7 + 0.3 * p), rotate: `${(1 - p) * 4}deg`, maxWidth: 860}}>
      <div style={{font: `700 56px/1.5 ${F.text}`, color: C.white, background: C.ink, padding: '8px 36px 10px', borderRadius: 30, border: `5px solid ${C.white}`, textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(94,58,40,.3)'}}>{c[2]}</div>
    </div>
  );
};

/** ลูกศร/วงกลมดินสอ วาดเอง มีสั่นแบบเฟรมต่อเฟรม */
export const Doodle: React.FC<{d: string; at: number; dur?: number; color?: string; width?: number; out?: number; style?: React.CSSProperties}> = ({d, at, dur = 22, color = C.accent, width = 10, out, style}) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out)) return null;
  const k = tw(f, at, at + dur, 0, 1);
  const j = Math.floor(f / 8);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>
      <path d={d} fill="none" stroke={C.white} strokeWidth={width + 9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} transform={`translate(${rnd(j) * 4 - 2} ${rnd(j + 9) * 4 - 2})`} />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} transform={`translate(${rnd(j) * 4 - 2} ${rnd(j + 9) * 4 - 2})`} />
    </svg>
  );
};

export const circlePath = (cx: number, cy: number, rx: number, ry: number) =>
  `M ${cx - rx * 0.9} ${cy - ry * 0.45} C ${cx - rx * 0.4} ${cy - ry * 1.25}, ${cx + rx * 1.15} ${cy - ry * 1.1}, ${cx + rx} ${cy + ry * 0.1} C ${cx + rx * 0.85} ${cy + ry * 1.2}, ${cx - rx * 1.2} ${cy + ry * 1.2}, ${cx - rx} ${cy} C ${cx - rx * 0.95} ${cy - ry * 0.8}, ${cx - rx * 0.2} ${cy - ry * 1.1}, ${cx + rx * 0.35} ${cy - ry * 0.95}`;

/** ป้ายหัวข้อชั้นบน (ใช้กับฉากโชว์ฟีเจอร์) */
export const SectionHead: React.FC<{title: string; sub: string; kicker: string; icon: string; color?: string}> = ({title, sub, kicker, icon, color = C.blush}) => {
  const f = useCurrentFrame();
  const a = pop(f, 6, 11, 170), b = pop(f, 16), c = pop(f, 26);
  return (
    <>
      <div style={{position: 'absolute', left: 60, top: 150, font: `italic 600 40px ${F.serif}`, color: C.brown, opacity: c, translate: `${(1 - c) * -80}px 0`}}>{kicker}</div>
      <Pic src={`img/${icon}.webp`} w={170} x={145} y={220} rot={(1 - a) * -120 + float(f, 2, 6, 20)} sx={a} sy={a} origin="50% 50%" />
      <div style={{position: 'absolute', left: 245, top: 195, font: `600 104px/1.4 ${F.bold}`, color: C.ink, whiteSpace: 'nowrap', translate: `0 ${(1 - a) * -90}px`, opacity: Math.min(1, a * 3), rotate: '-2deg'}}><Outlined text={title} stroke={16} /></div>
      <div style={{position: 'absolute', left: 255, top: 338, font: `700 46px/1.5 ${F.cute}`, color: C.ink, background: color, padding: '0 26px', borderRadius: 18, border: `4px solid ${C.brown}`, rotate: '1.2deg', scale: `${b} 1`, transformOrigin: '0 50%', whiteSpace: 'nowrap'}}>{sub}</div>
    </>
  );
};

/** หน้าจอจริงของแอป ลอยเป็นการ์ด + กล้องซูมเข้าจุดสำคัญ */
export type Key = {t: number; x: number; y: number; z: number};
export const cam = (f: number, keys: Key[]) => {
  let k = keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f >= s(b.t)) { k = b; continue; }
    if (f >= s(a.t)) return {x: tw(f, s(a.t), s(b.t), a.x, b.x, (n) => n * n * (3 - 2 * n)), y: tw(f, s(a.t), s(b.t), a.y, b.y, (n) => n * n * (3 - 2 * n)), z: tw(f, s(a.t), s(b.t), a.z, b.z, (n) => n * n * (3 - 2 * n))};
    break;
  }
  return k;
};
export const SW = 1170, SH = 2532; // ขนาดภาพหน้าจอที่แคป
export const CARD = {left: 110, top: 455, w: 860, h: 800}; // เว้นแถวใต้การ์ดไว้วางป้ายขั้นตอน
/** แปลงพิกัดในภาพหน้าจอ → พิกัดบนวิดีโอ ตามกล้องปัจจุบัน */
export const toStage = (c: {x: number; y: number; z: number}, x: number, y: number) => {
  const k = (CARD.w / SW) * c.z;
  const ox = Math.min(0, Math.max(CARD.w - SW * k, CARD.w / 2 - c.x * k));
  const oy = Math.min(0, Math.max(CARD.h - SH * k, CARD.h / 2 - c.y * k));
  return {x: CARD.left + ox + x * k, y: CARD.top + oy + y * k, k, ox, oy};
};
export const Screen: React.FC<{src: string; view: {x: number; y: number; z: number}; children?: React.ReactNode; over?: {src: string; opacity: number}}> = ({src, view, over, children}) => {
  const {k, ox, oy} = toStage(view, 0, 0);
  const img = {position: 'absolute', left: ox, top: oy, width: SW * k, height: SH * k} as const;
  return (
    <div style={{position: 'absolute', left: CARD.left - 16, top: CARD.top - 16, width: CARD.w, height: CARD.h, border: `10px solid ${C.white}`, outline: `6px solid ${C.brown}`, borderRadius: 54, overflow: 'hidden', background: C.cream, boxShadow: '0 40px 70px rgba(94,58,40,.35)', boxSizing: 'content-box', margin: 6}}>
      <Img src={staticFile(src)} style={img} />
      {over && over.opacity > 0 && <Img src={staticFile(over.src)} style={{...img, opacity: over.opacity}} />}
      {children}
    </div>
  );
};

/** หรี่การ์ดทั้งใบ เว้นกรอบที่อยากให้ดู (r = x,y,w,h ในพิกัดภาพหน้าจอ ตามกล้อง) */
export const Spot: React.FC<{view: {x: number; y: number; z: number}; r: [number, number, number, number]; from: number; to?: number}> = ({view, r, from, to}) => {
  const f = useCurrentFrame();
  const o = tw(f, from, from + 14, 0, 1) * (to === undefined ? 1 : tw(f, to - 10, to, 1, 0));
  if (!o) return null;
  const a = toStage(view, r[0], r[1]);
  const w = r[2] * a.k, h = r[3] * a.k;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <defs><mask id={`spot-${r[0]}-${r[1]}`}><rect width={1080} height={1920} fill="white" /><rect x={a.x} y={a.y} width={w} height={h} rx={28} fill="black" /></mask></defs>
      <rect x={CARD.left} y={CARD.top} width={CARD.w} height={CARD.h} rx={44} fill="rgba(62,38,28,.46)" mask={`url(#spot-${r[0]}-${r[1]})`} />
      <rect x={a.x} y={a.y} width={w} height={h} rx={28} fill="none" stroke={C.accent} strokeWidth={8} />
    </svg>
  );
};

/** ปลายนิ้วแตะ */
export const Tap: React.FC<{x: number; y: number; at: number; until?: number}> = ({x, y, at, until}) => {
  const f = useCurrentFrame();
  if (f < at - 24 || f > at + 34 || (until !== undefined && f >= until)) return null; // until = หน้าจอเปลี่ยนแล้ว
  const k = tw(f, at - 24, at - 2, 0, 1);
  const press = f >= at - 2 && f < at + 7 ? 0.82 : 1;
  const ring = tw(f, at, at + 24, 0, 1);
  return (
    <>
      {f >= at && <div style={{position: 'absolute', left: x - 90, top: y - 90, width: 180, height: 180, borderRadius: 999, border: `10px solid ${C.accent}`, scale: String(ring * 1.4), opacity: 1 - ring}} />}
      <svg width={150} height={150} viewBox="-100 -90 200 250" style={{position: 'absolute', left: x - 40 + (1 - k) * 220, top: y - 20 + (1 - k) * 220, scale: String(press), rotate: '-24deg', opacity: tw(f, at + 22, at + 34, 1, 0)}}>
        <PawShape />
      </svg>
    </>
  );
};

export const DemoTag: React.FC<{text: string; top?: number}> = ({text, top = 1244}) => (
  <div style={{position: 'absolute', left: 540, top,translate: '-50% 0', font: `600 26px/1.6 ${F.text}`, color: C.ink, background: C.white, padding: '2px 22px', borderRadius: 99, border: `3px solid ${C.brown}`, whiteSpace: 'nowrap'}}>{text}</div>
);
