import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, rnd, s, tw} from '../components/anim';
import {Captions, DemoTag, Doodle, Kinetic, Paper, Pic, SectionHead, Sparkle, Sticker, Screen, Tap, cam, circlePath, toStage, type Key} from '../components/ui';
import {LABELS, sceneOf} from '../content';
import rec from '../rec.json';

// จังหวะ: แชตแบรนด์เด้ง (ลนลาน) → เปิดตู้จดหมาย → คัดลอกข้อความตอบ → คิดราคา ฿800 → คัดลอกราคา (มั่นใจ)
const APP = 1.8, TAP_TPL = 2.72, TPL = 2.9, TAP_COPY = 4.12, COPIED = 4.28, RATE = 4.95, TAP_PRICE = 6.3, PRICED = 6.47;
const mid = (r: number[]) => ({x: r[0] + r[2] / 2, y: r[1] + r[3] / 2});

/** กล่องข้อความจากแบรนด์ (วาดเอง ไม่เลียนแบบแอปแชตใด และติดป้ายว่าสมมติ) */
const Bubble: React.FC<{text: string; at: number; y: number}> = ({text, at, y}) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 10, 190);
  if (!p) return null;
  return (
    <div style={{position: 'absolute', left: 150, top: y, scale: String(p), transformOrigin: '0 100%', rotate: `${(1 - p) * -10}deg`, translate: `${Math.sin(f * 1.9) * Math.max(0, 1 - (f - at) / 18) * 9}px ${float(f, y, 4, 30)}px`}}>
      <div style={{font: `600 46px/1.6 ${F.text}`, color: C.ink, background: C.white, border: `5px solid ${C.brown}`, borderRadius: '44px 44px 44px 10px', padding: '18px 36px', whiteSpace: 'nowrap', boxShadow: '0 16px 26px rgba(94,58,40,.22)'}}>{text}</div>
    </div>
  );
};

/** ตัวละคร: ลนลาน → มั่นใจ */
const Girl: React.FC = () => {
  const f = useCurrentFrame();
  const panic = f < s(APP);
  if (panic) {
    const face = f >= s(0.35) && Math.floor(f / 9) % 2 ? 'talk_a' : 'sad';
    const p = pop(f, 4, 12, 150);
    return (
      <>
        <Img src={staticFile(`v2/img/girl_face_${face}.webp`)} style={{position: 'absolute', left: 540 - 170, top: 800 + (1 - p) * 600, width: 340, translate: `${Math.sin(f * 1.4) * (f >= s(0.5) ? 7 : 0)}px 0`, filter: 'drop-shadow(7px 0 0 white) drop-shadow(-7px 0 0 white) drop-shadow(0 -7px 0 white) drop-shadow(0 12px 14px rgba(94,58,40,.3))'}} />
        {f >= s(0.55) && [0, 1].map((i) => (
          <svg key={i} width={56} height={80} viewBox="0 0 70 100" style={{position: 'absolute', left: i ? 745 : 300, top: 870 + ((f * 0.9 + i * 24) % 44), rotate: `${i ? 24 : -24}deg`}}>
            <path d="M35 6C48 34 64 52 64 68a29 29 0 0 1-58 0C6 52 22 34 35 6Z" fill="#BFE3F2" stroke={C.brown} strokeWidth={6} />
          </svg>
        ))}
      </>
    );
  }
  // มั่นใจ: โผล่มุมล่างซ้ายของการ์ดตอนคัดลอกราคาเสร็จ
  const p = pop(f, s(PRICED - 0.05), 9, 170);
  if (!p) return null;
  return <Img src={staticFile('img/girl_cheer_arms_up.webp')} style={{position: 'absolute', left: 8, top: 1165 + (1 - p) * 500, width: 232, rotate: `${float(f, 3, 3, 12) - 3}deg`, filter: 'drop-shadow(6px 0 0 white) drop-shadow(-6px 0 0 white) drop-shadow(0 -6px 0 white) drop-shadow(0 12px 14px rgba(94,58,40,.3))'}} />;
};

/** ป้ายแจ้งของเว็บ ตัดจากภาพจริงมาเด้งให้อ่านชัด */
const Toast: React.FC<{src: string; r: number[]; at: number; out: number; y: number}> = ({src, r, at, out, y}) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 11, 200);
  const o = tw(f, out - 10, out, 1, 0);
  if (!p || !o) return null;
  const k = 600 / r[2];
  return (
    <div style={{position: 'absolute', left: 540 - 300, top: y, width: 600, height: r[3] * k, overflow: 'hidden', borderRadius: 999, border: `8px solid ${C.white}`, boxShadow: '0 22px 36px rgba(94,58,40,.4)', scale: String(p * o), rotate: `${(1 - p) * 8 - 1.5}deg`}}>
      <Img src={staticFile(src)} style={{position: 'absolute', left: -r[0] * k, top: -r[1] * k, width: 1170 * k}} />
    </div>
  );
};

export const SBrand: React.FC = () => {
  const f = useCurrentFrame();
  const sc = sceneOf('brand');
  const tpl = mid(rec.tplBtn), copy = mid(rec.copyBtn), price = mid(rec.priceBtn);
  const src = f < s(TPL) ? 'rec/mail_home.png' : f < s(RATE) ? 'rec/mail_tpl.png' : f < s(PRICED) ? 'rec/mail_rate.png' : 'rec/mail_priced.png';
  const keys: Record<string, Key[]> = {
    // เปิดตู้จดหมาย (เห็นซองจดหมาย) แล้วเลื่อนขึ้นไปกดข้อความตอบแบรนด์
    'rec/mail_home.png': [{t: APP, x: 585, y: 1560, z: 1}, {t: 2.25, x: 585, y: 1560, z: 1.03}, {t: TAP_TPL - 0.1, x: 620, y: tpl.y, z: 1.14}],
    'rec/mail_tpl.png': [{t: TPL, x: 585, y: 1000, z: 1.04}, {t: 3.5, x: 585, y: 1010, z: 1.08}, {t: TAP_COPY - 0.2, x: 470, y: copy.y - 280, z: 1.16}],
    'rec/mail_rate.png': [{t: RATE, x: 585, y: 1040, z: 1.02}, {t: 5.85, x: 585, y: 1085, z: 1.07}, {t: TAP_PRICE - 0.12, x: 540, y: price.y - 380, z: 1.08}],
    'rec/mail_priced.png': [{t: PRICED, x: 540, y: price.y - 380, z: 1.08}, {t: 7.5, x: 540, y: price.y - 400, z: 1.1}],
  };
  const view = cam(f, keys[src]);
  const swapAt = [APP, TPL, RATE].map(s).filter((a) => f >= a).pop() ?? 0;
  const slide = (1 - tw(f, swapAt, swapAt + 14, 0, 1)) * (swapAt === s(APP) ? 900 : 90);
  const total = toStage(view, rec.rateTotal[0] + 135, rec.rateTotal[1] + 68);
  const tplAt = toStage(view, tpl.x, tpl.y), copyAt = toStage(view, copy.x, copy.y), priceAt = toStage(view, price.x, price.y);
  return (
    <AbsoluteFill>
      <Paper color="#F9DDE4" grid="rgba(255,255,255,.65)" />
      {f < s(APP + 0.15) && (
        <>
          <Sticker x={430} y={462} at={s(0.2)} rot={-3} size={36} bg={C.butter}>{LABELS.brandFrom}</Sticker>
          <Bubble text={LABELS.brandMsg[0]} at={s(0.35)} y={565} />
          <Bubble text={LABELS.brandMsg[1]} at={s(0.95)} y={690} />
          {f >= s(1.15) && <Kinetic words={['!!']} x={890} y={770} size={150} at={s(1.15)} from="pop" colors={[C.accent]} />}
        </>
      )}
      {f >= s(APP) && (
        <AbsoluteFill style={{translate: `0 ${slide}px`}}>
          <Screen src={src} view={view} />
        </AbsoluteFill>
      )}
      <Tap x={tplAt.x + 175} y={tplAt.y} at={s(TAP_TPL)} until={s(TPL)} />
      <Tap x={copyAt.x + 55} y={copyAt.y} at={s(TAP_COPY)} until={s(RATE)} />
      <Tap x={priceAt.x + 195} y={priceAt.y} at={s(TAP_PRICE)} />
      <Toast src="rec/mail_copied.png" r={rec.copyToast} at={s(COPIED)} out={s(RATE)} y={1070} />
      <Toast src="rec/mail_priced.png" r={rec.priceToast} at={s(PRICED + 0.08)} out={s(9)} y={1100} />
      {f >= s(5.3) && f < s(5.85) && <Doodle d={circlePath(total.x, total.y, 140 * total.k, 84 * total.k)} at={s(5.3)} dur={18} />}
      <Girl />
      <Sticker x={215} y={920} at={s(0.6)} out={s(APP)} rot={-9} size={46} bg={C.blush}>{LABELS.brandMood[0]}</Sticker>
      <Sticker x={130} y={1085} at={s(PRICED + 0.15)} rot={-9} size={40} bg={C.mint}>{LABELS.brandMood[1]}</Sticker>
      {f >= s(PRICED + 0.1) && [[60, 1215], [245, 1290], [960, 1150]].map(([x, y], i) => <Sparkle key={i} x={x + rnd(i) * 10} y={y} size={62} at={s(PRICED + 0.1) + i * 4} seed={i} />)}
      <Pic src={f % 44 < 22 ? 'img/staff_bird_moods_happy_a.webp' : 'img/staff_bird_moods_happy_b.webp'} w={165} x={955} y={205 + (1 - pop(f, s(0.6), 10, 150)) * -600} rot={float(f, 4, 4, 14) + 3} />
      <SectionHead title={sc.head[0]} sub={sc.head[1]} kicker={sc.kicker} icon="ic_mailbox" color={C.blush} />
      <Captions caps={sc.caps} />
      {f >= s(APP + 0.2) && <DemoTag text={LABELS.demoRec} />}
    </AbsoluteFill>
  );
};
