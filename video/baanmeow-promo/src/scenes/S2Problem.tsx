import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, s, tw, EASE} from '../components/anim';
import {Captions, Doodle, Kinetic, Paper, Parcel, Sticker, Tape, circlePath} from '../components/ui';
import {LABELS, sceneOf} from '../content';

const Fly: React.FC<{at: number; from: [number, number]; to: [number, number]; rot: number; children: React.ReactNode}> = ({at, from, to, rot, children}) => {
  const f = useCurrentFrame();
  const p = pop(f, s(at), 13, 120);
  if (!p) return null;
  return (
    <div style={{position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p + float(f, to[0], 9, 16), translate: '-50% -50%', rotate: `${rot + (1 - p) * 120}deg`}}>{children}</div>
  );
};

const Note: React.FC<{text: string; bg: string; w?: number}> = ({text, bg, w = 390}) => (
  <div style={{width: w, padding: '42px 8px 28px', background: bg, font: `700 46px/1.5 ${F.cute}`, color: C.ink, textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 18px 26px rgba(94,58,40,.24)', clipPath: 'polygon(0 0,100% 0,100% 90%,92% 100%,0 100%)', position: 'relative'}}>
    <div style={{position: 'absolute', left: w / 2 - 70, top: -6, width: 140, height: 40, background: 'rgba(255,255,255,.7)', rotate: '-3deg'}} />
    {text}
  </div>
);

export const S2Problem: React.FC = () => {
  const f = useCurrentFrame();
  const sc = sceneOf('problem');
  // ตัดเร็วขึ้นเรื่อย ๆ: กล้องกระโดดเป็นจังหวะถี่ขึ้น
  const cuts = [1.3, 2.5, 2.9, 3.25, 3.5, 3.72];
  const n = cuts.filter((c) => f >= s(c)).length;
  const punch = [1, 1.035, 0.99, 1.05, 1.01, 1.055, 1.03][n];
  const tilt = [0, -0.8, 0.7, -1.2, 1.1, -1.4, 1.2][n];
  return (
    <AbsoluteFill>
      <Paper color={C.rose} />
      <AbsoluteFill style={{scale: String(punch), rotate: `${tilt}deg`}}>
        {/* เส้นยุ่ง ๆ อยู่ชั้นล่างและอยู่ตามขอบ จึงไม่บังข้อความบนโน้ต */}
        {([[500, 462], [40, 735], [925, 745], [965, 990], [30, 1385], [880, 1390], [975, 1165]] as const).map(([x, y], i) => (
          <Doodle key={i} at={s(1.9 + i * 0.22)} dur={14} color={i % 2 ? C.brown : C.accent} width={8}
            d={`M ${x} ${y} c 45 -55 65 45 20 35 s -10 -75 50 -40 s 5 65 60 20`} />
        ))}
        <Fly at={0.1} from={[-300, 300]} to={[290, 630]} rot={-6}><Note text={LABELS.notes[0]} bg="#FFF3C9" /></Fly>
        <Fly at={0.35} from={[1400, 500]} to={[800, 880]} rot={7}><Parcel w={320} tape={C.mint} /></Fly>
        <Fly at={0.55} from={[500, -300]} to={[790, 625]} rot={5}><Note text="ยังไม่รีวิว!" bg={C.white} w={320} /></Fly>
        <Fly at={1.3} from={[-300, 1500]} to={[290, 845]} rot={4}><Note text={LABELS.notes[1]} bg={C.mint} /></Fly>
        <Fly at={1.5} from={[1400, 1500]} to={[800, 1120]} rot={-5}>
          <div style={{width: 350, background: C.white, border: `6px solid ${C.brown}`, borderRadius: 28, overflow: 'hidden', boxShadow: '0 18px 26px rgba(94,58,40,.24)'}}>
            <div style={{background: C.accent, color: C.white, font: `600 40px/1.7 ${F.bold}`, textAlign: 'center'}}>ปฏิทิน</div>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 9, padding: 18}}>
              {Array.from({length: 20}, (_, i) => <div key={i} style={{height: 42, borderRadius: 10, background: [3, 7, 8, 14, 17].includes(i) ? C.blush : C.cream, border: `3px solid ${C.rose}`}} />)}
            </div>
          </div>
        </Fly>
        <Fly at={2.5} from={[540, 2100]} to={[325, 1065]} rot={-3}><Note text={LABELS.notes[2]} bg={C.blush} w={450} /></Fly>
        <Fly at={2.85} from={[-200, 800]} to={[250, 1300]} rot={-6}><Note text={LABELS.notes[3]} bg={C.butter} w={400} /></Fly>
        <Fly at={3.2} from={[1300, 1600]} to={[665, 1335]} rot={5}><Note text={LABELS.notes[4]} bg={C.white} w={370} /></Fly>
        {([[150, 395], [930, 405], [1000, 790], [548, 610]] as const).map(([x, y], i) => (
          <Kinetic key={i} words={['?']} x={x} y={y} size={104 + i * 8} at={s(2.55 + i * 0.3)} from="spin" colors={[i % 2 ? C.accent : C.brown]} />
        ))}
        <Doodle d={circlePath(325, 1065, 285, 122)} at={s(3.05)} color={C.accent} width={12} />
      </AbsoluteFill>
      <Tape x={120} y={160} rot={-32} at={4} />
      <Tape x={960} y={175} rot={30} color={C.butter} at={8} />
      <Kinetic words={[sc.head[0]]} y={175} size={150} at={s(0.15)} from="pop" colors={[C.ink]} />
      <Sticker x={540} y={392} at={s(0.5)} size={38} rot={3} font={F.serif}>{sc.kicker}</Sticker>
      <AbsoluteFill style={{background: C.white, opacity: cuts.reduce((a, c) => (f >= s(c) && f < s(c) + 3 ? 0.22 : a), 0)}} />
      <AbsoluteFill style={{translate: `0 ${tw(f, 0, 12, 40, 0, EASE.out)}px`}}><Captions caps={sc.caps} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
