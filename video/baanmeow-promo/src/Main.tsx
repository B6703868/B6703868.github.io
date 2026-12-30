import React from 'react';
import {AbsoluteFill, Sequence, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {C, F} from './theme';
import {SCENES, SFX, startOf, VOICE} from './content';
import {rnd, s, tw, EASE} from './components/anim';
import {Parcel, PawShape} from './components/ui';
import voFiles from './vo.json';
import {S1Hook} from './scenes/S1Hook';
import {S2Problem} from './scenes/S2Problem';
import {S3Reveal} from './scenes/S3Reveal';
import {S4Product} from './scenes/S4Product';
import {S5Studio} from './scenes/S5Studio';
import {S6Tracking} from './scenes/S6Tracking';
import {SMoney} from './scenes/SMoney';
import {SRank} from './scenes/SRank';
import {SBrand} from './scenes/SBrand';
import {S7Warm} from './scenes/S7Warm';
import {S8End} from './scenes/S8End';

export const VIEWS: Record<string, React.FC> = {hook: S1Hook, problem: S2Problem, reveal: S3Reveal, product: S4Product, studio: S5Studio, tracking: S6Tracking, money: SMoney, rank: SRank, brand: SBrand, warm: S7Warm, end: S8End};

// ช่วงที่มีคนพูด (วินาทีรวมทั้งคลิป) · รวมช่วงที่เว้นสั้นกว่า 0.7 วิ เพลงจะได้ไม่วูบขึ้นลง
const SPEECH = voFiles
  .map((v) => [startOf(v.scene) + v.at, startOf(v.scene) + v.at + v.dur])
  .sort((a, b) => a[0] - b[0])
  .reduce<number[][]>((acc, [a, b]) => {
    const last = acc[acc.length - 1];
    if (last && a - last[1] < 0.7) last[1] = b;
    else acc.push([a, b]);
    return acc;
  }, []);
/** 0 = ไม่มีเสียงพูด, 1 = กำลังพูด · หรี่ก่อนพูด 0.25 วิ คืนใน 0.4 วิ */
const spoken = (sec: number) => Math.max(0, ...SPEECH.map(([a, b]) => Math.min(1 - (a - sec) / 0.25, 1 - (sec - b) / 0.4, 1)));

const T = 18; // ความยาวช่วงเปลี่ยนฉาก (เฟรม)

/** ฉากเข้า: วิธีเปลี่ยนต่างกันทุกรอยต่อ */
const Enter: React.FC<{kind: string; children: React.ReactNode}> = ({kind, children}) => {
  const f = useCurrentFrame();
  const p = tw(f, 0, T, 0, 1, EASE.inOut);
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (kind === 'product') return <AbsoluteFill style={{clipPath: `circle(${p * 1250}px at 50% 45%)`}}>{children}</AbsoluteFill>;
  if (kind === 'studio') {
    // กระดาษฉีก: ขอบหยักวิ่งจากล่างขึ้นบน
    const y = 2100 - p * 2250;
    const pts = Array.from({length: 25}, (_, i) => `${i * 45}px ${y + rnd(i) * 70 - 35 + (i - 12) * 6}px`);
    const edge = `polygon(${pts.join(',')}, 1080px 2200px, 0px 2200px)`;
    const lip = `polygon(${Array.from({length: 25}, (_, i) => `${i * 45}px ${y - 34 + rnd(i + 50) * 40 + (i - 12) * 6}px`).join(',')}, 1080px 2200px, 0px 2200px)`;
    return (
      <>
        <AbsoluteFill style={{clipPath: lip, background: C.white}} />
        <AbsoluteFill style={{clipPath: edge}}>{children}</AbsoluteFill>
      </>
    );
  }
  // พลิกหน้าสมุด (กระปุก → คลิปทำเงิน): ครึ่งหลังของการพลิก
  if (kind === 'rank') {
    const q = tw(f, T / 2, T, 0, 1);
    return <AbsoluteFill style={{opacity: f < T / 2 ? 0 : 1, transform: `perspective(2400px) rotateY(${(1 - q) * -90}deg)`}}>{children}</AbsoluteFill>;
  }
  // หล่นลงมาเหมือนจดหมายเข้าตู้ (คลิปทำเงิน → ตู้จดหมาย)
  if (kind === 'brand') return <AbsoluteFill style={{translate: `0 ${(p - 1) * 1920}px`, filter: 'drop-shadow(0 24px 30px rgba(94,58,40,.35))'}}>{children}</AbsoluteFill>;
  // ช่องหัวใจขยายออก (ตู้จดหมาย → ห้องแมว)
  if (kind === 'warm') {
    const k = p * 62;
    const heart = `M 540 ${960 + 30 * k} C ${540 - 55 * k} ${960 - 5 * k}, ${540 - 25 * k} ${960 - 45 * k}, 540 ${960 - 14 * k} C ${540 + 25 * k} ${960 - 45 * k}, ${540 + 55 * k} ${960 - 5 * k}, 540 ${960 + 30 * k} Z`;
    return <AbsoluteFill style={{clipPath: `path('${heart}')`}}>{children}</AbsoluteFill>;
  }
  if (kind === 'tracking') return <AbsoluteFill style={{translate: `${(1 - p) * 1080}px 0`, filter: `blur(${Math.sin(p * Math.PI) * 14}px)`}}>{children}</AbsoluteFill>;
  return <AbsoluteFill>{children}</AbsoluteFill>;
};

/** ฉากออก */
const Exit: React.FC<{kind: string; len: number; children: React.ReactNode}> = ({kind, len, children}) => {
  const f = useCurrentFrame();
  if (kind === 'studio') {
    const p = tw(f, len, len + T, 0, 1, EASE.inOut);
    return <AbsoluteFill style={{translate: `${-p * 1080}px 0`, filter: p > 0 && p < 1 ? `blur(${Math.sin(p * Math.PI) * 14}px)` : undefined}}>{children}</AbsoluteFill>;
  }
  if (kind === 'money') {
    const p = tw(f, len, len + T / 2, 0, 1, EASE.in);
    return <AbsoluteFill style={{opacity: p >= 1 ? 0 : 1, transform: p > 0 ? `perspective(2400px) rotateY(${p * 90}deg)` : undefined}}>{children}</AbsoluteFill>;
  }
  return <AbsoluteFill>{children}</AbsoluteFill>;
};

/** สติกเกอร์ลอก: S6 ถูกลอกจากมุมขวาล่าง เผย S7 */
const Peel: React.FC<{len: number; children: React.ReactNode}> = ({len, children}) => {
  const f = useCurrentFrame();
  const p = tw(f, len, len + 30, 0, 1, EASE.inOut);
  if (p <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (p >= 1) return null;
  const d = p * 3050; // เส้นพับ x + y = 3000 - d
  const k = 3000 - d;
  const clip = `polygon(0 0, ${k}px 0, 0 ${k}px)`;
  const fold = `polygon(${k}px 0, 0 ${k}px, ${Math.max(0, k - 330)}px ${Math.max(0, k - 330)}px)`;
  return (
    <>
      <AbsoluteFill style={{filter: 'drop-shadow(18px 18px 24px rgba(94,58,40,.45))'}}><AbsoluteFill style={{clipPath: clip}}>{children}</AbsoluteFill></AbsoluteFill>
      <AbsoluteFill style={{clipPath: fold, background: `linear-gradient(135deg, ${C.rose} 30%, ${C.white} 52%, ${C.rose})`}} />
    </>
  );
};

/** กล่องระเบิดออก (Hook → Problem) */
const Burst: React.FC = () => {
  const f = useCurrentFrame();
  const p = tw(f, 0, 30, 0, 1, (n) => n);
  return (
    <AbsoluteFill>
      {Array.from({length: 16}, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        const d = tw(p, 0, 1, 0, 1500, EASE.out);
        const big = tw(p, 0, 0.45, 0.3, 2.3) * tw(p, 0.6, 1, 1, 0.5);
        return (
          <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * d * (0.6 + rnd(i) * 0.5) - 150, top: 960 + Math.sin(a) * d * (0.8 + rnd(i + 2) * 0.5) - 130, rotate: `${p * 400 * (rnd(i) - 0.5)}deg`, scale: String(big), opacity: tw(p, 0.75, 1, 1, 0)}}>
            <Parcel w={300} tape={[C.blush, C.mint, C.butter][i % 3]} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** กระดาษโน้ตปลิวมาปิดกล้อง (Warm → End) */
const NoteWipe: React.FC = () => {
  const f = useCurrentFrame();
  const inn = tw(f, 0, 20, 0, 1, EASE.in);
  const out = tw(f, 24, 46, 0, 1, EASE.out);
  return (
    <div style={{position: 'absolute', left: 540 - 800 + (1 - inn) * 1500 - out * 1900, top: 960 - 1200 + (1 - inn) * -900 + out * 700, width: 1600, height: 2400, background: '#FFF3C9', rotate: `${(1 - inn) * 60 - out * 45 + 3}deg`, scale: String(0.2 + 0.8 * inn), boxShadow: '0 40px 80px rgba(94,58,40,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
      <svg width={420} height={420} viewBox="-120 -100 240 270"><PawShape /></svg>
      <div style={{font: `700 92px/1.6 ${F.cute}`, color: C.ink}}>พักงาน แป๊บ!</div>
    </div>
  );
};

export const Main: React.FC = () => {
  // remux แบบไม่มีเสียงพูดยังหรี่เพลงตรงจังหวะเดิม เพื่อให้พากเองทับได้เลย
  const voice = VOICE && !(getInputProps() as {noVoice?: boolean}).noVoice;
  return (
    <AbsoluteFill style={{background: C.cream}}>
      {SCENES.map((sc, i) => {
        const View = VIEWS[sc.id];
        const len = s(sc.seconds);
        const tail = sc.id === 'tracking' ? 30 : i < SCENES.length - 1 ? T : 0;
        const body = <Enter kind={sc.id}><View /></Enter>;
        return (
          <Sequence key={sc.id} from={s(startOf(sc.id))} durationInFrames={len + tail} name={`${i + 1}. ${sc.id}`} style={{zIndex: sc.id === 'tracking' ? 2 : 1}}>
            {sc.id === 'tracking' ? <Peel len={len}>{body}</Peel> : <Exit kind={sc.id} len={len}>{body}</Exit>}
          </Sequence>
        );
      })}
      <Sequence from={s(startOf('problem')) - 14} durationInFrames={34} name="burst" style={{zIndex: 5}}><Burst /></Sequence>
      <Sequence from={s(startOf('end')) - 20} durationInFrames={48} name="note wipe" style={{zIndex: 5}}><NoteWipe /></Sequence>

      {/* เสียง · เพลง เสียงประกอบ และเสียงแมว หรี่ลงระหว่างพูด (ducking) */}
      <Audio src={staticFile('audio/music.wav')} volume={(f) => 0.55 - 0.42 * spoken(f / 60)} />
      {SFX.map(([scene, at, name, vol], i) => {
        const t = startOf(scene) + at;
        const duck = name === 'meow' || name === 'purr' ? 0.88 : 0.74;
        return (
          <Sequence key={i} from={s(t)} name={`sfx ${name}`} showInTimeline={false}>
            <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={(f) => vol * 0.75 * (1 - duck * spoken(t + f / 60))} />
          </Sequence>
        );
      })}
      {voice && voFiles.map((v) => (
        <Sequence key={v.id} from={s(startOf(v.scene) + v.at)} name={`vo ${v.id}`}>
          <Audio src={staticFile(v.file)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
