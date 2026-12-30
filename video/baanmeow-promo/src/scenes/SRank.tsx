import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {float, pop, s, tw, EASE} from '../components/anim';
import {Captions, DemoTag, Doodle, Paper, Pic, SectionHead, Sparkle, Sticker, Tap, circlePath} from '../components/ui';
import {LABELS, sceneOf} from '../content';
import rec from '../rec.json';

// แถวอันดับเป็นภาพจริงที่แคปแยกจากหน้า "คลิปทำเงิน" · ลำดับและตัวเลขมาจากหน้าเว็บทั้งหมด
const TAP = 2.9, SWAP = 3.1;
const W = 730, K = W / 1014, H = 365 * K; // ตัดปุ่ม "ทำภาค 2" ท้ายแถวออก เหลือชื่อ คอม วิว และต่อ 1K
const LEFT = 540 - W / 2, TOP = 548, STEP = H + 20;
type Key = 'bag' | 'desk' | 'phone';
const at = (mode: 'kom' | 'per', key: Key) => rec[mode].findIndex((r) => r.key === key);
/** จุดในแถว (พิกัดภาพแถว) → พิกัดวิดีโอ */
const inRow = (slot: number, x: number, y: number) => ({x: LEFT + x * K, y: TOP + slot * STEP + y * K});

const Row: React.FC<{id: Key; order: number}> = ({id, order}) => {
  const f = useCurrentFrame();
  const from = at('kom', id), to = at('per', id);
  const enter = pop(f, s(0.12 + order * 0.1), 14, 150);
  const move = pop(f, s(SWAP), 15, 90);
  const slot = from + (to - from) * move;
  // แถวที่สลับข้ามกันแยกซ้าย-ขวากันชน
  const side = Math.sin(Math.PI * Math.min(1, move)) * (to - from) * -26;
  const mix = tw(f, s(SWAP + 0.15), s(SWAP + 0.4), 0, 1);
  const win = id === 'phone' ? pop(f, s(SWAP + 0.75), 9, 200) : 0;
  return (
    <div style={{position: 'absolute', left: LEFT + (1 - enter) * 1000 + side, top: TOP + slot * STEP, width: W, height: H, overflow: 'hidden', borderRadius: 40, border: `5px solid ${win ? C.accent : C.brown}`, background: C.white,
      boxShadow: `0 ${14 + Math.sin(Math.PI * Math.min(1, move)) * 26}px 26px rgba(94,58,40,.28)`, scale: String(1 + win * 0.04), zIndex: id === 'phone' ? 3 : id === 'desk' ? 2 : 1}}>
      <Img src={staticFile(`rec/row_kom_${id}.png`)} style={{position: 'absolute', left: -3, top: 0, width: W}} />
      <Img src={staticFile(`rec/row_per_${id}.png`)} style={{position: 'absolute', left: -3, top: 0, width: W, opacity: mix}} />
    </div>
  );
};

/** ปุ่มสลับของจริง ตัดจากภาพหน้าจอ */
const Chips: React.FC = () => {
  const f = useCurrentFrame();
  const h = rec.komChip[3] + 44, x0 = 55, w = 965;
  const y0 = {kom: rec.komChip[1] - 22, per: rec.perChip[1] - 22}; // สองโหมดอยู่คนละความสูงในภาพ
  const k = 700 / w;
  const p = pop(f, s(0.05), 13, 160);
  const mix = tw(f, s(TAP + 0.02), s(TAP + 0.14), 0, 1);
  return (
    <div style={{position: 'absolute', left: 540 - 350, top: 428, width: 700, height: h * k, overflow: 'hidden', borderRadius: 32, border: `5px solid ${C.brown}`, scale: String(p)}}>
      {(['kom', 'per'] as const).map((m, i) => <Img key={m} src={staticFile(`rec/rank_${m}.png`)} style={{position: 'absolute', left: -x0 * k, top: -y0[m] * k, width: 1170 * k, opacity: i ? mix : 1}} />)}
    </div>
  );
};

export const SRank: React.FC = () => {
  const f = useCurrentFrame();
  const sc = sceneOf('rank');
  const chipX = 540 - 350 + (rec.perChip[0] + rec.perChip[2] / 2 - 55) * (700 / 965);
  const chipY = 428 + (22 + rec.komChip[3] / 2) * (700 / 965);
  const bagViews = inRow(at('kom', 'bag'), 530, 228);
  const phonePer = inRow(at('per', 'phone'), 255, 317), phoneViews = inRow(at('per', 'phone'), 512, 228);
  const bagPer = inRow(at('per', 'bag'), 250, 317);
  return (
    <AbsoluteFill>
      <Paper color="#DCEFEA" grid="rgba(255,255,255,.75)" />
      <Chips />
      <Row id="bag" order={0} />
      <Row id="desk" order={1} />
      <Row id="phone" order={2} />
      {/* วงกลม ป้าย และอุ้งเท้า อยู่ชั้นบนกว่าแถว */}
      <AbsoluteFill style={{zIndex: 10}}>
      <Tap x={chipX} y={chipY} at={s(TAP)} />
      {/* ก่อนสลับ: กระเป๋าวิวเยอะสุด คอมรวมสูงสุด */}
      <Doodle d={circlePath(bagViews.x, bagViews.y, 96 * K, 40 * K)} at={s(1.15)} out={s(TAP + 0.1)} width={8} />
      <Sticker x={868} y={inRow(at('kom', 'bag'), 0, 110).y} at={s(1.3)} out={s(TAP + 0.05)} rot={6} size={36} bg={C.butter}>วิวเยอะสุด</Sticker>
      {/* หลังสลับ: หูฟังวิวไม่ถึงครึ่ง แต่คุ้มกว่า */}
      <Doodle d={circlePath(phonePer.x, phonePer.y, 140 * K, 42 * K)} at={s(SWAP + 1.0)} width={9} />
      <Doodle d={circlePath(phoneViews.x, phoneViews.y, 96 * K, 38 * K)} at={s(SWAP + 1.45)} color={C.brown} width={7} />
      <Doodle d={`M ${bagPer.x - 90} ${bagPer.y + 24} Q ${bagPer.x} ${bagPer.y + 36} ${bagPer.x + 80} ${bagPer.y + 20}`} at={s(SWAP + 1.8)} color={C.brown} width={7} />
      <Sticker x={868} y={inRow(0, 0, 110).y} at={s(SWAP + 0.8)} rot={7} size={38} bg={C.blush}>หูฟังแซง!</Sticker>
      {[[30, 0], [700, 40], [690, 230]].map(([dx, dy], i) => f >= s(SWAP + 0.8) && <Sparkle key={i} x={LEFT + dx} y={TOP + dy} size={58} at={s(SWAP + 0.8) + i * 4} seed={i} />)}
      </AbsoluteFill>
      <Pic src={f % 50 < 25 ? 'img/staff_bear_moods_happy_a.webp' : 'img/staff_bear_moods_happy_b.webp'} w={165} x={955} y={205 + (1 - pop(f, s(0.6), 10, 150)) * -600} rot={float(f, 3, 4, 14) - 3} />
      <SectionHead title={sc.head[0]} sub={sc.head[1]} kicker={sc.kicker} icon="ic_star" color={C.mint} />
      <Captions caps={sc.caps} y={1438} />
      <DemoTag text={LABELS.demoRec} top={1386} />
    </AbsoluteFill>
  );
};
