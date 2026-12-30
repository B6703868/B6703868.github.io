import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, rnd, s, squash, tw, EASE} from '../components/anim';
import {Kinetic, Paper, Parcel, Sparkle, Sticker} from '../components/ui';
import {Meme, Sprite, useAt} from './ui';
import {AT} from './timeline';

/** 0–3.2 · สารภาพ → แผ่นเสียงสะดุด → ซูมกระแทก "ความขี้เกียจ" */
export const Hook: React.FC = () => {
  const {f, a, after} = useAt(AT.hook);
  const stopped = after(1.2);
  const punch = after(2.28) ? tw(f, a(2.28), a(2.28) + 7, 0, 1, EASE.out) : 0;
  const shake = after(2.28) && f < a(2.28) + 22 ? Math.sin(f * 2.3) * 14 * (1 - (f - a(2.28)) / 22) : 0;
  const zoom = stopped ? tw(f, a(1.2), a(1.2) + 8, 1, 1.12) + punch * 0.3 : 1 + f * 0.0004;
  const yawn = f < a(0.45) ? 'girl_yawn_sleepy' : 'girl_yawn_full';
  return (
    <AbsoluteFill style={{translate: `${shake}px 0`}}>
      <Paper color={stopped ? '#E7D4D0' : '#FBF1DC'} drift={!stopped} />
      <AbsoluteFill style={{rotate: `${stopped ? 0 : f * 0.15}deg`, scale: '2.4', opacity: punch * 0.7, background: `repeating-conic-gradient(from 0deg at 50% 62%, ${C.blush} 0 6deg, transparent 6deg 15deg)`}} />
      <AbsoluteFill style={{scale: String(zoom), transformOrigin: '50% 60%'}}>
        <Sprite name={stopped ? 'girl_face_sad' : yawn} w={stopped ? 660 : 690} x={540} y={stopped ? 700 : 740}
          style={{filter: 'drop-shadow(10px 0 0 white) drop-shadow(-10px 0 0 white) drop-shadow(0 -10px 0 white) drop-shadow(0 22px 24px rgba(94,58,40,.3))'}} />
      </AbsoluteFill>
      {!stopped && (
        <>
          <Sticker x={540} y={210} at={-60} size={46} rot={-4} bg={C.mint}>นายหน้า TikTok</Sticker>
          <Kinetic words={['สารภาพนะ…']} y={350} size={150} at={-60} font={F.cute} weight={700} stroke={28} />
          <Sticker x={850} y={860} at={a(0.5)} size={40} rot={10} bg={C.white}>หาวววว</Sticker>
        </>
      )}
      {stopped && (
        <>
          {/* กรอบหยุดภาพ */}
          <AbsoluteFill style={{boxShadow: 'inset 0 0 0 18px #FFFDF9, inset 0 0 180px rgba(94,58,40,.35)'}} />
          <div style={{position: 'absolute', left: 70, top: 90, display: 'flex', gap: 12}}>{[0, 1].map((i) => <div key={i} style={{width: 24, height: 76, borderRadius: 8, background: C.ink, border: `4px solid ${C.white}`}} />)}</div>
          {after(1.4) && <Kinetic words={['เว็บนี้', 'เกิดจาก']} y={190} size={100} at={a(1.4)} stagger={10} from="pop" font={F.cute} weight={700} />}
          <Meme start={AT.hook} at={2.28} x={540} y={370} size={128} rot={-5} bg={C.ink} color={C.white}>ความขี้เกียจ</Meme>
          {after(2.65) && (
            <div style={{position: 'absolute', left: 800, top: 610, translate: '-50% 0', rotate: '12deg', scale: String(2.2 - 1.2 * tw(f, a(2.65), a(2.65) + 6, 0, 1)), font: `700 62px/1.4 ${F.cute}`, color: '#C0436A', border: '9px double #C0436A', borderRadius: 20, padding: '0 30px', background: 'rgba(255,253,249,.92)'}}>ล้วน ๆ 100%</div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};

const Bubble: React.FC<{at: number; y: number; left: boolean; text: string}> = ({at, y, left, text}) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 11, 240);
  if (!p) return null;
  return (
    <div style={{position: 'absolute', left: left ? 60 : undefined, right: left ? undefined : 60, top: y, scale: String(p), transformOrigin: left ? '0 100%' : '100% 100%', background: left ? C.white : C.mint, border: `5px solid ${C.brown}`, borderRadius: 40, padding: '10px 34px', font: `600 38px/1.6 ${F.text}`, color: C.ink, whiteSpace: 'nowrap', boxShadow: '0 12px 20px rgba(94,58,40,.22)'}}>
      {text}
    </div>
  );
};

const Note: React.FC<{at: number; x: number; y: number; rot: number; bg: string; title: string; sub: string}> = ({at, x, y, rot, bg, title, sub}) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 10, 260);
  if (!p) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 400, translate: '-50% 0', rotate: `${rot}deg`, scale: String(1.7 - 0.7 * p), opacity: Math.min(1, p * 3), background: bg, padding: '22px 20px 18px', textAlign: 'center', border: `4px solid ${C.brown}`, boxShadow: '0 18px 24px rgba(94,58,40,.28)'}}>
      <div style={{font: `700 50px/1.5 ${F.cute}`, color: C.ink}}>{title}</div>
      <div style={{font: `600 30px/1.7 ${F.text}`, color: '#B23A5E'}}>{sub}</div>
    </div>
  );
};

/** 3.2–8.0 · ของ/ลิงก์/เดดไลน์ล้น → หน้าโหลดปลอม "ความจำเต็ม" */
export const Problem: React.FC = () => {
  const {f, a, after} = useAt(AT.problem);
  const stuck = after(6.25);
  const g = stuck ? a(6.25) : f; // หยุดภาพตอนเพลงตัด
  const jitter = after(5.1) && !stuck ? Math.sin(f * 1.9) * 5 : 0;
  const label = after(5.1) ? 'เดดไลน์เต็มหัว' : after(4.2) ? 'ลิงก์เต็มแชท' : 'ของเต็มห้อง';
  const labelAt = a(after(5.1) ? 5.1 : after(4.2) ? 4.2 : 3.28);
  const boxes = [[170, 1330, 300, 3.3], [880, 1350, 320, 3.45], [520, 1420, 280, 3.7], [300, 1150, 240, 3.95], [790, 1130, 250, 4.05], [90, 1100, 220, 4.15]];
  const pct = Math.min(3, Math.floor(tw(f, a(6.35), a(7.0), 0, 3.9, (n) => n)));
  const err = pop(f, a(7.3), 11, 260);
  // หมูสะดุ้งทุกครั้งที่กล่องกระแทกพื้น / หล่นใส่หัว
  const bonk = a(3.98);
  const hits = [a(3.3), a(3.45), a(3.7), bonk, a(4.15)].filter((h) => g >= h);
  const since = hits.length ? g - hits[hits.length - 1] : 999;
  const hard = hits.length > 0 && hits[hits.length - 1] === bonk;
  const duck = since < 20 ? (hard ? 0.13 : 0.06) * Math.sin((since / 20) * Math.PI) : 0;
  const lean = since < 24 ? Math.sin((since / 24) * Math.PI) * (hits.length % 2 ? 4 : -4) * (hard ? 1.6 : 1) : 0;
  const face = since < (hard ? 24 : 10) ? 'girl_face_blink' : 'girl_face_sad';
  const bk = tw(g, bonk, bonk + 34, 0, 1, (n) => n);
  return (
    <AbsoluteFill>
      <Paper color="#F3E3E0" />
      <AbsoluteFill style={{translate: `${jitter}px 0`, filter: stuck ? 'grayscale(1) brightness(.75)' : undefined}}>
        {boxes.map(([x, y, w, t], i) => {
          const at = a(t);
          if (g < at - 14) return null;
          const fall = tw(g, at - 14, at, -1500, 0, EASE.in);
          const [sx, sy] = squash(g, at, 0.2);
          return <div key={i} style={{position: 'absolute', left: x - w / 2, top: y - w * 0.43, width: w, translate: `0 ${fall}px`, scale: `${sx} ${sy}`, rotate: `${(rnd(i) - 0.5) * 22}deg`, transformOrigin: '50% 100%'}}><Parcel w={w} tape={i % 2 ? C.mint : C.blush} /></div>;
        })}
        <div style={{position: 'absolute', left: 390, top: 1482, width: 300, height: 40, borderRadius: '50%', background: 'rgba(94,58,40,.22)', filter: 'blur(9px)'}} />
        <Sprite name={face} w={430} x={540} y={830} style={{scale: `${1 + duck * 0.5} ${1 - duck}`, rotate: `${lean + jitter * 0.4}deg`, transformOrigin: '50% 96%'}} />
        {g >= bonk - 16 && bk < 1 && (
          <div style={{position: 'absolute', left: 465 + 340 * bk, top: g < bonk ? tw(g, bonk - 16, bonk, -180, 718, EASE.in) : 718 - 280 * Math.sin(Math.PI * Math.min(1, bk * 1.1)) + 900 * bk * bk, rotate: `${bk * 320}deg`}}>
            <Parcel w={150} tape={C.butter} />
          </div>
        )}
        {after(4.2) && (
          <>
            <Bubble at={a(4.2)} y={470} left text="ลิงก์สินค้า vt.tiktok.com/…" />
            <Bubble at={a(4.45)} y={590} left={false} text="อันนี้ด้วย s.shopee.co.th/…" />
            <Bubble at={a(4.7)} y={710} left text="พี่ขา ลิงก์เมื่อวานล่ะคะ" />
          </>
        )}
        <Note at={a(5.1)} x={220} y={850} rot={-9} bg={C.butter} title="ส่งดราฟต์!" sub="อีก 3 วัน" />
        <Note at={a(5.4)} x={862} y={900} rot={8} bg={C.blush} title="ต้องโพสต์" sub="ภายใน 4 วัน" />
        <Note at={a(5.7)} x={540} y={1345} rot={-3} bg={C.mint} title="ถ่ายรึยังนะ" sub="ถ่ายแล้วมั้ง" />
      </AbsoluteFill>
      {!stuck && <Kinetic key={label} words={[label]} y={180} size={124} at={labelAt} from="pop" font={F.cute} weight={700} stroke={28} />}
      {stuck && (
        <>
          <div style={{position: 'absolute', left: 140, top: 430, width: 800, background: C.white, border: `7px solid ${C.brown}`, borderRadius: 44, padding: '36px 50px 44px', textAlign: 'center', boxShadow: '0 30px 50px rgba(52,30,18,.45)', scale: String(pop(f, a(6.3), 12, 240))}}>
            <div style={{font: `600 60px/1.6 ${F.bold}`, color: C.ink}}>กำลังจำ…</div>
            <div style={{height: 46, borderRadius: 99, border: `5px solid ${C.brown}`, overflow: 'hidden', background: C.cream}}><div style={{width: `${3 + pct * 2}%`, height: '100%', background: C.accent}} /></div>
            <div style={{font: `600 44px/2 ${F.text}`, color: C.brown}}>{pct}% · เหลืออีก 999 ปี</div>
          </div>
          {err > 0 && (
            <div style={{position: 'absolute', left: 90, top: 440, width: 900, background: '#FFF1F3', border: '8px solid #B23A5E', borderRadius: 44, padding: '30px 40px 40px', textAlign: 'center', boxShadow: '0 34px 60px rgba(52,30,18,.5)', scale: String(1.6 - 0.6 * err), rotate: '-2deg'}}>
              <div style={{font: `700 92px/1.5 ${F.cute}`, color: '#B23A5E'}}>สมองเต็มแล้วค่ะ</div>
              <div style={{display: 'flex', gap: 30, justifyContent: 'center', marginTop: 10}}>
                {['เดี๋ยวทำ', '(ไม่ทำ)'].map((t, i) => <div key={t} style={{font: `600 46px/1.8 ${F.bold}`, color: i ? C.white : C.ink, background: i ? C.accent : C.white, border: `5px solid ${C.brown}`, borderRadius: 99, padding: '0 46px'}}>{t}</div>)}
              </div>
            </div>
          )}
        </>
      )}
      {after(6.0) === false && [0, 1, 2].map((i) => <Sparkle key={i} x={140 + i * 390} y={380} size={44} at={a(3.4 + i * 0.2)} seed={i} />)}
    </AbsoluteFill>
  );
};
