# บ้านเหมียว · คลิปโปรโมท TikTok (Remotion)

```bash
npm install
npm run studio    # พรีวิวและเลื่อนดูทีละเฟรม
# V1 มีเสียง guide (ปิดได้ด้วย --remux → ไฟล์ -novo) · V2 ปิดเสียงพากย์ (เปิดด้วย VOICE = true ใน src/v2/timeline.ts)
node scripts/render.mjs --remux        # แก้แต่เสียง: ประกบเสียงใหม่กับภาพเดิม (เติม --v2 สำหรับ V2)
npm run vo        # สร้างเสียงพากย์ guide จากบทใน src/voice.json (pip install edge-tts)
npm run audio     # สร้างเพลง/SFX และหาไฟล์พากย์ใน public/vo
npm run render    # V1 Enhanced → out/baanmeow-promo-v1-enhanced.mp4 (ต้องมี ffmpeg)
npm run render:v2 # V2 → out/baanmeow-promo-v2.mp4 (บทและสตอรี่บอร์ด: docs/V2.md)
npm run capture   # แคปหน้าจอใหม่จากเดโม: DEMO_DIR=/path/to/baanmeow-demo npm run capture (ต้องมี playwright)
```
ถ้าใช้ Chrome ที่ติดตั้งไว้เอง: `CHROME_PATH=/path/to/chrome-headless-shell npm run render`

## แก้ตรงไหน

| อยากแก้ | ไฟล์ |
|---|---|
| หัวข้อ ซับ บทพูด ความยาวฉาก คิว SFX ลิงก์ท้ายคลิป | `src/content.ts` |
| สี ฟอนต์ | `src/theme.ts`, `src/fonts.ts` |
| ภาพของฉากใดฉากหนึ่ง | `src/scenes/S1…S8*.tsx`, `SMoney.tsx`, `SRank.tsx`, `SBrand.tsx` |
| ทรานสิชันระหว่างฉาก | `src/Main.tsx` |
| สติกเกอร์ ซับ ลูกศร กล่อง | `src/components/ui.tsx` |
| เพลง/เสียง | `scripts/make_audio.py` |
| เสียงพากย์ guide | แก้ `src/voice.json` และ `caps` ใน `src/content.ts` แล้ว `npm run vo && npm run audio && npm run render` |

คิวภาพในไฟล์ฉากเป็นวินาทีคงที่ ถ้าเปลี่ยนความยาวฉากใน `content.ts` ต้องตรวจคิวในไฟล์ฉากด้วย (เพลงอ่านความยาวจาก `content.ts` เอง)

## สคริปต์เตรียมภาพ

- `python3 scripts/make_pet.py` สร้างเฟรมท่าลูบหัวแมว (`public/pet`, `src/pet.json`) จากสไปรต์เดิม
- `python3 scripts/make_screens.py` จัดแนวภาพหน้าจอหลังกดปุ่มให้ตรงกับก่อนกด

- `scripts/capture_rec.cjs` แคปฉากกระปุก คลิปทำเงิน ตู้จดหมาย จาก "บ้านเหมียว · หน้าอัดคลิป" (ข้อมูลสมมติ) → `public/rec`, `src/rec.json`
  ใช้สำเนาหน้าอัดคลิปในเครื่องกับฐานข้อมูลจำลองในหน่วยความจำ (`scripts/rec_harness.cjs`) ไม่เขียนกลับหน้าเว็บ ฐานข้อมูล หรือ Drive
  ต้องตั้ง `REC_DIR` `DEMO_DIR` `STATE_JSON` `XLSX` (ไฟล์เหล่านี้ไม่เก็บใน repo)
- `scripts/capture_counts.cjs` เฟรมตัวเลขนับขึ้นของฉากหน้าต่างโชว์ → `public/counts`
- `public/img` ตัวละคร/ของในบ้าน คัดจาก `baanmeow-demo` (ไม่ดัดแปลง)
- `public/screens` `public/footage` แคปจากเดโมจริง (ข้อมูลตัวอย่าง)
- เอกสาร: `docs/STORYBOARD.md`, `docs/VO-SCRIPT.md`
- ไลเซนส์ Remotion: ใช้ฟรีสำหรับบุคคล/ทีมเล็ก ดู remotion.dev/license ก่อนใช้ในบริษัท
