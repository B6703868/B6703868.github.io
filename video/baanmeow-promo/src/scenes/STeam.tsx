import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {float, pop, s, tw} from '../components/anim';
import {Captions, DemoTag, Doodle, Paper, Pic, Screen, SectionHead, Sparkle, Sticker, Tap, cam, circlePath, toStage, type Key} from '../components/ui';
import {LABELS, sceneOf} from '../content';
import rec from '../rec.json';

// การ์ดน้องจิ้งจอก (AI) → กดให้ AI คิดบท → กดให้น้องหาข้อมูล
// โชว์ถึงตอน "กำลังทำ" เท่านั้น ไม่มีผลลัพธ์ AI ที่แต่งขึ้น
const PAI = 2.0, TAP_PAI = 2.65, PAI_BUSY = 2.82, KNOW = 3.7, TAP_CRS = 4.35, CRS_BUSY = 4.52;
const mid = (r: number[]) => ({x: r[0] + r[2] / 2, y: r[1] + r[3] / 2});
const TEAM = ['rabbit', 'fox', 'pig', 'bird', 'bear'];

export const STeam: React.FC = () => {
  const f = useCurrentFrame();
  const sc = sceneOf('team');
  const staff = mid(rec.tStaff), pai = mid(rec.tPai), crs = mid(rec.tCrs), know = mid(rec.tKnow);
  const src = f < s(PAI) ? 'rec/t_staff.png' : f < s(PAI_BUSY) ? 'rec/t_pai.png' : f < s(KNOW) ? 'rec/t_pai_busy.png' : f < s(CRS_BUSY) ? 'rec/t_know.png' : 'rec/t_know_busy.png';
  const keys: Record<string, Key[]> = {
    'rec/t_staff.png': [{t: 0, x: 585, y: staff.y + 300, z: 1}, {t: 0.45, x: 585, y: staff.y + 300, z: 1}, {t: 1.1, x: 585, y: staff.y + 40, z: 1.14}, {t: 2.0, x: 585, y: staff.y + 40, z: 1.16}],
    'rec/t_pai.png': [{t: PAI, x: 585, y: pai.y - 150, z: 1.06}, {t: TAP_PAI, x: 585, y: pai.y - 120, z: 1.14}],
    'rec/t_pai_busy.png': [{t: PAI_BUSY, x: 585, y: pai.y - 420, z: 1.06}, {t: 3.7, x: 585, y: pai.y - 430, z: 1.08}],
    'rec/t_know.png': [{t: KNOW, x: 585, y: know.y + 100, z: 1.06}, {t: TAP_CRS, x: 500, y: know.y + 40, z: 1.2}],
    'rec/t_know_busy.png': [{t: CRS_BUSY, x: 540, y: know.y - 60, z: 1.14}, {t: 5.5, x: 540, y: know.y - 60, z: 1.17}],
  };
  const view = cam(f, keys[src]);
  const swapAt = [0, PAI, KNOW].map(s).filter((a) => f >= a).pop() ?? 0;
  const slide = swapAt === 0 ? (1 - pop(f, 0, 15, 120)) * 700 : (1 - tw(f, swapAt, swapAt + 14, 0, 1)) * 900;
  const paiAt = toStage(view, pai.x, pai.y), crsAt = toStage(view, crs.x, crs.y), name = toStage(view, 388, rec.tStaff[1] + 70);
  return (
    <AbsoluteFill>
      <Paper color="#E9E0F5" grid="rgba(255,255,255,.7)" />
      <AbsoluteFill style={{translate: `${swapAt === 0 ? 0 : slide}px ${swapAt === 0 ? slide : 0}px`}}>
        <Screen src={src} view={view} />
      </AbsoluteFill>
      {f >= s(1.15) && f < s(PAI) && <Doodle d={circlePath(name.x, name.y, 150 * name.k, 54 * name.k)} at={s(1.15)} />}
      <Tap x={paiAt.x + 270} y={paiAt.y + 24} at={s(TAP_PAI)} until={s(PAI_BUSY)} />
      <Tap x={crsAt.x + 40} y={crsAt.y + 10} at={s(TAP_CRS)} until={s(CRS_BUSY)} />
      {f >= s(TAP_PAI) && f < s(3.3) && [[-400, -70], [405, -76], [-412, 62], [398, 70]].map(([dx, dy], i) => <Sparkle key={i} x={paiAt.x + dx} y={paiAt.y + dy} size={54} at={s(TAP_PAI) + i * 3} seed={i} />)}
      <Sticker x={540} y={1306} at={s(PAI + 0.1)} out={s(KNOW - 0.1)} size={46} rot={-4} bg={C.blush}>{LABELS.teamSteps[0]}</Sticker>
      <Sticker x={540} y={1306} at={s(KNOW + 0.1)} size={46} rot={3} bg={C.mint}>{LABELS.teamSteps[1]}</Sticker>
      {/* ทีมน้องเรียงแถวใต้ซับ (ของตกแต่ง ไม่บังข้อมูล) */}
      {TEAM.map((who, i) => (
        <Pic key={who} src={`img/staff_${who}_moods_happy_${(f + i * 9) % 46 < 23 ? 'a' : 'b'}.webp`} w={128} x={220 + i * 160} y={1535 + (1 - pop(f, s(0.35 + i * 0.15), 9, 170)) * 420} rot={float(f, i, 4, 15)} />
      ))}
      <Pic src={f % 44 < 22 ? 'img/staff_fox_moods_happy_a.webp' : 'img/staff_fox_moods_happy_b.webp'} w={170} x={945} y={205 + (1 - pop(f, s(0.6), 10, 150)) * -600} rot={float(f, 7, 4, 13) + 4} />
      <SectionHead title={sc.head[0]} sub={sc.head[1]} kicker={sc.kicker} icon="ic_clapper" color={C.blush} />
      <Captions caps={sc.caps} />
      <DemoTag text={LABELS.demoRec} />
    </AbsoluteFill>
  );
};
