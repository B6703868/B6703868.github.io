import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, rnd, s, squash, tw, EASE} from '../components/anim';
import {CARD, Captions, DemoTag, Doodle, Paper, Pic, SectionHead, Sparkle, Spot, Sticker, Screen, Tap, cam, circlePath, toStage, type Key} from '../components/ui';
import {LABELS, sceneOf} from '../content';
import rec from '../rec.json';

// จังหวะ (วินาทีในฉาก): เปิดกระปุก → กดใส่ไฟล์ → ไฟล์ลอยเข้าหมู → ผลอ่านไฟล์ → กดเพิ่ม → เงินเข้า → การ์ดสรุปเดือน
const BTN = 1.15, PICK = 1.72, LAND = 2.55, PREVIEW = 2.82, ADD = 4.0, TAP_ADD = 4.45, AFTER = 4.62, CARDBTN = 5.75, TAP_CARD = 6.0, CARDVIEW = 6.17;

const mid = (r: number[]) => ({x: r[0] + r[2] / 2, y: r[1] + r[3] / 2});

/** เหรียญวาดเอง */
const Coin: React.FC<{x: number; y: number; size: number; rot?: number}> = ({x, y, size, rot = 0}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{position: 'absolute', left: x - size / 2, top: y - size / 2, rotate: `${rot}deg`, overflow: 'visible'}}>
    <circle r={46} fill="#F4C95D" stroke={C.brown} strokeWidth={7} />
    <circle r={32} fill="none" stroke="#C9962F" strokeWidth={5} />
    <text y={17} textAnchor="middle" style={{font: `700 48px ${F.cute}`}} fill="#8A6417">฿</text>
  </svg>
);

/** เหรียญกระเด็นออกจากจุด แล้วตกตามแรงโน้มถ่วง */
const Coins: React.FC<{x: number; y: number; at: number; n: number; spread?: number; life?: number}> = ({x, y, at, n, spread = 1, life = 44}) => {
  const f = useCurrentFrame();
  const t = (f - at) / 60;
  if (t < 0 || f - at > life) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const vx = (rnd(i * 3 + 1) - 0.5) * 760 * spread;
        const vy = -620 - rnd(i * 5 + 2) * 520;
        return <div key={i} style={{opacity: tw(f, at + life - 14, at + life, 1, 0)}}><Coin x={x + vx * t} y={y + vy * t + 1500 * t * t} size={64 + rnd(i) * 26} rot={(rnd(i + 9) - 0.5) * 500 * t} /></div>;
      })}
    </>
  );
};

/** ไอคอนไฟล์ตาราง (ไม่ใช้โลโก้โปรแกรมใด) */
const SheetFile: React.FC = () => (
  <div style={{width: 300, textAlign: 'center'}}>
    <svg width={220} height={264} viewBox="0 0 200 240" style={{overflow: 'visible', filter: 'drop-shadow(0 14px 12px rgba(94,58,40,.3))'}}>
      <path d="M14 8H140L190 58V224q0 10-10 10H20q-10 0-10-10V18q0-10 4-10Z" fill={C.white} stroke={C.brown} strokeWidth={8} strokeLinejoin="round" />
      <path d="M140 8V52q0 8 8 8h42" fill={C.rose} stroke={C.brown} strokeWidth={8} strokeLinejoin="round" />
      <rect x={34} y={84} width={132} height={118} rx={8} fill="#E3F2E8" stroke="#3F7A58" strokeWidth={7} />
      <path d="M34 112H166M34 142H166M34 172H166M78 84V202M122 84V202" stroke="#3F7A58" strokeWidth={5} />
      <rect x={34} y={84} width={132} height={28} fill="#3F7A58" />
    </svg>
    <div style={{display: 'inline-block', marginTop: 4, font: `700 30px/1.7 ${F.text}`, color: C.white, background: '#3F7A58', border: `4px solid ${C.white}`, borderRadius: 99, padding: '0 20px', whiteSpace: 'nowrap'}}>{LABELS.fileName}</div>
  </div>
);

export const SMoney: React.FC = () => {
  const f = useCurrentFrame();
  const sc = sceneOf('money');
  const imp = mid(rec.importBtn), add = mid(rec.addBtn);
  const src = f < s(BTN) ? 'rec/money_before.png' : f < s(PICK) ? 'rec/money_btn.png' : f < s(PREVIEW) ? 'rec/money_pick.png' : f < s(ADD) ? 'rec/money_preview.png' : f < s(AFTER) ? 'rec/money_add.png' : f < s(CARDBTN) ? 'rec/money_after.png' : 'rec/money_cardbtn.png';
  const fileY = rec.fileField[1] + rec.fileField[3] / 2;
  const keys: Record<string, Key[]> = {
    'rec/money_before.png': [{t: 0, x: 585, y: 1000, z: 1}, {t: 0.4, x: 585, y: 1000, z: 1}, {t: 1.0, x: 585, y: 860, z: 1.16}],
    'rec/money_btn.png': [{t: BTN, x: 585, y: imp.y, z: 1.08}, {t: PICK, x: 520, y: imp.y, z: 1.2}],
    'rec/money_pick.png': [{t: PICK, x: 585, y: fileY, z: 1.04}, {t: PREVIEW, x: 585, y: fileY, z: 1.1}],
    'rec/money_preview.png': [{t: PREVIEW, x: 585, y: 1240, z: 1.04}, {t: 3.25, x: 585, y: 1240, z: 1.06}, {t: 3.65, x: 585, y: 1880, z: 1.06}],
    'rec/money_add.png': [{t: ADD, x: 585, y: add.y - 420, z: 1.04}, {t: TAP_ADD, x: 540, y: add.y - 300, z: 1.1}],
    'rec/money_after.png': [{t: AFTER, x: 585, y: 900, z: 1.1}, {t: CARDBTN, x: 585, y: 900, z: 1.16}],
    'rec/money_cardbtn.png': [{t: CARDBTN, x: 585, y: rec.cardBtn[1] - 120, z: 1.06}, {t: TAP_CARD, x: 560, y: rec.cardBtn[1] - 100, z: 1.12}],
  };
  const view = cam(f, keys[src]);
  // การ์ดเลื่อนเปลี่ยนหน้า: ดันขึ้นจากล่างทุกครั้งที่หน้าจอเปลี่ยน
  const swapAt = [0, BTN, PICK, PREVIEW, ADD, AFTER, CARDBTN].map(s).filter((a) => f >= a).pop() ?? 0;
  const slide = swapAt === 0 ? (1 - pop(f, 0, 15, 120)) * 700 : (1 - tw(f, swapAt, swapAt + 12, 0, 1)) * 90;
  const reg = f < s(AFTER) ? rec.register : rec.registerAfter;
  const regAt = toStage(view, reg[0] + reg[2] / 2, reg[1] + reg[3] / 2), piggyAt = toStage(view, 930, 830), cardBtnAt = toStage(view, mid(rec.cardBtn).x, mid(rec.cardBtn).y);
  const cardW = 860, cardH = rec.card[3] * (cardW / rec.card[2]);
  // หมูกระปุกโผล่มารับไฟล์
  const pig = pop(f, s(PICK - 0.05), 11, 170) * tw(f, s(PREVIEW - 0.1), s(PREVIEW + 0.1), 1, 0);
  const [px, py] = f >= s(LAND) ? squash(f, s(LAND), 0.18) : [1, 1];
  const fly = tw(f, s(PICK + 0.12), s(LAND), 0, 1, EASE.in);
  const toastIn = pop(f, s(AFTER + 0.12), 11, 190);
  const k = 800 / rec.toast[2];
  return (
    <AbsoluteFill>
      <Paper color="#FBEFD0" grid="rgba(255,255,255,.75)" />
      {f < s(CARDVIEW) && (
        <AbsoluteFill style={{translate: `0 ${slide}px`}}>
          <Screen src={src} view={view} />
        </AbsoluteFill>
      )}
      {/* ยอดบนเครื่องคิดเงิน: ก่อนนำเข้า ฿590 → หลังนำเข้า ฿1,265 */}
      {f >= s(0.55) && f < s(BTN) && <Doodle d={circlePath(regAt.x, regAt.y, 215 * regAt.k, 80 * regAt.k)} at={s(0.55)} />}
      {f >= s(AFTER + 0.25) && f < s(CARDBTN) && <Doodle d={circlePath(regAt.x, regAt.y, 235 * regAt.k, 85 * regAt.k)} at={s(AFTER + 0.25)} dur={16} />}
      {/* การ์ดสรุปเดือนของจริง เลื่อนดูจากบนลงล่าง */}
      {f >= s(CARDVIEW) && (
        <div style={{position: 'absolute', left: CARD.left, top: CARD.top, width: cardW, height: CARD.h, overflow: 'hidden', borderRadius: 54, border: `10px solid ${C.white}`, outline: `6px solid ${C.brown}`, marginLeft: -10, marginTop: -10, background: C.cream, boxShadow: '0 40px 70px rgba(94,58,40,.35)', scale: String(0.6 + 0.4 * pop(f, s(CARDVIEW), 11, 160))}}>
          <Img src={staticFile('rec/money_card.png')} style={{position: 'absolute', left: 0, top: -tw(f, s(6.9), s(7.75), 0, cardH - CARD.h, EASE.inOut), width: cardW}} />
        </div>
      )}
      {f >= s(CARDVIEW) && [[150, 500], [960, 540], [130, 1150], [975, 1120]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} size={62} at={s(CARDVIEW + 0.1) + i * 4} seed={i} />)}
      {f >= s(PREVIEW) && f < s(3.3) && <Spot view={view} r={rec.paidRow as [number, number, number, number]} from={s(PREVIEW + 0.08)} />}
      {f >= s(3.65) && f < s(ADD) && (
        <>
          <Doodle d={circlePath(toStage(view, 195, 2115).x, toStage(view, 195, 2115).y, 120 * toStage(view, 0, 0).k, 62 * toStage(view, 0, 0).k)} at={s(3.66)} dur={16} />
          <Doodle d={circlePath(toStage(view, 672, 2115).x, toStage(view, 672, 2115).y, 72 * toStage(view, 0, 0).k, 62 * toStage(view, 0, 0).k)} at={s(3.76)} dur={14} />
        </>
      )}
      <Tap x={toStage(view, imp.x, imp.y).x + 200} y={toStage(view, imp.x, imp.y).y} at={s(BTN + 0.42)} until={s(PICK)} />
      <Tap x={toStage(view, add.x, add.y).x + 120} y={toStage(view, add.x, add.y).y} at={s(TAP_ADD)} until={s(AFTER)} />
      <Tap x={cardBtnAt.x + 215} y={cardBtnAt.y + 8} at={s(TAP_CARD)} until={s(CARDVIEW)} />
      {/* ไฟล์ลอยเข้ากระปุก */}
      {pig > 0 && (
        <div style={{position: 'absolute', left: 540 - 200, top: 1010, width: 400, scale: String(pig), transformOrigin: '50% 100%'}}>
          <Img src={staticFile('img/piggy.webp')} style={{width: 400, scale: `${px} ${py}`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 16px 16px rgba(94,58,40,.3))'}} />
        </div>
      )}
      {f >= s(PICK + 0.12) && f < s(LAND + 0.06) && (
        <div style={{position: 'absolute', left: 880 - 340 * fly - 150, top: 330 + 760 * fly - 140 - Math.sin(fly * Math.PI) * 220, rotate: `${tw(f, s(PICK + 0.12), s(LAND), 18, -6)}deg`, scale: String((1 - 0.72 * Math.max(0, fly - 0.6) / 0.4) * pop(f, s(PICK + 0.12), 12, 220))}}>
          <SheetFile />
        </div>
      )}
      <Coins x={540} y={1100} at={s(LAND)} n={8} spread={0.7} life={32} />
      {/* เหรียญเด้งชิดขอบขวา และอยู่หลังป้ายผล: ไม่บังตัวเลข */}
      <Coins x={piggyAt.x} y={piggyAt.y - 40} at={s(AFTER + 0.1)} n={9} spread={0.3} />
      {/* ผลจริง: ตัดป้ายแจ้งของเว็บจากภาพมาเด้งให้อ่านชัด */}
      {toastIn > 0 && f < s(5.2) && (
        <div style={{position: 'absolute', left: 540 - 400, top: 1120, width: 800, height: rec.toast[3] * k, overflow: 'hidden', borderRadius: 999, border: `8px solid ${C.white}`, boxShadow: '0 22px 36px rgba(94,58,40,.4)', scale: String(toastIn), rotate: `${(1 - toastIn) * 8 - 1.5}deg`}}>
          <Img src={staticFile('rec/money_after.png')} style={{position: 'absolute', left: -rec.toast[0] * k, top: -rec.toast[1] * k, width: 1170 * k}} />
        </div>
      )}
      {[[0, -110], [240, -70], [-110, 40]].map(([dx, dy], i) => f >= s(AFTER + 0.3) && f < s(CARDBTN) && <Sparkle key={i} x={regAt.x + dx} y={regAt.y + dy} size={60} at={s(AFTER + 0.3) + i * 4} seed={i} />)}
      <Sticker x={540} y={1308} at={s(4.95)} out={s(CARDVIEW)} rot={-3} size={46} bg={C.blush}>{LABELS.moneyStamp}</Sticker>
      <Pic src={f % 46 < 23 ? 'img/staff_pig_moods_happy_a.webp' : 'img/staff_pig_moods_happy_b.webp'} w={170} x={945} y={205 + (1 - pop(f, s(0.6), 10, 150)) * -600} rot={float(f, 5, 4, 14) + 3} />
      <SectionHead title={sc.head[0]} sub={sc.head[1]} kicker={sc.kicker} icon="ic_piggy" color={C.butter} />
      <Captions caps={sc.caps} />
      <DemoTag text={LABELS.demoRec} />
    </AbsoluteFill>
  );
};
