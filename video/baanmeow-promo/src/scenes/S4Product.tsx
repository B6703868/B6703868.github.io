import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {float, pop, s, squash, tw, EASE} from '../components/anim';
import {CARD, Captions, DemoTag, Doodle, Paper, PawStamp, Parcel, Pic, Screen, SectionHead, Sticker, Tap, Tape, cam, circlePath, toStage, type Key} from '../components/ui';
import {LABELS, SCENES} from '../content';

const KEYS_A: Key[] = [{t: 0, x: 585, y: 1100, z: 1}, {t: 1.6, x: 585, y: 1100, z: 1}, {t: 2.2, x: 560, y: 900, z: 1.3}];
const KEYS_B: Key[] = [{t: 2.45, x: 560, y: 1450, z: 1.25}, {t: 3.1, x: 585, y: 1760, z: 1.16}, {t: 5, x: 585, y: 1770, z: 1.22}];

export const S4Product: React.FC = () => {
  const f = useCurrentFrame();
  const sc = SCENES[3];
  const swapped = f >= s(2.45);
  const view = cam(f, swapped ? KEYS_B : KEYS_A);
  // กล่องหมุนเข้ากล้อง → เปิดฝา → กลายเป็นหน้าตู้ของ
  const hit = s(0.55);
  const inP = tw(f, 0, hit, 0, 1, EASE.out);
  const [sx, sy] = squash(f, hit, 0.18);
  const openK = pop(f, s(1.05), 12, 140);
  const chip = toStage(view, 531, 729);
  const badge = toStage(view, 500, 1791); // ป้าย "เหลือ 4 วัน" ในมุมมองกรองแล้ว
  return (
    <AbsoluteFill>
      <Paper color={C.mint} grid="rgba(255,255,255,.6)" />
      <PawStamp x={960} y={300} rot={20} at={20} opacity={0.5} />
      <PawStamp x={90} y={1480} rot={-20} at={30} opacity={0.5} />
      {openK > 0 && (
        <AbsoluteFill style={{scale: String(0.15 + 0.85 * openK), translate: `0 ${(1 - openK) * 300 + float(f, 2, 6, 30)}px`, rotate: `${(1 - openK) * -10}deg`}}>
          <Screen src={swapped ? 'screens/product_free.png' : 'screens/product.png'} view={view} />
        </AbsoluteFill>
      )}
      {f < s(1.35) && (
        <div style={{position: 'absolute', left: 540 - 330, top: 620 + (1 - inP) * -900, rotate: `${(1 - inP) * 540}deg`, scale: `${sx * (0.4 + 0.6 * inP)} ${sy * (0.4 + 0.6 * inP)}`, opacity: tw(f, s(1.15), s(1.35), 1, 0), translate: `0 ${tw(f, s(1.05), s(1.35), 0, 500, EASE.in)}px`}}>
          <Parcel w={660} />
          {f > s(0.95) && [-1, 1].map((d) => <div key={d} style={{position: 'absolute', left: d < 0 ? 28 : 330, top: 140, width: 300, height: 90, background: C.kraft, border: `12px solid ${C.brown}`, borderRadius: 18, transformOrigin: d < 0 ? '0% 100%' : '100% 100%', rotate: `${d * tw(f, s(0.95), s(1.2), 0, 125, EASE.back)}deg`}} />)}
        </div>
      )}
      <Pic src={f < s(2.0) ? 'img/staff_rabbit_moods_happy_a.webp' : f % 40 < 20 ? 'img/staff_rabbit_moods_happy_b.webp' : 'img/staff_rabbit_moods_happy_a.webp'} w={250} x={935} y={1230 + (1 - pop(f, s(1.5), 10, 150)) * 800} rot={float(f, 4, 4, 14)} />
      <Sticker x={300} y={470} at={s(1.3)} out={s(2.3)} size={46} rot={-7} bg={C.butter} tape>{LABELS.productSteps[0]}</Sticker>
      <Doodle d={circlePath(chip.x, chip.y, 175 * chip.k, 80 * chip.k)} at={s(2.05)} out={s(2.45)} width={11} />
      <Tap x={chip.x} y={chip.y} at={s(2.4)} />
      {f >= s(2.6) && <Sticker x={340} y={480} at={s(2.65)} size={46} rot={-6} bg={C.white} tape>{LABELS.productSteps[1]}</Sticker>}
      <Doodle d={circlePath(badge.x, badge.y, 160 * badge.k, 62 * badge.k)} at={s(3.3)} width={11} color={C.accent} />
      <Doodle d={`M 905 ${badge.y - 210} C 900 ${badge.y - 70}, 800 ${badge.y - 40}, ${badge.x + 150 * badge.k} ${badge.y} m 45 -38 l -45 38 l 52 26`} at={s(3.6)} width={11} color={C.brown} />
      <Sticker x={780} y={badge.y - 300} at={s(3.75)} size={48} rot={7} bg={C.blush}>{LABELS.productSteps[2]}</Sticker>
      <Tape x={CARD.left + 40} y={CARD.top - 34} rot={-30} at={s(1.3)} color={C.butter} />
      <Tape x={CARD.left + CARD.w - 40} y={CARD.top - 34} rot={28} at={s(1.4)} color={C.blush} />
      <SectionHead title={sc.head[0]} sub={sc.head[1]} kicker={sc.kicker} icon="ic_box" color={C.butter} />
      <Captions caps={sc.caps} />
      <DemoTag text={LABELS.demo} />
    </AbsoluteFill>
  );
};
