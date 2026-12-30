import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, rnd, s, squash, tw, EASE} from '../components/anim';
import {Heart, Kinetic, Paper, PawShape, PawStamp, Pic, Sparkle, Sticker, Tape} from '../components/ui';
import {LABELS} from '../content';
import {Room} from '../scenes/S3Reveal';
import rects from '../../public/v2/screens/rects.json';
import {Banner, cam, center, Key, Meme, Paw, Phone, RealTag, Rect, Scribble, Sprite, toStage, useAt} from './ui';
import {AT} from './timeline';
import {Hook} from './Intro';
import {PetScene} from '../components/PetScene';

const R = rects as unknown as Record<string, Record<string, Rect>>;
const outline = 'drop-shadow(9px 0 0 white) drop-shadow(-9px 0 0 white) drop-shadow(0 -9px 0 white) drop-shadow(0 18px 20px rgba(94,58,40,.3))';

/** 28.0–29.0 · แมวเดินมาบังจอ */
export const CatBreak: React.FC = () => {
  const {f, a, after} = useAt(AT.cat);
  const inX = tw(f, 0, 16, 900, 0);
  const [sx, sy] = squash(f, 16, 0.12);
  return (
    <AbsoluteFill>
      <Paper color="#C8E6E0" drift={false} />
      <Sprite name={after(28.5) ? 'cat_face_stand_blink' : 'cat_face_stand_meow_a'} w={1150} x={540 + inX} y={560} style={{scale: `${sx} ${sy}`, transformOrigin: '50% 100%', filter: outline}} />
      <Meme start={AT.cat} at={28.12} x={540} y={260} size={82} rot={-4}>ขอคั่นรายการค่ะ</Meme>
      {after(28.5) && (
        <>
          <Sprite name={f % 40 < 20 ? 'cat_sleep_in' : 'cat_sleep_out'} w={330} x={820} y={1420} style={{filter: outline}} />
          <Meme start={AT.cat} at={28.55} x={430} y={1500} size={56} rot={-6} bg={C.butter}>CEO ฝ่ายนอน →</Meme>
        </>
      )}
    </AbsoluteFill>
  );
};

/** 40.6–44.6 · ติ๊ก ✓ → แมวได้กินเค้ก */
export const Reward: React.FC = () => {
  const start = AT.reward;
  const {f, a, after} = useAt(start);
  const keys: Key[] = [{t: 40.6, x: 585, y: 1600, z: 1}, {t: 41.4, x: 585, y: 1600, z: 1}, {t: 41.85, x: 585, y: 1900, z: 1}];
  const view = cam(f, start, keys);
  const tick = center(R.edited.tick);
  const tp = toStage(cam(s(41.25 - start), start, keys), tick[0], tick[1]);
  if (!after(42.3)) {
    return (
      <AbsoluteFill>
        <Paper color="#FDEFF1" />
        <Tape x={60} y={330} rot={-42} color={C.mint} />
        <Phone start={start} shots={[{t: 40.6, src: 'edited'}, {t: 41.4, src: 'served', mode: 'fade'}]} view={view} />
        <Banner start={start} n="แถม" problem="ทำเสร็จแล้วก็เงียบ" benefit="มีแมวฉลองให้" flip={41.45} />
        <Paw start={start} path={[{t: 40.7, x: 620, y: 1500}, {t: 41.25, x: tp.x, y: tp.y}, {t: 41.55, x: tp.x, y: tp.y}, {t: 41.9, x: 1150, y: 1300}]} taps={[41.32]} hide={41.9} />
        <RealTag />
      </AbsoluteFill>
    );
  }
  const petting = after(43.05);
  const eat = ['cat_eat_down', 'cat_eat_bite', 'cat_eat_chew', 'cat_eat_bite', 'cat_eat_chew', 'cat_eat_lick'][Math.floor((f - a(42.3)) / 9) % 6];
  const girl = `img/girl_cheer_${['ready', 'hop', 'arms_up', 'landing'][Math.floor((f - a(42.3)) / 10) % 4]}.webp`;
  return (
    <AbsoluteFill>
      <Paper color="#FCEBD9" drift={false} />
      <AbsoluteFill style={{background: 'radial-gradient(900px 760px at 50% 44%, rgba(255,226,170,.8), transparent 70%)'}} />
      <Room w={1100} x={540} y={270} frame={f} style={{filter: 'drop-shadow(0 34px 30px rgba(94,58,40,.28))'}} />
      <div style={{position: 'absolute', left: -160, top: 1270, width: 1400, height: 900, borderRadius: '50%', background: C.mint, border: `14px dashed ${C.white}`, outline: `16px solid ${C.mint}`}} />
      {!petting ? (
        <>
          <Pic src={girl} w={470} x={780} y={820} style={{filter: outline}} />
          <Sprite name={eat} w={500} x={340} y={990} style={{filter: outline}} />
          <Sprite name="bowl" w={160} x={430} y={1352} />
          <Sticker x={350} y={790} at={a(42.4)} size={46} rot={-5}>อร่อยมาก! ขอบคุณน้า</Sticker>
          <Sticker x={780} y={690} at={a(42.5)} size={54} rot={6} bg={C.butter}>+20 เหรียญ</Sticker>
        </>
      ) : (
        <>
          <PetScene x={175} y={545} k={2.4} walkFrom={a(43.05) - 1} arrive={a(43.05)} />
          <Scribble start={start} at={43.2} x={500} y={235} size={68} rot={-5} arrow="M 760 420 C 990 520, 1040 850, 880 1110 M 880 1040 L 876 1116 L 946 1088">{'อันนี้ใส่มา\nเพราะชอบ'}</Scribble>
        </>
      )}
    </AbsoluteFill>
  );
};

/** 44.6–50 · ปิดท้าย + CTA แล้ววนกลับเฟรมแรก */
export const End: React.FC = () => {
  const start = AT.end;
  const {f, a, after} = useAt(start);
  const house = pop(f, 0, 12, 120);
  const [sx, sy] = squash(f, 10, 0.08);
  const card = pop(f, a(44.9), 12, 170);
  const ride = (1 - card) * 700; // ตัวละครยืน/นอนบนขอบการ์ด จึงเลื่อนขึ้นมาพร้อมกัน
  const swipe = tw(f, a(49.45), a(50) - 1, 0, 1, EASE.inOut);
  const awake = after(49.0);
  return (
    <AbsoluteFill>
      <Paper />
      <AbsoluteFill style={{rotate: `${f * 0.08}deg`, scale: '2.4', opacity: 0.35, background: `repeating-conic-gradient(from 0deg at 50% 50%, ${C.butter} 0 7deg, transparent 7deg 18deg)`}} />
      <Room w={940} x={540} y={520} frame={f} style={{scale: `${house * sx} ${house * sy}`, filter: 'drop-shadow(0 30px 28px rgba(94,58,40,.28))'}} />
      <Kinetic words={['บ้าน', 'เหมียว']} y={130} size={180} at={a(44.75)} stagger={9} colors={[C.ink, C.accent]} font={F.cute} weight={700} stroke={28} gap={0.04} />
      {after(45.8) && !after(47.0) && (
        <Meme start={start} at={45.8} x={540} y={400} size={54} rot={-2}>{'เว็บจัดงาน ของคนขี้เกียจ\nที่ยังอยากรอด'}</Meme>
      )}
      <Meme start={start} at={47.0} x={540} y={390} size={68} rot={-4} bg={C.butter} sub="*ความรู้สึกส่วนตัว">ชีวิตง่ายขึ้น 300%*</Meme>
      {card > 0 && <Sprite name={f % 140 > 128 ? 'girl_face_blink' : 'girl_face_talk_a'} w={330} x={820} y={778 + ride} style={{filter: outline}} />}
      {card > 0 && <Sprite name={awake ? 'cat_face_stand_meow_a' : f % 50 < 25 ? 'cat_sleep_in' : 'cat_sleep_out'} w={awake ? 400 : 380} x={300} y={(awake ? 915 : 1000) + ride} style={{filter: outline}} />}
      {!awake && <Sticker x={330} y={915} at={a(45.3)} out={a(48.2)} size={38} rot={-7} bg={C.mint}>ฟี้…</Sticker>}
      {Array.from({length: 8}, (_, i) => <Sparkle key={i} x={60 + rnd(i + 20) * 960} y={i % 2 ? 70 + rnd(i + 33) * 60 : 640 + rnd(i + 33) * 420} size={42 + rnd(i) * 50} at={a(44.8 + rnd(i) * 1.0)} seed={i} color={i % 3 ? '#F4C95D' : C.accent} />)}
      {card > 0 && (
        <div style={{position: 'absolute', left: 60, top: 1295 + (1 - card) * 700, width: 960, boxSizing: 'border-box', background: C.white, border: `7px solid ${C.brown}`, borderRadius: 48, padding: '14px 24px 24px', textAlign: 'center', boxShadow: '0 22px 36px rgba(94,58,40,.3)'}}>
          <div style={{font: `700 48px/1.9 ${F.text}`, color: C.ink, whiteSpace: 'nowrap', letterSpacing: -0.4}}>{LABELS.url}</div>
          <div style={{font: `700 62px/1.5 ${F.cute}`, color: C.white, background: C.accent, borderRadius: 99, margin: '0 60px', scale: f >= a(48.95) && f < a(49.07) ? '0.94' : String(1 + (after(48.25) && f < a(48.6) ? 0.06 * Math.sin(((f - a(48.25)) / 21) * Math.PI) : 0))}}>ลองเล่นเดโมได้เลย</div>
        </div>
      )}
      <Paw start={start} path={[{t: 48.55, x: 1000, y: 1700}, {t: 48.9, x: 860, y: 1440}, {t: 49.45, x: 860, y: 1440}]} taps={[48.95]} hide={49.45} />
      {swipe > 0 && (
        <>
          <AbsoluteFill style={{clipPath: `inset(0 0 0 0)`, translate: `${(swipe - 1) * 1080}px 0`, boxShadow: '30px 0 50px rgba(94,58,40,.35)'}}>
            <Freeze frame={0}><Hook /></Freeze>
          </AbsoluteFill>
          <svg width={620} height={620} viewBox="-150 -150 300 300" style={{position: 'absolute', left: swipe * 1080 - 250, top: 800, rotate: '80deg'}}>
            <PawShape fill="#FBF1E2" pad={C.blush} />
          </svg>
        </>
      )}
    </AbsoluteFill>
  );
};
