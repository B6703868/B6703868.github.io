import React from 'react';
import {AbsoluteFill, Freeze, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, rnd, s, squash, tw, EASE} from '../components/anim';
import {Captions, Kinetic, Paper, PawShape, Sparkle, Sticker} from '../components/ui';
import {SCENES} from '../content';
import {S2Problem} from './S2Problem';

/** ห้องจริง (ฟุตเทจจากเดโม พื้นหลังโปร่ง) */
export const Room: React.FC<{w: number; x: number; y: number; frame: number; style?: React.CSSProperties}> = ({w, x, y, frame, style}) => (
  <Img src={staticFile(`footage/room_${String(Math.floor(frame / 4) % 60).padStart(2, '0')}.webp`)} style={{position: 'absolute', left: x - w / 2, top: y, width: w, ...style}} />
);

export const S3Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const sc = SCENES[2];
  const swipe = tw(f, s(0.45), s(0.95), 0, 1, EASE.inOut);
  const pawX = -500 + swipe * 2200;
  // ชิ้นส่วนบ้าน (layer จริงของเดโม) หล่นมาประกอบกัน
  const layers = [0.8, 1.0, 1.2, 1.4];
  const done = pop(f, s(1.7), 8, 150);
  const [sx, sy] = squash(f, s(1.7), 0.1);
  const logo = pop(f, s(1.85), 9, 160);
  return (
    <AbsoluteFill>
      <Paper color="#FDF1F2" />
      <AbsoluteFill style={{rotate: `${f * 0.12}deg`, scale: '2.4', opacity: tw(f, s(1.7), s(2.1), 0, 0.55),
        background: `repeating-conic-gradient(from 0deg at 50% 50%, ${C.blush} 0 8deg, transparent 8deg 18deg)`}} />
      {f < s(1.75) && layers.map((t, i) => {
        const p = pop(f, s(t), 11, 160);
        const dir = [[0, 900], [-1100, 0], [1100, 0], [0, -1100]][i];
        return p ? <Img key={i} src={staticFile(`img/layer${i}.webp`)} style={{position: 'absolute', left: -20, top: 330, width: 1120, translate: `${dir[0] * (1 - p)}px ${dir[1] * (1 - p)}px`, rotate: `${(1 - p) * (i % 2 ? 14 : -14)}deg`, opacity: tw(f, s(1.66), s(1.75), 1, 0)}} /> : null;
      })}
      {f >= s(1.68) && <Room w={1150} x={540} y={400} frame={f} style={{scale: `${(0.85 + 0.15 * done) * sx} ${(0.85 + 0.15 * done) * sy}`, filter: 'drop-shadow(0 34px 30px rgba(94,58,40,.28))'}} />}
      {/* โลโก้ */}
      {logo > 0 && (
        <>
          <Kinetic words={['บ้าน', 'เหมียว']} y={175} size={180} at={s(1.85)} stagger={8} colors={[C.ink, C.accent]} font={F.cute} weight={700} stroke={28} gap={0.04} />
          <Sticker x={540} y={440} at={s(2.15)} size={48} rot={-3} font={F.serif} bg={C.butter}>{sc.kicker}</Sticker>
        </>
      )}
      {Array.from({length: 14}, (_, i) => (
        <Sparkle key={i} x={70 + rnd(i) * 940} y={180 + rnd(i + 40) * 1150} size={50 + rnd(i + 5) * 70} at={s(1.72 + rnd(i + 2) * 0.6)} seed={i} color={i % 3 ? '#F4C95D' : C.accent} />
      ))}
      {/* หยุดภาพ แล้วอุ้งเท้าปัดทุกอย่างออก */}
      {f < s(0.95) && (
        <AbsoluteFill style={{clipPath: `inset(0 0 0 ${Math.max(0, pawX + 60)}px)`, filter: `saturate(${tw(f, 0, 6, 1, 0.25)}) brightness(${tw(f, 0, 6, 1, 0.93)})`}}>
          <Freeze frame={s(4) - 1}><S2Problem /></Freeze>
        </AbsoluteFill>
      )}
      {f < s(0.45) && <Sticker x={540} y={820} at={3} size={70} rot={-6} bg={C.white}>เดี๋ยวก่อน!</Sticker>}
      {f >= s(0.45) && f < s(1.1) && (
        <svg width={900} height={1400} viewBox="-150 -150 300 470" style={{position: 'absolute', left: pawX - 450, top: 260, rotate: `${70 + swipe * 40}deg`, filter: 'drop-shadow(0 30px 30px rgba(94,58,40,.3))'}}>
          <rect x={-62} y={110} width={124} height={300} rx={60} fill="#F3E6D3" stroke={C.brown} strokeWidth={9} />
          <PawShape fill="#FBF1E2" pad={C.blush} />
        </svg>
      )}
      <Captions caps={sc.caps} />
    </AbsoluteFill>
  );
};
