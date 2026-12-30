import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {float, pop, s, tw, EASE} from '../components/anim';
import {Captions, DemoTag, Doodle, Paper, Pic, Screen, SectionHead, Sparkle, Sticker, Tap, cam, circlePath, toStage, SW, type Key} from '../components/ui';
import {LABELS, SCENES} from '../content';

const KEYS: Key[] = [{t: 0, x: 585, y: 900, z: 1}, {t: 0.5, x: 585, y: 900, z: 1}, {t: 1.3, x: 585, y: 1700, z: 1.12}, {t: 2.4, x: 585, y: 1700, z: 1.12}, {t: 2.9, x: 700, y: 1560, z: 1.45}, {t: 3.35, x: 700, y: 1560, z: 1.45}, {t: 4.0, x: 585, y: 2250, z: 1.3}];

/** ชิ้นส่วนการ์ดจริง ตัดจากภาพหน้าจอแล้วเด้งลอยออกมา */
const Crop: React.FC<{src: string; r: [number, number, number, number]; w: number}> = ({src, r, w}) => {
  const k = w / r[2];
  return (
    <div style={{width: w, height: r[3] * k, overflow: 'hidden', borderRadius: 30, border: `6px solid ${C.brown}`, outline: `9px solid ${C.white}`, position: 'relative', boxShadow: '0 26px 40px rgba(94,58,40,.35)'}}>
      <Img src={staticFile(src)} style={{position: 'absolute', width: SW * k, left: -r[0] * k, top: -r[1] * k}} />
    </div>
  );
};

export const S5Studio: React.FC = () => {
  const f = useCurrentFrame();
  const sc = SCENES[4];
  const done = f >= s(3.2);
  const view = cam(f, KEYS);
  const enter = pop(f, 4, 14, 110);
  const check = toStage(view, 981, 1530);
  const cnt = [toStage(view, 459, 2370), toStage(view, 711, 2370)];
  const active = f < s(1.1) ? 0 : f < s(1.9) ? 1 : f < s(3.2) ? 2 : 3;
  return (
    <AbsoluteFill>
      <Paper color="#F6E9C9" grid="rgba(255,255,255,.65)" />
      <AbsoluteFill style={{scale: String(2.2 - 1.2 * enter), opacity: Math.min(1, enter * 2), translate: `0 ${float(f, 5, 5, 34)}px`}}>
        <Screen src="screens/studio.png" view={view} over={{src: 'screens/studio_done.png', opacity: 0}} />
      </AbsoluteFill>
      {done && (
        <>
          <Doodle d={circlePath(cnt[0].x, cnt[0].y, 120, 75)} at={s(3.9)} color={C.brown} />
          <Doodle d={circlePath(cnt[1].x, cnt[1].y, 120, 75)} at={s(4.1)} color={C.accent} />
          {f >= s(3.9) && <AbsoluteFill><Screen src="screens/studio_done.png" view={{x: 585, y: 2250, z: 1.3}} /></AbsoluteFill>}
          <Doodle d={circlePath(cnt[1].x, cnt[1].y, 125, 80)} at={s(4.0)} color={C.accent} width={13} />
          <Sticker x={700} y={cnt[1].y - 250} at={s(4.05)} size={48} rot={6} bg={C.blush}>รอตัด +1</Sticker>
        </>
      )}
      {/* การ์ดงานเด้งออกมาทีละใบ */}
      {f >= s(1.45) && f < s(2.7) && [0, 1].map((i) => {
        const p = pop(f, s(1.5 + i * 0.3), 10, 150);
        return (
          <div key={i} style={{position: 'absolute', left: 110 + i * 130, top: 640 + i * 350, rotate: `${i ? 5 : -5}deg`, scale: String(p * tw(f, s(2.5), s(2.7), 1, 0, EASE.in)), translate: `0 ${float(f, i, 9, 16)}px`}}>
            <Crop src="screens/studio.png" r={i ? [78, 1968, 1014, 300] : [78, 1428, 1014, 507]} w={730} />
          </div>
        );
      })}
      <Tap x={check.x} y={check.y} at={s(3.18)} />
      <Doodle d={circlePath(check.x, check.y, 80 * check.k, 80 * check.k)} at={s(2.8)} out={s(3.3)} width={11} />
      {done && f < s(3.9) && [0, 1, 2, 3, 4, 5].map((i) => <Sparkle key={i} x={check.x + Math.cos(i) * 150} y={check.y + Math.sin(i) * 150} size={80} at={s(3.2) + i * 2} seed={i} />)}
      {done && f < s(3.9) && <Sticker x={430} y={check.y - 230} at={s(3.25)} size={58} rot={-8} bg={C.mint}>{LABELS.studioSteps[3]}</Sticker>}
      {/* แถบขั้นตอน */}
      <div style={{position: 'absolute', left: 540, top: 1292, translate: '-50% 0', display: 'flex', gap: 22, alignItems: 'center'}}>
        {LABELS.studioSteps.slice(0, 3).map((t, i) => {
          const p = pop(f, s([0.25, 1.1, 1.9][i]), 9, 200);
          const on = active === i;
          return <div key={t} style={{font: `700 46px/1.5 ${F.cute}`, padding: '6px 34px', borderRadius: 99, border: `5px solid ${C.brown}`, background: on ? C.accent : C.white, color: on ? C.white : C.ink, scale: String(p * (on ? 1.14 : 1)), translate: `0 ${on ? -16 : 0}px`, boxShadow: '0 12px 0 rgba(94,58,40,.18)', whiteSpace: 'nowrap'}}>{t}</div>;
        })}
      </div>
      <Pic src={f % 44 < 22 ? 'img/staff_fox_moods_happy_a.webp' : 'img/staff_fox_moods_happy_b.webp'} w={235} x={945} y={440 + (1 - pop(f, s(0.6), 10, 150)) * -700} rot={float(f, 7, 5, 13) + 6} />
      <SectionHead title={sc.head[0]} sub={sc.head[1]} kicker={sc.kicker} icon="ic_clapper" color={C.blush} />
      <Captions caps={sc.caps} />
      <DemoTag text={LABELS.demo} />
    </AbsoluteFill>
  );
};
