import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {float, pop, rnd, s, tw} from '../components/anim';
import {Captions, DemoTag, Paper, Pic, Screen, SectionHead, Sparkle, Sticker, cam, toStage, type Key} from '../components/ui';
import {LABELS, SCENES} from '../content';
import {Room} from './S3Reveal';

const KEYS: Key[] = [{t: 0, x: 585, y: 800, z: 1}, {t: 0.9, x: 585, y: 800, z: 1}, {t: 1.5, x: 450, y: 930, z: 1.42}, {t: 2.2, x: 450, y: 930, z: 1.42}, {t: 2.7, x: 720, y: 1000, z: 1.42}, {t: 3.2, x: 720, y: 1000, z: 1.42}, {t: 3.9, x: 585, y: 1700, z: 1.08}, {t: 5, x: 585, y: 1750, z: 1.12}];

export const S6Tracking: React.FC = () => {
  const f = useCurrentFrame();
  const sc = SCENES[5];
  const view = cam(f, KEYS);
  const enter = pop(f, 0, 15, 120);
  // แถบไฮไลต์ปาดทับตัวเลข
  const Hi: React.FC<{r: [number, number, number, number]; at: number; out: number; color: string}> = ({r, at, out, color}) => {
    if (f < s(at) || f > s(out)) return null;
    const a = toStage(view, r[0], r[1]);
    return <div style={{position: 'absolute', left: a.x, top: a.y, width: r[2] * a.k * tw(f, s(at), s(at + 0.35), 0, 1), height: r[3] * a.k, background: color, mixBlendMode: 'multiply', borderRadius: 30, border: `8px solid ${C.accent}`, boxSizing: 'border-box'}} />;
  };
  const views = toStage(view, 300, 930);
  const growth = toStage(view, 850, 1170);
  return (
    <AbsoluteFill>
      <Paper color="#F9DDE4" grid="rgba(255,255,255,.65)" />
      <Room w={1500} x={540} y={300} frame={f} style={{filter: 'blur(16px)', opacity: 0.6}} />
      <AbsoluteFill style={{perspective: 1800}}>
        <AbsoluteFill style={{transform: `rotateY(${(1 - enter) * -55 + float(f, 1, 1.6, 40)}deg) translateX(${(1 - enter) * 900}px)`, translate: `0 ${float(f, 3, 8, 30)}px`}}>
          <Screen src="screens/report.png" view={view} />
          <Hi r={[78, 690, 492, 228]} at={1.45} out={2.35} color="rgba(241,183,198,.55)" />
          <Hi r={[600, 942, 492, 228]} at={2.65} out={3.35} color="rgba(225,210,166,.6)" />
          <Hi r={[78, 1314, 1014, 234]} at={4.0} out={9} color="rgba(200,230,224,.65)" />
        </AbsoluteFill>
      </AbsoluteFill>
      {f >= s(1.5) && f < s(2.4) && <Sticker x={540} y={views.y + 160} at={s(1.6)} size={52} rot={-5} bg={C.butter}>{LABELS.trackSteps[0]}</Sticker>}
      {f >= s(2.6) && f < s(3.4) && (
        <>
          <Sticker x={430} y={growth.y + 80} at={s(2.75)} size={50} rot={5} bg={C.mint}>{LABELS.trackSteps[1]}</Sticker>
          {Array.from({length: 7}, (_, i) => <Sparkle key={i} x={growth.x - 220 + rnd(i) * 420} y={growth.y - 260 + rnd(i + 8) * 300} size={60 + rnd(i) * 40} at={s(2.7) + i * 3} seed={i} />)}
        </>
      )}
      {f >= s(4.0) && (
        <>
          <Sticker x={330} y={toStage(view, 585, 1300).y - 140} at={s(4.05)} size={52} rot={-7} bg={C.blush}>{LABELS.trackSteps[2]}</Sticker>
        </>
      )}
      <Pic src={f % 48 < 24 ? 'img/staff_penguin_moods_happy_a.webp' : 'img/staff_penguin_moods_happy_b.webp'} w={240} x={925} y={1190 + (1 - pop(f, s(0.8), 10, 150)) * 800} rot={float(f, 9, 5, 14) - 5} />
      <SectionHead title={sc.head[0]} sub={sc.head[1]} kicker={sc.kicker} icon="ic_shop" color={C.mint} />
      <Captions caps={sc.caps} />
      <DemoTag text={LABELS.demo} />
    </AbsoluteFill>
  );
};
