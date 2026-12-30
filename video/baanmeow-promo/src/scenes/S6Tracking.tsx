import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {float, pop, s, tw} from '../components/anim';
import {CARD, Captions, DemoTag, Doodle, Paper, Pic, Screen, SectionHead, Sparkle, Spot, Sticker, cam, circlePath, toStage, type Key} from '../components/ui';
import {LABELS, sceneOf} from '../content';
import counts from '../counts.json';
import {Room} from './S3Reveal';

// x = กึ่งกลางเสมอ และซูมไม่เกิน 1.135 → การ์ดตัวเลขไม่ถูกตัดขอบ · ซูมผลรวมก่อน ค้าง แล้วเลื่อนไปคลิปเด่น
const KEYS: Key[] = [{t: 0, x: 585, y: 800, z: 1}, {t: 0.85, x: 585, y: 800, z: 1}, {t: 1.4, x: 585, y: 925, z: 1.135}, {t: 3.4, x: 585, y: 928, z: 1.135}, {t: 4.0, x: 585, y: 1600, z: 1.12}, {t: 6, x: 585, y: 1606, z: 1.13}];

/** ตัวเลขไล่ขึ้น: ภาพช่องตัวเลขที่แคปจากเดโมจริง เฟรมสุดท้ายตรงกับหน้าจอทุกพิกเซล */
const Count: React.FC<{name: keyof typeof counts.rects; from: number; to: number; view: {x: number; y: number; z: number}}> = ({name, from, to, view}) => {
  const f = useCurrentFrame();
  const i = Math.round(tw(f, s(from), s(to), 0, counts.steps, (n) => n));
  const [x, y, w, h] = counts.rects[name];
  const a = toStage(view, x, y);
  return <Img src={staticFile(`counts/${name}_${String(i).padStart(2, '0')}.png`)} style={{position: 'absolute', left: a.x - CARD.left, top: a.y - CARD.top, width: w * a.k, height: h * a.k}} />;
};

export const S6Tracking: React.FC = () => {
  const f = useCurrentFrame();
  const sc = sceneOf('tracking');
  const view = cam(f, KEYS);
  const enter = pop(f, 0, 15, 120);
  const views = toStage(view, 218, 767), growth = toStage(view, 722, 1014), u0 = toStage(view, 182, 1506), u1 = toStage(view, 284, 1503);
  return (
    <AbsoluteFill>
      <Paper color="#F9DDE4" grid="rgba(255,255,255,.65)" />
      <Room w={1500} x={540} y={300} frame={f} style={{filter: 'blur(16px)', opacity: 0.6}} />
      <AbsoluteFill style={{perspective: 1800}}>
        <AbsoluteFill style={{transform: `rotateY(${(1 - enter) * -55 + float(f, 1, 0.8, 40) * tw(f, s(3.6), s(4), 1, 0)}deg) translateX(${(1 - enter) * 900}px)`}}>
          <Screen src="screens/report.png" view={view}>
            <Count name="views" from={1.2} to={2.15} view={view} />
            <Count name="growth" from={1.2} to={2.15} view={view} />
            <Count name="top" from={4.05} to={4.65} view={view} />
          </Screen>
        </AbsoluteFill>
      </AbsoluteFill>
      <Doodle d={circlePath(views.x, views.y, 138 * views.k, 50 * views.k)} at={s(2.2)} out={s(3.4)} width={10} />
      <Doodle d={circlePath(growth.x, growth.y, 122 * growth.k, 50 * growth.k)} at={s(2.35)} out={s(3.4)} width={10} />
      <Spot view={view} r={[76, 1310, 1018, 242]} from={s(4.0)} />
      {/* ขีดเส้นใต้ยอดวิว (ช่องแคบ วงกลมจะทับตัวเลข) */}
      <Doodle d={`M ${u0.x} ${u0.y} Q ${(u0.x + u1.x) / 2} ${u0.y + 12} ${u1.x} ${u1.y}`} at={s(4.7)} width={8} />
      {f >= s(2.3) && f < s(3.4) && [[600, 945], [1090, 945], [1090, 1165], [600, 1165]].map(([px, py], i) => {
        const a = toStage(view, px, py);
        return <Sparkle key={i} x={a.x} y={a.y} size={56} at={s(2.3) + i * 3} seed={i} />;
      })}
      <Sticker x={540} y={1310} at={s(1.3)} out={s(2.2)} size={52} rot={-4} bg={C.butter}>{LABELS.trackSteps[0]}</Sticker>
      <Sticker x={540} y={1310} at={s(2.3)} out={s(3.45)} size={50} rot={3} bg={C.mint}>{LABELS.trackSteps[1]}</Sticker>
      <Sticker x={540} y={1310} at={s(4.1)} size={52} rot={-4} bg={C.blush}>{LABELS.trackSteps[2]}</Sticker>
      <Pic src={f % 48 < 24 ? 'img/staff_penguin_moods_happy_a.webp' : 'img/staff_penguin_moods_happy_b.webp'} w={170} x={945} y={215 + (1 - pop(f, s(0.8), 10, 150)) * -600} rot={float(f, 9, 4, 14) - 3} />
      <SectionHead title={sc.head[0]} sub={sc.head[1]} kicker={sc.kicker} icon="ic_shop" color={C.mint} />
      <Captions caps={sc.caps} />
      <DemoTag text={LABELS.demo} />
    </AbsoluteFill>
  );
};
