import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, s, tw} from '../components/anim';
import {Paper, PawStamp, Tape} from '../components/ui';
import rects from '../../public/v2/screens/rects.json';
import {Banner, cam, center, Key, Meme, Paw, Phone, RealTag, Rect, Scribble, Shot, Spot, SpotKey, toStage, useAt} from './ui';
import {AT} from './timeline';

const R = rects as unknown as Record<string, Record<string, Rect>>;
const at = (keys: Key[], start: number, t: number, x: number, y: number) => {
  const p = toStage(cam(s(t - start), start, keys), x, y);
  return {t, x: p.x, y: p.y};
};
const hold = (t: number, x: number, y: number, z = 1): Key => ({t, x, y, z});
// หลังกดแล้วอุ้งเท้าค้างที่จุดเดิมบนจอ แม้หน้าจอจะเปลี่ยนหรือกล้องย้าย (ไม่กระโดด)
const stay = (t: number, p: {x: number; y: number}) => ({t, x: p.x, y: p.y});

const Bg: React.FC<{color: string; tape: string}> = ({color, tape}) => (
  <>
    <Paper color={color} />
    <Tape x={60} y={330} rot={-42} color={tape} />
    <Tape x={1020} y={1450} rot={-38} color={tape} />
    <PawStamp x={1010} y={1560} size={90} rot={30} opacity={0.3} color={C.brown} />
    <PawStamp x={90} y={1640} size={90} rot={-25} opacity={0.3} color={C.brown} />
  </>
);

/** 8.0–15.5 · เรื่องรอทำ: เว็บเรียงคิวงานให้ */
export const Todo: React.FC = () => {
  const start = AT.todo;
  const {f} = useAt(start);
  const keys: Key[] = [hold(8, 585, 1266, 0.578), hold(9.3, 585, 1266, 0.578), hold(10.45, 640, 1900, 1.0), hold(10.75, 640, 1900, 1.0), hold(11.4, 585, 1560, 0.99), hold(15.5, 585, 1560, 1.02)];
  const view = cam(f, start, keys);
  const [mx, my] = center(R.home.mail);
  const shots: Shot[] = [{t: 8, src: 'home'}, {t: 10.66, src: 'mail', mode: 'sheet', sheet: R.mail.panel}];
  const spots: SpotKey[] = [{from: 11.5, to: 13.2, rect: R.mail.urgent}, {from: 13.2, to: 15.5, rect: R.mail.sample}];
  const u = toStage(view, ...center(R.mail.urgent)), m = toStage(view, ...center(R.mail.sample));
  return (
    <AbsoluteFill>
      <Bg color="#FDEFF1" tape={C.mint} />
      <Phone start={start} shots={shots} view={view}><Spot start={start} view={view} keys={spots} /></Phone>
      <Banner start={start} n="1/5" problem="ตื่นมาแล้วงง" benefit="เว็บเรียงคิวงานให้" flip={11.2} />
      <Paw start={start} path={[{t: 9.4, x: 990, y: 1500}, at(keys, start, 10.55, mx, my), stay(10.9, at(keys, start, 10.55, mx, my)), {t: 11.3, x: 1150, y: 1500}]} taps={[10.62]} hide={11.3} />
      <Meme start={start} at={11.75} out={13.2} x={620} y={u.y - 250} size={52} rot={-4} bg={C.blush}>ด่วนสุด ขึ้นก่อนเอง</Meme>
      <Meme start={start} at={13.35} x={540} y={m.y + 120} size={52} rot={3} bg={C.butter}>เดดไลน์ก็ตามมาบอก</Meme>
      <Scribble start={start} at={14.2} x={560} y={m.y + 290} size={58} rot={-5}>ไม่ต้องจำเองแล้ว 555</Scribble>
      <RealTag />
    </AbsoluteFill>
  );
};

/** 15.5–21.0 · ตัวอย่างฟรี: กรองแล้วเห็นวันเหลือ */
export const Free: React.FC = () => {
  const start = AT.free;
  const {f} = useAt(start);
  const chip = center(R.product.chip), dy = center(R.free.chip)[1] - chip[1];
  const keys: Key[] = [hold(15.5, 585, 1000), hold(17.66, 585, 1000), hold(17.661, 585, 1000 + dy), hold(18.3, 585, 1000 + dy), hold(19.0, 600, 1750, 1.34), hold(21, 600, 1760, 1.38)];
  const view = cam(f, start, keys);
  const d = toStage(view, ...center(R.free.days));
  return (
    <AbsoluteFill>
      <Bg color="#FBF3DF" tape={C.blush} />
      <Phone start={start} shots={[{t: 15.5, src: 'product'}, {t: 17.66, src: 'free', mode: 'fade'}]} view={view}>
        <Spot start={start} view={view} keys={[{from: 18.35, to: 21, rect: R.free.days, pad: 22}]} />
      </Phone>
      <Banner start={start} n="2/5" problem="ลืมโพสต์ของตัวอย่าง" benefit="กรองปุ๊บ เห็นวันเหลือ" flip={18.2} />
      <Meme start={start} at={15.75} out={16.95} x={540} y={640} size={76} rot={-5} bg={C.ink} color={C.white}>{'จำไม่ได้\n= ไม่เคยเกิดขึ้น'}</Meme>
      <Paw start={start} path={[{t: 16.8, x: 940, y: 1350}, at(keys, start, 17.55, chip[0], chip[1]), stay(17.9, at(keys, start, 17.55, chip[0], chip[1])), {t: 18.4, x: 1150, y: 1300}]} taps={[17.62]} hide={18.4} />
      <Meme start={start} at={18.9} x={620} y={d.y + 110} size={58} rot={-3} bg={C.blush}>{'เหลือ 4 วัน\nมันนับให้เอง'}</Meme>
      <RealTag />
    </AbsoluteFill>
  );
};

/** 21.0–28.0 · แปะลิงก์เก็บสินค้า + กันแปะซ้ำ */
export const Link: React.FC = () => {
  const start = AT.link;
  const {f, after, between, a} = useAt(start);
  const card: Rect = [54, 1046, 1062, 626];
  const keys: Key[] = [hold(21, 585, 1010), hold(21.8, 585, 1010), hold(21.801, 585, 1000), hold(22.95, 585, 1000), hold(23.0, 585, 1900), hold(24.6, 585, 1900), hold(24.601, 585, 1400), hold(25.85, 585, 1400), hold(25.9, 585, 1900), hold(28, 585, 1900)];
  const view = cam(f, start, keys);
  const lk = center(R.product.link), inp = center(R.form.input), sub = center(R.form_submit.submit);
  const shots: Shot[] = [
    {t: 21, src: 'product'}, {t: 21.8, src: 'form', mode: 'fade'}, {t: 22.45, src: 'form_filled'}, {t: 23.0, src: 'form_submit', mode: 'push'},
    {t: 23.8, src: 'added', mode: 'fade'}, {t: 24.6, src: 'added_card', mode: 'push'}, {t: 25.9, src: 'form_submit'}, {t: 26.2, src: 'dup'},
  ];
  const spots: SpotKey[] = [
    {from: 21.95, to: 23.0, rect: R.form.input},
    {from: 23.95, to: 24.6, rect: [121, 2358, 928, 113]},
    {from: 24.85, to: 25.9, rect: card, pad: 8},
    {from: 26.4, to: 28, rect: [271, 2358, 625, 113]},
  ];
  const ip = toStage(view, inp[0], inp[1]);
  return (
    <AbsoluteFill>
      <Bg color="#E4F2EF" tape={C.blush} />
      <Phone start={start} shots={shots} view={view}><Spot start={start} view={view} keys={spots} /></Phone>
      <Banner start={start} n="3/5" problem="ขี้เกียจกรอกฟอร์ม" benefit="แปะลิงก์ กดส่ง จบ" flip={23.8} />
      {between(22.2, 22.75) && (
        <div style={{position: 'absolute', left: ip.x, top: ip.y - 150, translate: '-50% 0', scale: String(pop(f, a(22.2), 12, 300)), font: `600 48px/1.6 ${F.bold}`, color: C.white, background: C.ink, borderRadius: 22, padding: '0 40px', border: `5px solid ${C.white}`}}>วาง</div>
      )}
      <Paw start={start} path={[
        {t: 21.15, x: 940, y: 1250}, at(keys, start, 21.65, lk[0], lk[1]), stay(21.9, at(keys, start, 21.65, lk[0], lk[1])),
        at(keys, start, 22.3, inp[0] + 150, inp[1]), at(keys, start, 22.8, inp[0] + 150, inp[1]),
        at(keys, start, 23.6, sub[0], sub[1]), stay(23.9, at(keys, start, 23.6, sub[0], sub[1])), {t: 24.4, x: 1150, y: 1300},
      ]} taps={[21.72, 22.34, 23.72]} hide={24.4} />
      <Paw start={start} path={[{t: 25.9, x: 700, y: 1480}, at(keys, start, 26.08, sub[0], sub[1]), stay(26.4, at(keys, start, 26.08, sub[0], sub[1])), {t: 26.8, x: 1150, y: 1500}]} taps={[26.12]} hide={26.8} />
      <Meme start={start} at={25.0} out={25.9} x={540} y={1170} size={52} rot={-3} bg={C.mint}>เข้าตู้แล้ว ยังไม่ต้องกรอกอะไร</Meme>
      <Meme start={start} at={26.25} x={540} y={700} size={100} rot={-7} bg={C.white} sub="แปะลิงก์เดิมซ้ำ">ขยันผิดที่ 555</Meme>
      <RealTag />
    </AbsoluteFill>
  );
};

/** 29.0–35.3 · โหมดอ่านบท: แตะบรรทัดที่พูดแล้ว */
export const Read: React.FC = () => {
  const start = AT.read;
  const {f} = useAt(start);
  const keys: Key[] = [hold(29, 585, 1400), hold(29.55, 585, 1400), hold(29.551, 585, 1500), hold(30.25, 585, 1500), hold(30.251, 585, 1750), hold(33.75, 585, 1750, 1.015), hold(34.1, 585, 1840, 1.02), hold(35.3, 585, 1840, 1.02)];
  const view = cam(f, start, keys);
  const title = center(R.studio.title), big = center(R.read.big), shotBtn = center(R.read_big.shot);
  const L = [R.read_big.l0, R.read_big.l1, R.read_big.l2, R.read_big.l3].map(center);
  const tapT = [30.82, 31.32, 31.82, 32.32];
  const shots: Shot[] = [
    {t: 29, src: 'studio'}, {t: 29.56, src: 'read', mode: 'push'}, {t: 30.26, src: 'read_big', mode: 'fade'},
    ...tapT.map((t, i) => ({t: t + 0.03, src: `read_${i + 1}`})), {t: 33.76, src: 'shot_done', mode: 'fade' as const},
  ];
  const c = toStage(view, ...center(R.read_4.count));
  return (
    <AbsoluteFill>
      <Bg color="#FCEBDD" tape={C.mint} />
      <Phone start={start} shots={shots} view={view}>
        <Spot start={start} view={view} keys={[{from: 32.55, to: 33.35, rect: R.read_4.count, pad: 14}, {from: 33.9, to: 35.3, rect: [342, 2358, 484, 113]}]} />
      </Phone>
      <Banner start={start} n="4/5" problem="จำบทไม่ได้" benefit="พูดไป แตะไป ไม่หลงบท" flip={32.4} />
      <Paw start={start} path={[
        {t: 29.1, x: 940, y: 1500}, at(keys, start, 29.46, title[0], title[1]), stay(29.65, at(keys, start, 29.46, title[0], title[1])),
        at(keys, start, 30.15, big[0], big[1]), stay(30.4, at(keys, start, 30.15, big[0], big[1])),
        ...tapT.flatMap((t, i) => [at(keys, start, t - 0.06, L[i][0] + 200, L[i][1]), at(keys, start, t + 0.18, L[i][0] + 200, L[i][1])]),
        at(keys, start, 33.62, shotBtn[0], shotBtn[1]), stay(33.9, at(keys, start, 33.62, shotBtn[0], shotBtn[1])), {t: 34.4, x: 1150, y: 1500},
      ]} taps={[29.52, 30.22, ...tapT, 33.72]} hide={34.4} />
      <Meme start={start} at={32.6} out={33.35} x={620} y={c.y + 110} size={56} rot={-4} bg={C.butter} sub="ก่อนหน้านี้: ถ่ายแล้วมั้ง?">ครบ 4/4 ของจริง</Meme>
      <Meme start={start} at={34.15} x={540} y={760} size={62} rot={-4} bg={C.blush}>{'ถ่ายเสร็จ\nกดทีเดียว'}</Meme>
      <RealTag />
    </AbsoluteFill>
  );
};

/** 35.3–40.6 · คลังข้อความตอบแบรนด์ */
export const Brand: React.FC = () => {
  const start = AT.brand;
  const {f} = useAt(start);
  const lib = center(R.brand.lib), sum = center(R.tpl.sum), sumOpen = center(R.tpl_open.sum), copy = center(R.tpl_open.copy);
  const y2 = 1400 - (sum[1] - sumOpen[1]);
  const keys: Key[] = [hold(35.3, 585, 1040), hold(36.3, 585, 1040), hold(36.301, 585, 1400), hold(37.66, 585, 1400), hold(37.661, 585, y2), hold(38.3, 585, 1150), hold(39.3, 585, 1150), hold(39.85, 585, 1900), hold(40.6, 585, 1900)];
  const view = cam(f, start, keys);
  const shots: Shot[] = [{t: 35.3, src: 'brand'}, {t: 36.3, src: 'tpl', mode: 'push'}, {t: 37.66, src: 'tpl_open', mode: 'fade'}, {t: 39.28, src: 'tpl_copied'}];
  return (
    <AbsoluteFill>
      <Bg color="#F0ECF6" tape={C.butter} />
      <Phone start={start} shots={shots} view={view}>
        <Spot start={start} view={view} keys={[{from: 38.35, to: 39.0, rect: R.tpl_open.text, pad: 12}, {from: 39.9, to: 40.6, rect: [355, 2358, 460, 113]}]} />
      </Phone>
      <Banner start={start} n="5/5" problem="เขินจะทวงเงิน" benefit="ก๊อป แก้ ส่ง" flip={39.3} />
      <Paw start={start} path={[
        {t: 35.6, x: 940, y: 1500}, at(keys, start, 36.15, lib[0], lib[1]), stay(36.35, at(keys, start, 36.15, lib[0], lib[1])),
        at(keys, start, 37.55, sum[0] + 120, sum[1]), stay(37.75, at(keys, start, 37.55, sum[0] + 120, sum[1])),
        at(keys, start, 39.12, copy[0], copy[1]), stay(39.3, at(keys, start, 39.12, copy[0], copy[1])), {t: 39.75, x: 1150, y: 1200},
      ]} taps={[36.22, 37.62, 39.22]} hide={39.75} />
      <Meme start={start} at={39.95} x={540} y={780} size={68} rot={-5} bg={C.white}>{'เขินได้\nแต่เงินต้องได้'}</Meme>
      <RealTag />
    </AbsoluteFill>
  );
};
