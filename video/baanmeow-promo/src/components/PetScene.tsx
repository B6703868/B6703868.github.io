/** ฉากลูบแมวจริง: หมูย่อตัวเอื้อมมือ · ไมโลเดินมานั่งใต้ฝ่ามือ · มือลูบบนกระหม่อมทุกเฟรม
 *  เฟรมแขน/หัวแมวสร้างไว้ล่วงหน้าด้วย scripts/make_pet.py (ตัวละครไม่ถูกเขย่าทั้งตัว) */
import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import pet from '../pet.json';
import {C} from '../theme';
import {pop, rnd, squash, tw, EASE} from './anim';
import {Heart} from './ui';

const CAT_K = 0.52, CAT_X = 172, CAT_BOTTOM = 368; // ต้องตรงกับ make_pet.py (หน่วย px สไปรต์หมู)

export const PetScene: React.FC<{
  x: number; y: number; k: number;          // มุมซ้ายบนของแคนวาส และอัตราขยาย
  walkFrom: number; arrive: number;         // เฟรมที่แมวเริ่มเดิน / มานั่งถึง
}> = ({x, y, k, walkFrom, arrive}) => {
  const f = useCurrentFrame();
  const t = Math.max(0, Math.floor((f - arrive) / 2)); // ท่าลูบเล่นที่ 30fps
  const sitting = f >= arrive;
  const id = !sitting ? 'i00' : t < pet.intro ? `i${String(t).padStart(2, '0')}` : `l${String((t - pet.intro) % pet.loop).padStart(2, '0')}`;
  const loopI = t >= pet.intro ? (t - pet.intro) % pet.loop : 0;
  const layer: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: pet.w * k, height: pet.h * k};
  const [sx, sy] = squash(f, arrive, 0.1);
  const catCx = CAT_X + 95 * CAT_K;
  const walkP = tw(f, walkFrom, arrive, 0, 1, (n) => n);
  const walkW = 214 * CAT_K * 1.15 * k;
  const walkX = (1080 - x + walkW * 0.6) + (catCx * k - (1080 - x + walkW * 0.6)) * walkP;
  const shadow = (cx: number, cy: number, w: number) => (
    <div style={{position: 'absolute', left: cx * k - (w * k) / 2, top: cy * k - 9 * k, width: w * k, height: 18 * k, borderRadius: '50%', background: 'rgba(94,58,40,.2)', filter: 'blur(8px)'}} />
  );
  // หัวใจเกิดที่จุดสัมผัส ลอยออกไปทางขวา (ด้านตรงข้ามกับใบหน้าหมู)
  const hearts = Array.from({length: 9}, (_, i) => {
    const born = arrive + pet.intro * 2 + 6 + i * 22;
    const a = (f - born) / 80;
    if (a < 0 || a >= 1) return null;
    const j = Math.floor((born - arrive) / 2 - pet.intro) % pet.loop;
    const [hx, hy] = pet.hand[Math.max(0, j)];
    const size = (13 + rnd(i) * 9) * k;
    return (
      <Heart key={i} size={size} color={i % 3 ? C.accent : C.blush} style={{position: 'absolute', left: (hx + 24 + a * (20 + rnd(i + 4) * 26)) * k - size / 2, top: (hy - 14 - a * 92) * k - size / 2, opacity: Math.min(1, a * 6) * (1 - a * a), scale: String(pop(f, born))}} />
    );
  });
  return (
    <div style={{position: 'absolute', left: x, top: y, width: pet.w * k, height: pet.h * k}} data-loop={loopI}>
      {shadow(92, 351, 150)}
      {sitting && shadow(catCx + 4, CAT_BOTTOM - 4, 92)}
      <Img src={staticFile('pet/g_base.webp')} style={layer} />
      {sitting ? (
        <div style={{...layer, scale: `${sx} ${sy}`, transformOrigin: `${catCx * k}px ${CAT_BOTTOM * k}px`}}>
          <Img src={staticFile(`pet/c_${id}.webp`)} style={layer} />
        </div>
      ) : (
        f >= walkFrom && (
          <>
            {shadow(walkX / k + 4, CAT_BOTTOM - 4, 90)}
            <Img src={staticFile(`img/cat_walk_se_walk_0${(Math.floor(f / 7) % 6) + 1}.webp`)} style={{position: 'absolute', left: walkX - walkW / 2, top: CAT_BOTTOM * k - (200 / 214) * walkW - Math.abs(Math.sin(f / 7)) * 8, width: walkW, scale: '-1 1'}} />
          </>
        )
      )}
      <Img src={staticFile(`pet/h_${id}.webp`)} style={layer} />
      {hearts}
    </div>
  );
};
