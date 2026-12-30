import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, rnd, s, squash, tw, EASE} from '../components/anim';
import {Captions, Heart, Kinetic, Paper, Pic, Sparkle, Sticker, Tap} from '../components/ui';
import {LABELS, SCENES} from '../content';
import {Room} from './S3Reveal';
import {S1Hook} from './S1Hook';

export const S8End: React.FC = () => {
  const f = useCurrentFrame();
  const sc = SCENES[7];
  const house = pop(f, 0, 12, 110);
  const [sx, sy] = squash(f, 10, 0.08);
  const cat = pop(f, s(1.9), 10, 160);
  const card = pop(f, s(1.5), 12, 150);
  const typed = LABELS.search.slice(0, Math.floor(tw(f, s(1.8), s(2.5), 0, LABELS.search.length, (n) => n)));
  const press = f >= s(2.75) && f < s(2.87) ? 0.9 : 1;
  // ปิดท้ายให้ต่อกับเฟรมแรก: ม่านกระดาษเลื่อนลง = เฟรม 0 ของฉาก Hook
  const loop = tw(f, s(5.45), s(6) - 1, 0, 1, EASE.inOut); // การ์ดลิงก์ค้างราว 3.8 วินาทีก่อนวนกลับ
  const waving = f > s(2.4) && Math.floor(f / 14) % 2 === 0;
  return (
    <AbsoluteFill>
      <Paper />
      <AbsoluteFill style={{rotate: `${f * 0.08}deg`, scale: '2.4', opacity: 0.35, background: `repeating-conic-gradient(from 0deg at 50% 50%, ${C.butter} 0 7deg, transparent 7deg 18deg)`}} />
      <Room w={1010} x={540} y={420} frame={f} style={{scale: `${house * sx} ${house * sy}`, filter: 'drop-shadow(0 30px 28px rgba(94,58,40,.28))'}} />
      <Kinetic words={['บ้าน', 'เหมียว']} y={150} size={180} at={s(0.35)} stagger={9} from="pop" colors={[C.ink, C.accent]} font={F.cute} weight={700} stroke={28} gap={0.04} />
      <Bow x={118} y={415} at={s(0.8)} rot={-16} />
      <Bow x={962} y={415} at={s(0.9)} rot={16} />
      <div style={{position: 'absolute', left: 540, top: 410, translate: `-50% ${float(f, 1, 5, 20)}px`, scale: String(pop(f, s(1.2), 10, 170)), display: 'flex', alignItems: 'center', gap: 14, background: C.white, border: `5px solid ${C.brown}`, borderRadius: 99, padding: '4px 40px', whiteSpace: 'nowrap', font: `700 52px/1.5 ${F.cute}`, color: C.ink}}>
        {sc.head[1]} <Heart size={52} />
      </div>
      {/* ไมโลโผล่มาโบกมือ นั่งบนขอบการ์ด */}
      <Pic src={waving ? 'img/cat_play_paw.webp' : f > s(2.4) ? 'img/cat_play_proud.webp' : 'img/cat_play_ready.webp'} w={330} x={745} y={815 + (1 - cat) * 420} rot={float(f, 4, 3, 12) - 3} style={{opacity: cat ? 1 : 0, filter: 'drop-shadow(7px 0 0 white) drop-shadow(-7px 0 0 white) drop-shadow(0 -7px 0 white) drop-shadow(0 14px 16px rgba(94,58,40,.3))'}} />
      {Array.from({length: 12}, (_, i) => <Sparkle key={i} x={60 + rnd(i + 20) * 960} y={i % 2 ? 60 + rnd(i + 33) * 90 : 560 + rnd(i + 33) * 620} size={42 + rnd(i) * 55} at={s(0.5 + rnd(i) * 1.2)} seed={i} color={i % 3 ? '#F4C95D' : C.accent} />)}
      {/* การ์ดค้นหา: ลิงก์ตัวใหญ่อยู่บน ปุ่มอยู่ล่าง อุ้งเท้าจึงไม่บังลิงก์ */}
      {card > 0 && (
        <div style={{position: 'absolute', left: 60, top: 1150 + (1 - card) * 800, width: 948, background: C.white, border: `6px solid ${C.brown}`, borderRadius: 44, padding: '14px 18px 20px', boxShadow: '0 20px 34px rgba(94,58,40,.28)', boxSizing: 'border-box'}}>
          <div style={{textAlign: 'center', font: `700 47px/1.8 ${F.text}`, color: C.ink, whiteSpace: 'nowrap', letterSpacing: -0.4}}>{LABELS.url}</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, background: C.cream, borderRadius: 99, border: `4px solid ${C.rose}`, padding: '2px 10px 2px 28px', margin: '0 40px'}}>
            <div style={{flex: 1, font: `700 44px/1.7 ${F.text}`, color: C.brown, whiteSpace: 'nowrap'}}>{typed}<span style={{opacity: f % 30 < 15 ? 1 : 0, color: C.accent}}>|</span></div>
            <div style={{background: C.accent, color: C.white, font: `600 38px/1.7 ${F.bold}`, borderRadius: 99, padding: '0 34px', scale: String(press)}}>ค้นหา</div>
          </div>
        </div>
      )}
      <Sticker x={300} y={1055} at={s(2.2)} size={48} rot={-6} bg={C.mint}>{LABELS.cta}</Sticker>
      <Tap x={870} y={1310} at={s(2.75)} />
      <Captions caps={sc.caps} y={1430} />
      {loop > 0 && (
        <AbsoluteFill style={{translate: `0 ${(loop - 1) * 1920}px`, boxShadow: '0 30px 50px rgba(94,58,40,.35)'}}>
          <Freeze frame={0}><S1Hook /></Freeze>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const Bow: React.FC<{x: number; y: number; at: number; rot: number}> = ({x, y, at, rot}) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 9, 200);
  return (
    <svg width={120} height={96} viewBox="0 0 100 80" style={{position: 'absolute', left: x - 60, top: y, scale: String(p), rotate: `${rot + float(f, x, 6, 14)}deg`, overflow: 'visible'}}>
      <path d="M50 36 C30 8 4 8 8 34 10 56 34 52 50 40 66 52 90 56 92 34 96 8 70 8 50 36Z M44 42 30 74 42 68 50 76 52 44Z M56 42 70 74 58 68 50 76Z" fill={C.blush} stroke={C.brown} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={50} cy={39} r={10} fill={C.accent} stroke={C.brown} strokeWidth={4} />
    </svg>
  );
};
