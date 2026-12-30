import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, s, tw, EASE} from '../components/anim';
import {CARD, Captions, DemoTag, Doodle, Paper, Pic, Screen, SectionHead, Sparkle, Spot, Sticker, Tap, cam, circlePath, toStage, SW, type Key} from '../components/ui';
import {LABELS, sceneOf} from '../content';
import rec from '../rec.json';

// กดติ๊กตอนพูด “กดเช็กเอา” → ซูมเข้าผลลัพธ์ แล้วค้างราว 1.5 วินาที
const CHECK = {x: rec.sCheck[0] + rec.sCheck[2] / 2, y: rec.sCheck[1] + rec.sCheck[3] / 2};
const CUT = {x: rec.sCut[0] + rec.sCut[2] / 2, y: rec.sCut[1] + rec.sCut[3] / 2};
const LIST = rec.sCard1[1] + 120;
const KEYS: Key[] = [{t: 0, x: 585, y: 900, z: 1}, {t: 0.5, x: 585, y: 900, z: 1}, {t: 1.3, x: 585, y: LIST, z: 1.1}, {t: 2.5, x: 585, y: LIST, z: 1.1}, {t: 3.15, x: 585, y: LIST - 13, z: 1.12}, {t: 4.0, x: 585, y: LIST - 13, z: 1.12}, {t: 4.5, x: CUT.x, y: CUT.y + 40, z: 1.25}, {t: 6, x: CUT.x, y: CUT.y + 40, z: 1.28}];
const TAP = 3.65, SWAP = 3.85;

/** ชิ้นส่วนการ์ดจริง ตัดจากภาพหน้าจอแล้วยกออกมา */
const Crop: React.FC<{src: string; r: [number, number, number, number]; w: number}> = ({src, r, w}) => {
  const k = w / r[2];
  return (
    <div style={{width: w, height: r[3] * k, overflow: 'hidden', borderRadius: 30, border: `6px solid ${C.brown}`, outline: `9px solid ${C.white}`, position: 'relative', boxShadow: '0 26px 40px rgba(94,58,40,.35)'}}>
      <Img src={staticFile(src)} style={{position: 'absolute', width: SW * k, left: -r[0] * k, top: -r[1] * k}} />
    </div>
  );
};
const CARD1 = rec.sCard1 as [number, number, number, number];
const CARD2 = rec.sCard2 as [number, number, number, number];

export const S5Studio: React.FC = () => {
  const f = useCurrentFrame();
  const sc = sceneOf('studio');
  const view = cam(f, KEYS);
  const enter = pop(f, 4, 14, 110);
  const check = toStage(view, CHECK.x, CHECK.y);
  const active = f < s(0.45) ? 0 : f < s(1.36) ? 1 : f < s(TAP) ? 2 : -1;
  // การ์ดงานที่ติ๊กแล้ว ปลิวออกจากรายการ
  const fly = tw(f, s(SWAP), s(SWAP + 0.35), 0, 1, EASE.in);
  const c1 = toStage(view, CARD1[0], CARD1[1]);
  // สถานะเปลี่ยน: ตัวเลขใหม่เด้งตามหลังป้ายอย่างนุ่มนวล
  const two = pop(f, s(4.75), 9, 160);
  // ตอนโชว์การ์ดสองใบ หรี่จอด้านหลัง และเรียงไม่ให้ซ้อนกัน
  const lift = f >= s(1.4) && f < s(2.6);
  const dim = tw(f, s(1.4), s(1.6), 0, 1) * tw(f, s(2.4), s(2.6), 1, 0);
  return (
    <AbsoluteFill>
      <Paper color="#F6E9C9" grid="rgba(255,255,255,.65)" />
      <AbsoluteFill style={{scale: String(1.35 - 0.35 * enter), opacity: Math.min(1, enter * 2), translate: `0 ${float(f, 5, 4, 34)}px`, transformOrigin: '540px 870px'}}>
        <Screen src={f >= s(SWAP) ? 'rec/s_after.png' : 'rec/s_before.png'} view={view} />
      </AbsoluteFill>
      {f >= s(SWAP) && fly < 1 && (
        <div style={{position: 'absolute', left: c1.x + fly * 1100, top: c1.y - fly * 180, rotate: `${fly * 16}deg`}}>
          <Crop src="rec/s_before.png" r={CARD1} w={CARD1[2] * c1.k} />
        </div>
      )}
      {lift && (
        <>
          <div style={{position: 'absolute', left: CARD.left, top: CARD.top, width: CARD.w, height: CARD.h, borderRadius: 44, background: 'rgba(62,38,28,.5)', opacity: dim}} />
          {[CARD1, CARD2].map((r, i) => {
            const p = pop(f, s(1.45 + i * 0.3), 12, 150);
            return (
              <div key={i} style={{position: 'absolute', left: 540 - 345, top: i ? 870 : 480, rotate: `${i ? 2 : -2}deg`, scale: String(p * tw(f, s(2.4), s(2.6), 1, 0, EASE.in))}}>
                <Crop src="rec/s_before.png" r={r} w={690} />
              </div>
            );
          })}
        </>
      )}
      <Doodle d={circlePath(check.x, check.y, 82 * check.k, 82 * check.k)} at={s(3.2)} out={s(SWAP)} width={11} />
      <Tap x={check.x + 14} y={check.y + 10} at={s(TAP)} />
      {f >= s(TAP) && f < s(4.2) && [0, 1, 2, 3, 4, 5].map((i) => <Sparkle key={i} x={check.x + Math.cos(i) * 130} y={check.y + Math.sin(i) * 130} size={70} at={s(TAP) + i * 2} seed={i} />)}
      {f >= s(TAP) && <Sticker x={540} y={1306} at={s(TAP + 0.08)} out={s(4.3)} size={46} rot={-4} bg={C.mint}>{LABELS.studioSteps[3]}</Sticker>}
      {/* ผลลัพธ์จริงหลังกดติ๊ก: งานรอตัดเพิ่มจาก 1 เป็น 2 */}
      <Spot view={view} r={[rec.sCut[0] - 14, rec.sCut[1] - 10, rec.sCut[2] + 28, rec.sCut[3] + 20]} from={s(4.45)} />
      {f >= s(4.5) && (
        <Sticker x={540} y={1306} at={s(4.5)} size={42} rot={-3} bg={C.blush}>
          ✂️ รอตัด 1 → <span style={{display: 'inline-block', font: `700 60px/1 ${F.cute}`, scale: String(two), transformOrigin: '50% 80%'}}>2</span>
        </Sticker>
      )}
      {/* แถบขั้นตอน (อยู่ใต้การ์ด ไม่บังข้อมูล) */}
      <div style={{position: 'absolute', left: 540, top: 1310, translate: '-50% 0', display: 'flex', gap: 22, alignItems: 'center', opacity: tw(f, s(TAP), s(TAP + 0.1), 1, 0)}}>
        {LABELS.studioSteps.slice(0, 3).map((t, i) => {
          const p = pop(f, s([0.25, 0.45, 1.36][i]), 9, 200);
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
