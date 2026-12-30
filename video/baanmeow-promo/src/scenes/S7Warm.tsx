import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, rnd, s, tw, EASE} from '../components/anim';
import {Captions, Heart, Kinetic, Paper, PawStamp, Pic, Sparkle, Sticker} from '../components/ui';
import {SCENES} from '../content';
import {Room} from './S3Reveal';

export const S7Warm: React.FC = () => {
  const f = useCurrentFrame();
  const sc = SCENES[6];
  // ถอยกล้องจากมุมใกล้ ออกมาเห็นบ้านทั้งหลัง
  const z = tw(f, 0, s(2.6), 1.9, 1, EASE.inOut);
  const walk = tw(f, s(0.2), s(2.2), -200, 385, (n) => n);
  const walking = f < s(2.2);
  const cat = walking ? `img/cat_walk_se_walk_0${(Math.floor(f / 7) % 6) + 1}.webp` : `img/cat_purr_${['tilt_left', 'upright', 'tilt_right', 'upright'][Math.floor((f - s(2.2)) / 16) % 4]}.webp`;
  const girl = f < s(2.3) ? 'img/girl_pet_up.webp' : `img/girl_pet_${['left', 'stroke', 'right', 'stroke'][Math.floor(f / 15) % 4]}.webp`;
  const fg = pop(f, 8, 14, 90);
  return (
    <AbsoluteFill>
      <Paper color="#FCEBD9" grid="rgba(154,100,64,.08)" />
      <AbsoluteFill style={{background: 'radial-gradient(900px 700px at 50% 42%, rgba(255,226,170,.75), transparent 70%)'}} />
      <AbsoluteFill style={{scale: String(z), transformOrigin: '42% 52%'}}>
        <Room w={1140} x={540} y={330} frame={f} style={{filter: 'drop-shadow(0 34px 30px rgba(94,58,40,.28))'}} />
      </AbsoluteFill>
      {/* ฉากหน้า: ไมโลเดินเข้าหาหมู */}
      <div style={{position: 'absolute', left: -160, top: 1270, width: 1400, height: 900, borderRadius: '50%', background: C.mint, border: `14px dashed ${C.white}`, outline: `16px solid ${C.mint}`, translate: `0 ${(1 - fg) * 700}px`}} />
      <Pic src={girl} w={420} x={760} y={850 + (1 - fg) * 900} />
      <Pic src={cat} w={walking ? 340 : 300} x={walk + (walking ? 0 : 20)} y={(walking ? 1145 : 1070) - (walking ? Math.abs(Math.sin(f / 7)) * 14 : 0) + (1 - fg) * 900} />
      {[[120, 1470, -50], [250, 1505, -30], [390, 1465, -55]].map(([x, y, r], i) => <PawStamp key={i} x={x} y={y - 80} rot={r + 90} size={60} at={s(0.5 + i * 0.45)} opacity={0.55} color={C.brown} />)}
      {Array.from({length: 11}, (_, i) => {
        const at = s(2.3 + i * 0.2);
        if (f < at) return null;
        const t = (f - at) / 110;
        return <Heart key={i} size={50 + rnd(i) * 55} color={i % 3 ? C.accent : C.blush} style={{position: 'absolute', left: 440 + rnd(i + 2) * 320 + Math.sin(t * 7 + i) * 40, top: 1060 - t * 520, opacity: Math.max(0, 1 - t), scale: String(pop(f, at))}} />;
      })}
      {[0, 1, 2, 3, 4].map((i) => <Sparkle key={i} x={90 + rnd(i) * 900} y={470 + rnd(i + 3) * 500} size={55} at={s(3.0 + i * 0.12)} seed={i} />)}
      <Sticker x={255} y={930} at={s(1.5)} out={s(3.0)} size={54} rot={-9}>เมี้ยว~</Sticker>
      <Kinetic words={['มีแมว']} y={150} size={170} at={s(0.5)} from="pop" colors={[C.accent]} font={F.cute} weight={700} stroke={26} />
      <Kinetic words={['อยู่เป็นเพื่อน']} y={360} size={108} at={s(0.85)} from="drop" colors={[C.ink]} font={F.cute} weight={700} />
      <Sticker x={830} y={555} at={s(1.3)} size={34} rot={6} font={F.serif} bg={C.butter}>{sc.kicker}</Sticker>
      <div style={{position: 'absolute', left: 925, top: 170, translate: `0 ${float(f, 2, 14, 18)}px`, scale: String(pop(f, s(1.0)))}}><Heart size={110} /></div>
      <Captions caps={sc.caps} y={1400} />
    </AbsoluteFill>
  );
};
