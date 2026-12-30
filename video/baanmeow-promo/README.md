# บ้านเหมียว · คลิปโปรโมท TikTok (Remotion)

```bash
npm install
npm run studio    # พรีวิวและเลื่อนดูทีละเฟรม
npm run vo        # สร้างเสียงพากย์ guide จากบทใน content.ts (pip install edge-tts)
npm run audio     # สร้างเพลง/SFX และหาไฟล์พากย์ใน public/vo
npm run render    # → out/baanmeow-promo.mp4 (ต้องมี ffmpeg)
npm run capture   # แคปหน้าจอใหม่จากเดโม: DEMO_DIR=/path/to/baanmeow-demo npm run capture (ต้องมี playwright)
```
ถ้าใช้ Chrome ที่ติดตั้งไว้เอง: `CHROME_PATH=/path/to/chrome-headless-shell npm run render`

## แก้ตรงไหน

| อยากแก้ | ไฟล์ |
|---|---|
| หัวข้อ ซับ บทพูด ความยาวฉาก คิว SFX ลิงก์ท้ายคลิป | `src/content.ts` |
| สี ฟอนต์ | `src/theme.ts`, `src/fonts.ts` |
| ภาพของฉากใดฉากหนึ่ง | `src/scenes/S1…S8*.tsx` |
| ทรานสิชันระหว่างฉาก | `src/Main.tsx` |
| สติกเกอร์ ซับ ลูกศร กล่อง | `src/components/ui.tsx` |
| เพลง/เสียง | `scripts/make_audio.py` |
| เสียงพากย์ guide | แก้ `vo` และ `caps` ใน `src/content.ts` แล้ว `npm run vo && npm run audio && npm run render` |

คิวภาพส่วนใหญ่ในไฟล์ฉากเป็นวินาทีคงที่ และเพลงยาว 35 วิ (`DUR` ใน `make_audio.py`) ถ้าเปลี่ยนความยาวฉาก ต้องตรวจสองที่นี้ด้วย

- `public/img` ตัวละคร/ของในบ้าน คัดจาก `baanmeow-demo` (ไม่ดัดแปลง)
- `public/screens` `public/footage` แคปจากเดโมจริง (ข้อมูลตัวอย่าง)
- เอกสาร: `docs/STORYBOARD.md`, `docs/VO-SCRIPT.md`
- ไลเซนส์ Remotion: ใช้ฟรีสำหรับบุคคล/ทีมเล็ก ดู remotion.dev/license ก่อนใช้ในบริษัท
