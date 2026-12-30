import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {float, pop, rnd, s, squash, tw, EASE} from '../components/anim';
import {Captions, Doodle, Kinetic, Paper, Parcel, Sparkle, Sticker} from '../components/ui';
import {sceneOf} from '../content';

type B = {hit: number; x: number; y: number; w: number; r: number; tape: string; above?: number; front: boolean};
const TAPES = [C.blush, C.mint, C.butter, C.rose];

// กล่องใหญ่สองข้าง: ชิ้นบนวางทับชิ้นล่างพอดี
const big: B[] = [
  {hit: 0.05, x: 165, y: 1640, w: 400, r: -5, tape: C.blush, above: 0.5, front: false},
  {hit: 0.22, x: 920, y: 1660, w: 420, r: 6, tape: C.mint, above: 0.68, front: false},
  {hit: 0.5, x: 165, y: 1318, w: 300, r: 4, tape: C.butter, front: false},
  {hit: 0.68, x: 925, y: 1322, w: 300, r: -5, tape: C.blush, front: false},
];
// กองกล่องที่ทวีคูณ: เรียงเป็นคอลัมน์ ชิ้นบนตกลงบนชิ้นล่าง (ไม่มีกล่องลอย)
const COLS = [80, 262, 448, 634, 816, 1000];
const HEIGHT = [5, 4, 4, 4, 4, 5];
const hitAt = (c: number, r: number) => 1.0 + r * 0.14 + ((c * 3) % 6) * 0.018;
const pile: B[] = COLS.flatMap((x, c) => Array.from({length: HEIGHT[c]}, (_, r) => ({
  hit: hitAt(c, r), x: x + (rnd(c * 7 + r) - 0.5) * 24, y: 1975 - r * 172, w: 228 + rnd(c * 3 + r * 5) * 30, r: (rnd(c + r * 11) - 0.5) * 9,
  tape: TAPES[(c + r) % 4], above: r + 1 < HEIGHT[c] ? hitAt(c, r + 1) : undefined, front: 1975 - r * 172 >= 1450,
})));

const Box: React.FC<B> = ({hit, x, y, w, r, tape, above}) => {
  const f = useCurrentFrame();
  const h = s(hit);
  const fall = h - 16;
  if (f < fall) return null;
  const t = f - h;
  const bounce = t > 0 && t < 30 ? -Math.abs(Math.sin((t / 30) * Math.PI * 2)) * 34 * (1 - t / 30) : 0;
  const dy = tw(f, fall, h, -(y + 300), 0, EASE.in) + bounce;
  let [sx, sy] = squash(f, h);
  if (above !== undefined && f >= s(above)) { const [ax, ay] = squash(f, s(above), 0.09); sx *= ax; sy *= ay; }
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.86 + dy, rotate: `${r + (f < h ? (h - f) * 1.4 : 0)}deg`, scale: `${sx} ${sy}`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 12px 8px rgba(94,58,40,.22))'}}>
      <Parcel w={w} tape={tape} />
    </div>
  );
};

/** กล่องใบเล็กหล่นใส่หัว → หมูสะดุ้ง → กล่องกระเด้งออกไปด้านข้าง */
const Bonk: React.FC = () => {
  const f = useCurrentFrame();
  const h = s(0.86), end = s(1.42);
  if (f < h - 18) return null;
  const k = tw(f, h, end, 0, 1, (n) => n);
  const x = f < h ? 540 : 540 + 330 * k;
  const bottom = f < h ? tw(f, h - 18, h, -40, 742, EASE.in) : 742 - 260 * Math.sin(Math.PI * Math.min(1, k * 1.1)) + 520 * k * k;
  const [sx, sy] = squash(f, end, 0.2);
  return (
    <div style={{position: 'absolute', left: x - 85, top: bottom - 146, rotate: `${f < h ? (f - h) * 2 : k * 340}deg`, scale: f > end ? `${sx} ${sy}` : '1'}}>
      <Parcel w={170} tape={C.mint} />
    </div>
  );
};

const GIRL_W = 410, FEET = 1355;
const Girl: React.FC = () => {
  const f = useCurrentFrame();
  const hits = [0.06, 0.24, 0.52, 0.86, 1.2, 1.5];
  const last = hits.map(s).filter((h) => f >= h).pop();
  const since = last === undefined ? 999 : f - last;
  const hard = last === s(0.86);
  const duck = since < 20 ? (hard ? 0.13 : 0.07) * Math.sin((since / 20) * Math.PI) : 0;
  const lean = since < 26 ? Math.sin((since / 26) * Math.PI) * (last! % 2 ? 4 : -4) * (hard ? 1.6 : 1) : 0;
  const slump = tw(f, s(1.5), s(1.9), 0, 0.035);
  // สีหน้า: มองกล่อง → หลับตาปี๋ตอนโดน → หนักใจเมื่อกองสูง → ตกใจตอน "เหมียว!?"
  const face = since < (hard ? 26 : 12) ? 'blink' : f >= s(2.05) && f < s(2.45) ? 'talk_a' : f >= s(0.86) ? 'sad' : f < s(0.3) ? 'talk_a' : 'sad';
  const H = GIRL_W * (594 / 372);
  return (
    <div style={{position: 'absolute', left: 540 - GIRL_W / 2, top: FEET - H, width: GIRL_W, height: H, scale: `${1 + duck * 0.5} ${1 - duck - slump}`, rotate: `${lean}deg`, transformOrigin: '50% 97%'}}>
      <Img src={staticFile(`v2/img/girl_face_${face}.webp`)} style={{width: '100%', height: '100%', filter: 'drop-shadow(7px 0 0 white) drop-shadow(-7px 0 0 white) drop-shadow(0 -7px 0 white) drop-shadow(0 12px 14px rgba(94,58,40,.3))'}} />
    </div>
  );
};

const Sweat: React.FC = () => {
  const f = useCurrentFrame();
  const p = pop(f, s(1.55), 10, 170);
  if (!p) return null;
  return (
    <svg width={70} height={100} viewBox="0 0 70 100" style={{position: 'absolute', left: 312, top: 760 + ((f * 0.5) % 22), scale: String(p), rotate: '-14deg'}}>
      <path d="M35 6C48 34 64 52 64 68a29 29 0 0 1-58 0C6 52 22 34 35 6Z" fill="#BFE3F2" stroke={C.brown} strokeWidth={6} />
    </svg>
  );
};

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const sc = sceneOf('hook');
  const zoom = tw(f, s(1.45), s(1.62), 1, 1.04) * tw(f, s(2.45), s(2.7), 1, 1.12, EASE.in);
  const shake = [0.05, 0.22, 0.5, 0.68, 0.86].reduce((a, h) => (f >= s(h) && f < s(h) + 10 ? a + Math.sin(f * 2.3) * (s(h) + 10 - f) * 1.0 : a), 0);
  return (
    <AbsoluteFill>
      <Paper />
      <AbsoluteFill style={{scale: String(zoom), translate: `0 ${shake}px`}}>
        <div style={{position: 'absolute', left: 340, top: FEET - 24, width: 400, height: 46, borderRadius: '50%', background: 'rgba(94,58,40,.2)', filter: 'blur(10px)'}} />
        {big.map((b, i) => <Box key={i} {...b} />)}
        {pile.filter((b) => !b.front).map((b, i) => <Box key={i} {...b} />)}
        <Girl />
        {pile.filter((b) => b.front).map((b, i) => <Box key={i} {...b} />)}
        <Bonk />
        <Sweat />
        {[[455, 735], [640, 720], [690, 805]].map(([x, y], i) => f < s(1.25) && <Sparkle key={i} x={x} y={y} size={66} at={s(0.86) + i * 2} seed={i} />)}
      </AbsoluteFill>
      {/* Hook: ตัวใหญ่ตั้งแต่เฟรมแรก */}
      <Sticker x={540} y={185} rot={-5} size={56} at={-60} out={s(1.42)} bg={C.butter}>นายหน้า TikTok</Sticker>
      {f < s(1.45) && <Kinetic words={['หรือ...']} y={300} size={130} at={s(0.55)} from="spin" />}
      {f >= s(1.42) && <Sticker x={540} y={118} rot={4} size={44} at={s(1.42)} bg={C.mint}>{sc.kicker}</Sticker>}
      {f >= s(1.5) && (
        <>
          <Kinetic words={['พนักงาน']} y={200} size={170} at={s(1.5)} from="pop" colors={[C.ink]} stroke={26} />
          <Kinetic words={['โกดัง?']} y={385} size={215} at={s(1.68)} from="pop" colors={[C.accent]} stroke={30} />
          <Doodle d="M 215 668 C 420 640, 700 700, 865 650" at={s(1.95)} color={C.brown} width={14} />
        </>
      )}
      {f >= s(2.05) && <Sticker x={860} y={790} rot={12} size={52} at={s(2.05)} bg={C.blush}>เหมียว!?</Sticker>}
      <Captions caps={sc.caps} y={1440} />
    </AbsoluteFill>
  );
};
