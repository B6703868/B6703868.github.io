import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, s, tw, EASE} from '../components/anim';
import {CARD, Captions, DemoTag, Doodle, Paper, Pic, Screen, SectionHead, Sparkle, Spot, Sticker, Tap, cam, circlePath, toStage, SW, type Key} from '../components/ui';
import {LABELS, SCENES} from '../content';

const KEYS: Key[] = [{t: 0, x: 585, y: 865, z: 1}, {t: 0.5, x: 585, y: 865, z: 1}, {t: 1.3, x: 585, y: 1743, z: 1.1}, {t: 2.5, x: 585, y: 1743, z: 1.1}, {t: 3.0, x: 585, y: 1730, z: 1.12}, {t: 3.75, x: 585, y: 1730, z: 1.12}, {t: 4.35, x: 585, y: 655, z: 1}, {t: 6, x: 585, y: 655, z: 1}];
const TAP = 3.35, SWAP = 3.55;

/** ชิ้นส่วนการ์ดจริง ตัดจากภาพหน้าจอแล้วยกออกมา */
const Crop: React.FC<{src: string; r: [number, number, number, number]; w: number}> = ({src, r, w}) => {
  const k = w / r[2];
  return (
    <div style={{width: w, height: r[3] * k, overflow: 'hidden', borderRadius: 30, border: `6px solid ${C.brown}`, outline: `9px solid ${C.white}`, position: 'relative', boxShadow: '0 26px 40px rgba(94,58,40,.35)'}}>
      <Img src={staticFile(src)} style={{position: 'absolute', width: SW * k, left: -r[0] * k, top: -r[1] * k}} />
    </div>
  );
};
const CARD1: [number, number, number, number] = [78, 1431, 1014, 507];
const CARD2: [number, number, number, number] = [78, 1968, 1014, 300];

export const S5Studio: React.FC = () => {
  const f = useCurrentFrame();
  const sc = SCENES[4];
  const view = cam(f, KEYS);
  const enter = pop(f, 4, 14, 110);
  const check = toStage(view, 981, 1530);
  const active = f < s(1.1) ? 0 : f < s(1.9) ? 1 : f < s(TAP) ? 2 : -1;
  // การ์ดงานที่ติ๊กแล้ว ปลิวออกจากรายการ
  const fly = tw(f, s(SWAP), s(SWAP + 0.45), 0, 1, EASE.in);
  const c1 = toStage(view, CARD1[0], CARD1[1]);
  const tag = toStage(view, 790, 648); // ที่ว่างท้ายบรรทัด "รอตัด 2" ไม่ทับข้อความ
  // ตอนโชว์การ์ดสองใบ หรี่จอด้านหลัง และเรียงไม่ให้ซ้อนกัน
  const lift = f >= s(1.4) && f < s(2.6);
  const dim = tw(f, s(1.4), s(1.6), 0, 1) * tw(f, s(2.4), s(2.6), 1, 0);
  return (
    <AbsoluteFill>
      <Paper color="#F6E9C9" grid="rgba(255,255,255,.65)" />
      <AbsoluteFill style={{scale: String(1.35 - 0.35 * enter), opacity: Math.min(1, enter * 2), translate: `0 ${float(f, 5, 4, 34)}px`, transformOrigin: '540px 870px'}}>
        <Screen src={f >= s(SWAP) ? 'screens/studio_done_al.png' : 'screens/studio.png'} view={view} />
      </AbsoluteFill>
      {f >= s(SWAP) && fly < 1 && (
        <div style={{position: 'absolute', left: c1.x + fly * 1100, top: c1.y - fly * 180, rotate: `${fly * 16}deg`}}>
          <Crop src="screens/studio.png" r={CARD1} w={CARD1[2] * c1.k} />
        </div>
      )}
      {lift && (
        <>
          <div style={{position: 'absolute', left: CARD.left, top: CARD.top, width: CARD.w, height: CARD.h, borderRadius: 44, background: 'rgba(62,38,28,.5)', opacity: dim}} />
          {[CARD1, CARD2].map((r, i) => {
            const p = pop(f, s(1.45 + i * 0.3), 12, 150);
            return (
              <div key={i} style={{position: 'absolute', left: 540 - 365, top: i ? 960 : 530, rotate: `${i ? 2 : -2}deg`, scale: String(p * tw(f, s(2.4), s(2.6), 1, 0, EASE.in))}}>
                <Crop src="screens/studio.png" r={r} w={730} />
              </div>
            );
          })}
        </>
      )}
      <Doodle d={circlePath(check.x, check.y, 82 * check.k, 82 * check.k)} at={s(2.95)} out={s(SWAP)} width={11} />
      <Tap x={check.x + 14} y={check.y + 10} at={s(TAP)} />
      {f >= s(TAP) && f < s(3.9) && [0, 1, 2, 3, 4, 5].map((i) => <Sparkle key={i} x={check.x + Math.cos(i) * 130} y={check.y + Math.sin(i) * 130} size={70} at={s(TAP) + i * 2} seed={i} />)}
      {f >= s(TAP) && <Sticker x={735} y={925} at={s(TAP + 0.05)} out={s(3.85)} size={52} rot={-6} bg={C.mint}>{LABELS.studioSteps[3]}</Sticker>}
      {/* ผลลัพธ์: ตัวเลขงานรอตัดเพิ่มจาก 1 เป็น 2 */}
      <Spot view={view} r={[268, 606, 200, 80]} from={s(4.4)} />
      {f >= s(4.55) && <Sticker x={tag.x} y={tag.y - 40} at={s(4.55)} size={31} rot={2} bg={C.blush}>รอตัด +1</Sticker>}
      {/* แถบขั้นตอน (อยู่ใต้การ์ด ไม่บังข้อมูล) */}
      <div style={{position: 'absolute', left: 540, top: 1310, translate: '-50% 0', display: 'flex', gap: 22, alignItems: 'center'}}>
        {LABELS.studioSteps.slice(0, 3).map((t, i) => {
          const p = pop(f, s([0.25, 1.1, 1.9][i]), 9, 200);
          const on = active === i;
          return <div key={t} style={{font: `700 42px/1.5 ${F.cute}`, padding: '4px 32px', borderRadius: 99, border: `5px solid ${C.brown}`, background: on ? C.accent : C.white, color: on ? C.white : C.ink, scale: String(p * (on ? 1.1 : 1)), translate: `0 ${on ? -8 : 0}px`, boxShadow: '0 10px 0 rgba(94,58,40,.18)', whiteSpace: 'nowrap'}}>{t}</div>;
        })}
      </div>
      <Pic src={f % 44 < 22 ? 'img/staff_fox_moods_happy_a.webp' : 'img/staff_fox_moods_happy_b.webp'} w={170} x={945} y={205 + (1 - pop(f, s(0.6), 10, 150)) * -600} rot={float(f, 7, 4, 13) + 4} />
      <SectionHead title={sc.head[0]} sub={sc.head[1]} kicker={sc.kicker} icon="ic_clapper" color={C.blush} />
      <Captions caps={sc.caps} />
      <DemoTag text={LABELS.demo} />
    </AbsoluteFill>
  );
};
