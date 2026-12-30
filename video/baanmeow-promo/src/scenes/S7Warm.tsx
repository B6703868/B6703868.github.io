import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, rnd, s, tw, EASE} from '../components/anim';
import {Captions, Heart, Kinetic, Paper, PawStamp, Sparkle, Sticker} from '../components/ui';
import {sceneOf} from '../content';
import {Room} from './S3Reveal';
import {PetScene} from '../components/PetScene';

export const S7Warm: React.FC = () => {
  const f = useCurrentFrame();
  const sc = sceneOf('warm');
  // ถอยกล้องจากมุมใกล้ ออกมาเห็นบ้านทั้งหลัง
  const z = tw(f, 0, s(2.6), 1.9, 1, EASE.inOut);
  const walkFrom = s(0.45), arrive = s(1.7);
  const fg = pop(f, 8, 14, 90);
  return (
    <AbsoluteFill>
      <Paper color="#FCEBD9" grid="rgba(154,100,64,.08)" />
      <AbsoluteFill style={{background: 'radial-gradient(900px 700px at 50% 42%, rgba(255,226,170,.75), transparent 70%)'}} />
      <AbsoluteFill style={{scale: String(z), transformOrigin: '42% 52%'}}>
        <Room w={1140} x={540} y={330} frame={f} style={{filter: 'drop-shadow(0 34px 30px rgba(94,58,40,.28))'}} />
      </AbsoluteFill>
      {/* ฉากหน้า: ไมโลเดินเข้ามานั่งใต้ฝ่ามือ แล้วหมูลูบหัว */}
      <div style={{position: 'absolute', left: -160, top: 1215, width: 1400, height: 900, borderRadius: '50%', background: C.mint, border: `14px dashed ${C.white}`, outline: `16px solid ${C.mint}`, translate: `0 ${(1 - fg) * 700}px`}} />
      {[[960, 1500], [830, 1530], [700, 1505]].map(([x, y], i) => <PawStamp key={i} x={x} y={y - 80} rot={-90} size={52} at={walkFrom + s(0.12 + i * 0.3)} opacity={0.4} color={C.brown} />)}
      <AbsoluteFill style={{translate: `0 ${(1 - fg) * 900}px`}}>
        <PetScene x={204} y={486} k={2.4} walkFrom={walkFrom} arrive={arrive} />
      </AbsoluteFill>
      {[0, 1, 2, 3, 4].map((i) => <Sparkle key={i} x={i % 2 ? 990 - rnd(i) * 60 : 80 + rnd(i) * 90} y={620 + i * 120} size={55} at={s(3.0 + i * 0.12)} seed={i} />)}
      <Sticker x={925} y={930} at={arrive} out={s(2.55)} size={50} rot={9}>เมี้ยว~</Sticker>
      <Kinetic words={['มีแมว']} y={150} size={170} at={s(0.5)} from="pop" colors={[C.accent]} font={F.cute} weight={700} stroke={26} />
      <Kinetic words={['อยู่เป็นเพื่อน']} y={360} size={108} at={s(0.85)} from="pop" colors={[C.ink]} font={F.cute} weight={700} />
      <Sticker x={195} y={540} at={s(1.3)} size={34} rot={-7} font={F.serif} bg={C.butter}>{sc.kicker}</Sticker>
      <div style={{position: 'absolute', left: 925, top: 170, translate: `0 ${float(f, 2, 14, 18)}px`, scale: String(pop(f, s(1.0)))}}><Heart size={110} /></div>
      <Captions caps={sc.caps} y={1430} />
    </AbsoluteFill>
  );
};
