import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {float, pop, s, squash, tw, EASE} from '../components/anim';
import {CARD, Captions, DemoTag, Doodle, Paper, PawStamp, Pic, Screen, SectionHead, Spot, Sticker, Tap, Tape, cam, circlePath, toStage, type Key} from '../components/ui';
import {LABELS, sceneOf} from '../content';
import rec from '../rec.json';

// กล้องต่อเนื่องเส้นเดียว (ไม่กระโดด) อุ้งเท้าจึงอยู่บนปุ่มจริงตลอด
// กดกรอง → รอให้อุ้งเท้าจางก่อน แล้วซูมเข้าการ์ดผลลัพธ์ ค้างถึงจบฉาก
// ตำแหน่งชิป/ป้ายอ่านจากภาพที่แคปจริง (src/rec.json)
const CHIP = {x: rec.pChip[0] + rec.pChip[2] / 2, y: rec.pChip[1] + rec.pChip[3] / 2};
const BADGE = {x: rec.pBadge[0] + rec.pBadge[2] / 2, y: rec.pBadge[1] + rec.pBadge[3] / 2};
const KEYS: Key[] = [{t: 0, x: 585, y: CHIP.y + 300, z: 1}, {t: 1.6, x: 585, y: CHIP.y + 300, z: 1}, {t: 2.2, x: 585, y: CHIP.y + 250, z: 1.1}, {t: 3.05, x: 585, y: CHIP.y + 250, z: 1.1}, {t: 3.65, x: 490, y: BADGE.y - 25, z: 1.42}, {t: 6, x: 490, y: BADGE.y - 22, z: 1.44}];
const TAP = 2.55;

/** กล่องที่ฝาติดกับตัวกล่อง เปิดออกจากบานพับด้านข้าง */
const OpenBox: React.FC<{w: number; open: number}> = ({w, open}) => {
  const mix = (a: number, b: number) => a + (b - a) * open;
  const left = `8,46 40,8 ${mix(108, -18)},${mix(8, -46)} ${mix(101, -34)},${mix(46, -6)}`;
  const right = `194,46 176,8 ${mix(108, 224)},${mix(8, -46)} ${mix(101, 236)},${mix(46, -6)}`;
  return (
    <svg width={w} height={w * 0.86} viewBox="0 0 200 172" style={{display: 'block', overflow: 'visible'}}>
      <path d="M8 46 L40 8 H176 L194 46Z" fill={open > 0.05 ? C.kraftDark : '#EBC59B'} stroke={C.brown} strokeWidth={4} strokeLinejoin="round" />
      <rect x={8} y={46} width={186} height={118} rx={8} fill={C.kraft} stroke={C.brown} strokeWidth={5} />
      <path d="M160 46H194V156q0 8-8 8H160Z" fill={C.kraftDark} opacity={0.55} />
      <path d="M88 46H122V92l-9-9-8 9-9-9-8 9Z" fill={C.blush} stroke={C.brown} strokeWidth={4} strokeLinejoin="round" />
      <rect x={132} y={116} width={44} height={28} rx={4} fill={C.white} stroke={C.brown} strokeWidth={3} />
      <path d="M138 125h30M138 134h20" stroke={C.brown} strokeWidth={3} strokeLinecap="round" />
      {[left, right].map((p) => <polygon key={p} points={p} fill="#EBC59B" stroke={C.brown} strokeWidth={4} strokeLinejoin="round" />)}
    </svg>
  );
};

export const S4Product: React.FC = () => {
  const f = useCurrentFrame();
  const sc = sceneOf('product');
  const view = cam(f, KEYS);
  // กล่องหมุนเข้ากล้อง → ฝาเปิด → หน้าตู้ของโตออกมาจากในกล่อง
  const hit = s(0.55);
  const inP = tw(f, 0, hit, 0, 1, EASE.out);
  const [sx, sy] = squash(f, hit, 0.18);
  const openK = pop(f, s(1.15), 13, 130);
  const chip = toStage(view, CHIP.x, CHIP.y);
  const badge = toStage(view, BADGE.x, BADGE.y); // ป้าย "เหลือ 4 วัน" หลังกรอง
  return (
    <AbsoluteFill>
      <Paper color={C.mint} grid="rgba(255,255,255,.6)" />
      <PawStamp x={965} y={1480} rot={20} at={20} opacity={0.5} />
      <PawStamp x={90} y={1480} rot={-20} at={30} opacity={0.5} />
      {openK > 0 && (
        <AbsoluteFill style={{scale: String(0.3 + 0.7 * openK), translate: `0 ${float(f, 2, 4, 30)}px`, opacity: tw(f, s(1.15), s(1.25), 0, 1), transformOrigin: '540px 800px'}}>
          <Screen src={f >= s(TAP) + 3 ? 'rec/p_free.png' : 'rec/p_all.png'} view={view} />
        </AbsoluteFill>
      )}
      {f < s(1.5) && (
        <div style={{position: 'absolute', left: 540 - 300, top: 640 + (1 - inP) * -900, rotate: `${(1 - inP) * 540}deg`, scale: `${sx * (0.4 + 0.6 * inP)} ${sy * (0.4 + 0.6 * inP)}`, opacity: tw(f, s(1.3), s(1.5), 1, 0), translate: `0 ${tw(f, s(1.15), s(1.5), 0, 560, EASE.in)}px`}}>
          <OpenBox w={600} open={tw(f, s(0.92), s(1.18), 0, 1, EASE.back)} />
        </div>
      )}
      <Pic src={f < s(3.2) ? 'img/staff_rabbit_moods_happy_a.webp' : f % 40 < 20 ? 'img/staff_rabbit_moods_happy_b.webp' : 'img/staff_rabbit_moods_happy_a.webp'} w={170} x={945} y={205 + (1 - pop(f, s(1.5), 10, 150)) * -600} rot={float(f, 4, 3, 14)} />
      <Spot view={view} r={[rec.pCard[0] + 24, rec.pCard[1] + 24, 780, BADGE.y + 62 - rec.pCard[1] - 24]} from={s(3.65)} />
      <Doodle d={circlePath(chip.x, chip.y, (rec.pChip[2] / 2 + 18) * chip.k, 82 * chip.k)} at={s(2.05)} out={s(TAP) + 16} width={11} />
      <Tap x={chip.x + 40} y={chip.y + 14} at={s(TAP)} />
      <Sticker x={540} y={1310} at={s(1.35)} out={s(1.95)} size={46} rot={-4} bg={C.butter} tape>{LABELS.productSteps[0]}</Sticker>
      <Sticker x={540} y={1310} at={s(2.05)} out={s(3.95)} size={46} rot={3} bg={C.white} tape>{LABELS.productSteps[1]}</Sticker>
      <Sticker x={540} y={1310} at={s(4.1)} size={50} rot={-4} bg={C.blush}>{LABELS.productSteps[2]}</Sticker>
      {/* วงกลมวาดมือรอบจำนวนวันคงเหลือ (วาดเสร็จตอนพูด “เหลืออีก 4 วัน”) */}
      {f >= s(3.7) && <Doodle d={circlePath(badge.x, badge.y, (rec.pBadge[2] / 2 + 22) * badge.k, 50 * badge.k)} at={s(3.7)} width={11} color={C.accent} />}
      <Tape x={CARD.left + 40} y={CARD.top - 34} rot={-30} at={s(1.4)} color={C.butter} />
      <Tape x={CARD.left + CARD.w - 40} y={CARD.top - 34} rot={28} at={s(1.5)} color={C.blush} />
      <SectionHead title={sc.head[0]} sub={sc.head[1]} kicker={sc.kicker} icon="ic_box" color={C.butter} />
      <Captions caps={sc.caps} />
      <DemoTag text={LABELS.demo} />
    </AbsoluteFill>
  );
};
