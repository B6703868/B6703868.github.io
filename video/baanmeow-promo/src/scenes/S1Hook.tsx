import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {float, pop, rnd, s, squash, tw, EASE} from '../components/anim';
import {Captions, Doodle, Kinetic, Paper, Parcel, Pic, Sticker} from '../components/ui';
import {SCENES} from '../content';

// กล่องหลัก ๆ ตกตามจังหวะ แล้วทวีคูณจนล้นจอ
const big: [number, number, number, number, number, string][] = [
  // hit(วินาที), x, yพื้น, กว้าง, เอียง, สีเทป
  [0, 300, 1500, 470, -6, C.blush], [0.1, 780, 1560, 500, 7, C.mint], [0.3, 540, 1300, 430, -3, C.butter],
  [0.7, 190, 1180, 360, 12, C.mint], [0.85, 900, 1200, 370, -11, C.blush],
];
const swarm = Array.from({length: 34}, (_, i) => ({
  hit: 0.9 + i * 0.026, x: 60 + rnd(i) * 960, y: 1960 - Math.floor(i / 6) * 190 - rnd(i + 3) * 90, w: 230 + rnd(i + 7) * 150, r: rnd(i + 11) * 40 - 20,
  tape: [C.blush, C.mint, C.butter, C.rose][i % 4],
}));

const Box: React.FC<{hit: number; x: number; y: number; w: number; r: number; tape: string}> = ({hit, x, y, w, r, tape}) => {
  const f = useCurrentFrame();
  const h = s(hit);
  const fall = h - 16;
  if (f < fall) return null;
  const dy = tw(f, fall, h, -(y + 300), 0, EASE.in);
  const [sx, sy] = squash(f, h);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.86 + dy, rotate: `${r + (f < h ? (h - f) * 1.4 : 0)}deg`, scale: `${sx} ${sy}`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 16px 10px rgba(94,58,40,.22))'}}>
      <Parcel w={w} tape={tape} />
    </div>
  );
};

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const sc = SCENES[0];
  const zoom = tw(f, s(1.45), s(1.62), 1, 1.06) * tw(f, s(2.7), s(3), 1, 1.12, EASE.in);
  const shake = [0.1, 0.27, 0.5, 0.7, 0.85].reduce((a, h) => (f >= s(h) && f < s(h) + 10 ? a + Math.sin(f * 2.3) * (s(h) + 10 - f) * 1.3 : a), 0);
  const girl = pop(f, s(1.15), 9, 140);
  return (
    <AbsoluteFill>
      <Paper />
      <AbsoluteFill style={{scale: String(zoom), translate: `0 ${shake}px`}}>
        {big.map(([hit, x, y, w, r, tape], i) => <Box key={i} hit={hit} x={x} y={y} w={w} r={r} tape={tape} />)}
        {swarm.map((b, i) => <Box key={i} hit={b.hit} x={b.x} y={b.y} w={b.w} r={b.r} tape={b.tape} />)}
        {/* หมูโผล่ออกมาจากกองกล่อง */}
        <Pic src={f > s(2.0) ? 'img/girl_unbox_wow.webp' : 'img/girl_unbox_look.webp'} w={640} x={540} y={760 + (1 - girl) * 700} rot={float(f, 1, 2, 9)} sx={1} sy={1} style={{opacity: girl ? 1 : 0, filter: 'drop-shadow(0 0 0 white) drop-shadow(8px 0 0 white) drop-shadow(-8px 0 0 white) drop-shadow(0 -8px 0 white) drop-shadow(0 14px 18px rgba(94,58,40,.3))'}} />
        <div style={{position: 'absolute', left: 60, top: 1400, rotate: '-8deg', opacity: girl ? 1 : 0, translate: `0 ${(1 - girl) * 500}px`}}><Parcel w={520} tape={C.blush} /></div>
        <div style={{position: 'absolute', left: 560, top: 1440, rotate: '6deg', opacity: girl ? 1 : 0, translate: `0 ${(1 - girl) * 500}px`}}><Parcel w={490} tape={C.mint} /></div>
      </AbsoluteFill>
      {/* Hook: ตัวใหญ่ตั้งแต่เฟรมแรก */}
      <Sticker x={540} y={185} rot={-5} size={56} at={-60} out={s(1.42)} bg={C.butter}>นายหน้า TikTok</Sticker>
      {f < s(1.45) && <Kinetic words={['หรือ...']} y={300} size={130} at={s(0.55)} from="spin" />}
      {f >= s(1.42) && <Sticker x={540} y={170} rot={4} size={46} at={s(1.42)} bg={C.mint}>{sc.kicker}</Sticker>}
      {f >= s(1.5) && (
        <>
          <Kinetic words={['พนักงาน']} y={250} size={196} at={s(1.5)} from="pop" colors={[C.ink]} stroke={26} />
          <Kinetic words={['โกดัง?']} y={480} size={260} at={s(1.68)} from="pop" colors={[C.accent]} stroke={30} />
          <Doodle d="M 190 790 C 400 750, 700 830, 900 765" at={s(1.95)} color={C.brown} width={14} />
        </>
      )}
      {f >= s(2.05) && <Sticker x={880} y={860} rot={14} size={52} at={s(2.05)} bg={C.blush}>เหมียว!?</Sticker>}
      <Captions caps={sc.caps} y={1390} />
    </AbsoluteFill>
  );
};
