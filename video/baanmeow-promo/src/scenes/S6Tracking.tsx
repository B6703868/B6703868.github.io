import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {float, pop, rnd, s} from '../components/anim';
import {Captions, DemoTag, Paper, Pic, Screen, SectionHead, Sparkle, Spot, Sticker, cam, toStage, type Key} from '../components/ui';
import {LABELS, SCENES} from '../content';
import {Room} from './S3Reveal';

// x = กึ่งกลางเสมอ และซูมไม่เกิน 1.1 → ตัวเลข/ข้อความไม่ถูกตัดขอบ · จุดเด่นใช้สปอตไลต์แทนการซูมเข้าชิด
const KEYS: Key[] = [{t: 0, x: 585, y: 800, z: 1}, {t: 0.8, x: 585, y: 800, z: 1}, {t: 1.4, x: 585, y: 800, z: 1.1}, {t: 3.6, x: 585, y: 800, z: 1.1}, {t: 4.3, x: 585, y: 1708, z: 1.1}, {t: 6, x: 585, y: 1712, z: 1.1}];

export const S6Tracking: React.FC = () => {
  const f = useCurrentFrame();
  const sc = SCENES[5];
  const view = cam(f, KEYS);
  const enter = pop(f, 0, 15, 120);
  const growth = toStage(view, 843, 1053);
  return (
    <AbsoluteFill>
      <Paper color="#F9DDE4" grid="rgba(255,255,255,.65)" />
      <Room w={1500} x={540} y={300} frame={f} style={{filter: 'blur(16px)', opacity: 0.6}} />
      <AbsoluteFill style={{perspective: 1800}}>
        <AbsoluteFill style={{transform: `rotateY(${(1 - enter) * -55 + float(f, 1, 0.8, 40)}deg) translateX(${(1 - enter) * 900}px)`}}>
          <Screen src="screens/report.png" view={view} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Spot view={view} r={[76, 690, 496, 232]} from={s(1.45)} to={s(2.55)} />
      <Spot view={view} r={[596, 938, 500, 232]} from={s(2.55)} to={s(3.65)} />
      <Spot view={view} r={[76, 1310, 1018, 242]} from={s(4.35)} />
      {f >= s(2.7) && f < s(3.55) && Array.from({length: 6}, (_, i) => <Sparkle key={i} x={growth.x + Math.cos(i * 1.05) * 235} y={growth.y + Math.sin(i * 1.05) * 135} size={48 + rnd(i) * 30} at={s(2.75) + i * 3} seed={i} />)}
      <Sticker x={540} y={1310} at={s(1.6)} out={s(2.45)} size={52} rot={-4} bg={C.butter}>{LABELS.trackSteps[0]}</Sticker>
      <Sticker x={540} y={1310} at={s(2.7)} out={s(3.6)} size={50} rot={3} bg={C.mint}>{LABELS.trackSteps[1]}</Sticker>
      <Sticker x={540} y={1310} at={s(4.45)} size={52} rot={-4} bg={C.blush}>{LABELS.trackSteps[2]}</Sticker>
      <Pic src={f % 48 < 24 ? 'img/staff_penguin_moods_happy_a.webp' : 'img/staff_penguin_moods_happy_b.webp'} w={170} x={945} y={215 + (1 - pop(f, s(0.8), 10, 150)) * -600} rot={float(f, 9, 4, 14) - 3} />
      <SectionHead title={sc.head[0]} sub={sc.head[1]} kicker={sc.kicker} icon="ic_shop" color={C.mint} />
      <Captions caps={sc.caps} />
      <DemoTag text={LABELS.demo} />
    </AbsoluteFill>
  );
};
