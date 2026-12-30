// ★★★ แก้ข้อความ + จังหวะเวลา ได้ที่ไฟล์นี้ไฟล์เดียว ★★★
// เวลาเป็น "วินาที นับจากต้นฉากนั้น" · แก้แล้วกด Render ใหม่ได้เลย ไม่ต้องแตะโค้ดฉาก
// บทพูดและเวลาเริ่มพูดอยู่ที่ src/voice.json · แก้แล้วรัน `python3 scripts/make_guide_vo.py` แล้วปรับซับ (caps) ให้ตรง

export const FPS = 60;
export const BPM = 120; // 1 บีต = 30 เฟรม

export type Cap = [start: number, end: number, text: string];
export type SceneDef = {
  id: string;
  seconds: number;
  head: string[]; // ชั้นบน: หัวข้อสั้น (1–2 บรรทัด)
  kicker: string; // ป้ายเล็กภาษาอังกฤษ/คำตกแต่ง
  vo: string; // บทพูดเต็ม (ใช้ทำเสียง guide / ส่งให้คนพากย์)
  caps: Cap[]; // ชั้นล่าง: ซับทีละ 2–4 คำ
};

export const SCENES: SceneDef[] = [
  {
    id: 'hook', seconds: 2.7,
    head: ['พนักงานโกดัง?'], kicker: 'wait, what?!',
    vo: 'นี่แก เป็นนายหน้า หรือพนักงานโกดังอะ',
    caps: [[0.08, 1.12, 'นี่แก เป็นนายหน้า'], [1.12, 2.85, 'หรือพนักงานโกดังอะ']],
  },
  {
    id: 'problem', seconds: 3.7,
    head: ['งานล้นหัว!'], kicker: 'so many things...',
    vo: 'ของก็ต้องรีวิว คลิปก็ต้องตัด สมองจะระเบิดแล้วแม่',
    caps: [[0.3, 1.17, 'ของก็ต้องรีวิว'], [1.17, 1.85, 'คลิปก็ต้องตัด'], [1.85, 3.9, 'สมองจะระเบิดแล้วแม่']],
  },
  {
    id: 'reveal', seconds: 3,
    head: ['บ้านเหมียว'], kicker: 'Baan Meow',
    vo: 'เลยมีผู้จัดการมาจำแทนซะเลย',
    caps: [[0.7, 1.56, 'เลยมีผู้จัดการ'], [1.56, 2.95, 'มาจำแทนซะเลย']],
  },
  {
    id: 'product', seconds: 6,
    head: ['ตู้ของ', 'ของมาถึง เก็บเข้าตู้'], kicker: 'unbox → organize',
    vo: 'ขี้เกียจจำว่าต้องรีวิวอะไรบ้าง … อ้าว ใบนี้เหลืออีก 4 วัน!',
    caps: [[0.55, 1.27, 'ขี้เกียจจำว่า'], [1.27, 2.95, 'ต้องรีวิวอะไรบ้าง'], [3.25, 3.77, 'อ้าว ใบนี้'], [3.77, 5.4, 'เหลืออีก 4 วัน!']],
  },
  {
    id: 'team', seconds: 5.5,
    head: ['ทีมน้อง AI', 'คิดบท หาข้อมูลให้'], kicker: 'your tiny team',
    vo: 'มีทีมน้องเอไอช่วยด้วยนะ … คิดบท หาข้อมูลสินค้า กดสั่งได้เลย',
    caps: [[0.3, 2.1, 'มีทีมน้อง AI ช่วยด้วยนะ'], [2.5, 3.7, 'คิดบท หาข้อมูลสินค้า'], [3.7, 5.3, 'กดสั่งได้เลย']],
  },
  {
    id: 'studio', seconds: 6,
    head: ['สตูดิโอ', 'เช็กได้ว่าถึงไหนแล้ว'], kicker: 'script · shoot · edit',
    vo: 'ถ่ายแล้วหรือยัง ตัดแล้วหรือยัง … สมองไม่ต้องจำ กดเช็กเอา',
    caps: [[0.45, 1.36, 'ถ่ายแล้วหรือยัง'], [1.36, 2.7, 'ตัดแล้วหรือยัง'], [2.75, 3.61, 'สมองไม่ต้องจำ'], [3.61, 5.0, 'กดเช็กเอา']],
  },
  {
    id: 'money', seconds: 8,
    head: ['กระปุก', 'ขี้เกียจคำนวณเอง'], kicker: 'money check',
    vo: 'ขี้เกียจคำนวณ โยนไฟล์ให้กระปุกเลย … บวกให้เอง แยกให้หกคลิป … มีสรุปเดือนสวย ๆ ให้ด้วย',
    caps: [[0.35, 1.45, 'ขี้เกียจคำนวณ'], [1.45, 3.4, 'โยนไฟล์ให้กระปุกเลย'], [4.0, 4.8, 'บวกให้เอง'], [4.8, 5.75, 'แยกให้ 6 คลิป'], [5.9, 7.85, 'มีสรุปเดือนสวย ๆ ให้ด้วย']],
  },
  {
    id: 'rank', seconds: 6.5,
    head: ['คลิปทำเงิน', 'คลิปไหนทำเงินจริง'], kicker: 'views ≠ money',
    vo: 'คลิปวิวเยอะ ไม่ได้แปลว่าคุ้มนะ … ดูต่อพันวิว หูฟังแซงเฉย',
    caps: [[0.35, 1.3, 'คลิปวิวเยอะ'], [1.3, 2.75, 'ไม่ได้แปลว่าคุ้มนะ'], [3.4, 4.35, 'ดูต่อพันวิว'], [4.35, 6.3, 'หูฟังแซงเฉย']],
  },
  {
    id: 'brand', seconds: 7.5,
    head: ['ตู้จดหมาย', 'แบรนด์ทักมาแล้ว!'], kicker: 'brand deal',
    vo: 'แบรนด์ทักมาแล้ว ทำไงดี … ตู้จดหมายมีคำตอบ ก๊อปวางได้ … ราคาก็คิดให้ แปดร้อยจ้า',
    caps: [[0.3, 2.1, 'แบรนด์ทักมาแล้ว ทำไงดี'], [2.5, 3.6, 'ตู้จดหมายมีคำตอบ'], [3.6, 5.0, 'ก๊อปวางได้'], [5.2, 6.1, 'ราคาก็คิดให้'], [6.1, 7.35, 'แปดร้อยจ้า']],
  },
  {
    id: 'warm', seconds: 5,
    head: ['มีแมวอยู่เป็นเพื่อน'], kicker: 'you are not alone',
    vo: 'ส่วนอันนี้… สวัสดิการพนักงาน',
    caps: [[2.05, 2.84, 'ส่วนอันนี้…'], [2.84, 4.75, 'สวัสดิการพนักงาน']],
  },
  {
    id: 'end', seconds: 6,
    head: ['บ้านเหมียว', 'ทำงานไป เลี้ยงแมวไป'], kicker: 'Baan Meow',
    vo: 'ขี้เกียจได้ แต่อย่าลืมส่งงาน … บ้านเหมียว ผู้จัดการส่วนตัวของเหล่าทาสแมว',
    caps: [[0.3, 2.4, 'ขี้เกียจได้ แต่อย่าลืมส่งงาน'], [2.5, 3.82, 'บ้านเหมียว ผู้จัดการส่วนตัว'], [3.82, 5.42, 'ของเหล่าทาสแมว']],
  },
];

// ข้อความตกแต่ง/ป้ายอื่น ๆ บนจอ
export const LABELS = {
  demo: 'หน้าจอจริง · ข้อมูลตัวอย่าง',
  notes: ['ของรอรีวิว', 'คลิปรอตัด', 'ยังไม่ได้ลง?', 'ดราฟต์ส่งวันไหน', 'ค่าคอมเท่าไหร่'],
  productSteps: ['กล่องมาแล้ว!', 'กรองตัวอย่างฟรี', 'รู้ว่าเหลือกี่วัน'],
  studioSteps: ['บทพูด', 'ถ่าย', 'ตัดต่อ', 'ติ๊กแล้ว!'],
  teamSteps: ['เขียนบท', 'หาข้อมูลสินค้า'],
  demoRec: 'หน้าจอจริง · ข้อมูลสมมติ',
  fileName: 'affiliate_orders.xlsx',
  moneyStamp: 'ไม่ต้องบวกเอง!',
  rankSteps: ['คอมรวมสูงสุด', 'ต่อ 1,000 วิว'],
  brandFrom: 'แบรนด์ตัวอย่าง (แชตสมมติ)',
  brandMsg: ['สวัสดีค่า สนใจให้ช่วยรีวิวเซรั่มค่ะ', 'รบกวนขอเรตราคาหน่อยนะคะ'],
  brandMood: ['ลนลาน', 'มั่นใจ'],
  url: 'b6703868.github.io/baanmeow-demo',
  cta: 'ลองเล่นเดโมได้เลย',
};

// เสียงประกอบ: [ฉาก, วินาทีในฉาก, ชื่อไฟล์ใน public/audio/sfx, ความดัง]
export const SFX: [string, number, string, number][] = [
  ['hook', 0.05, 'box', 0.9], ['hook', 0.22, 'box', 0.7], ['hook', 0.5, 'box', 0.8], ['hook', 0.68, 'box', 0.6], ['hook', 0.86, 'boing', 0.8], ['hook', 1.0, 'box', 0.6], ['hook', 1.28, 'box', 0.5], ['hook', 1.5, 'pop', 0.9], ['hook', 2.05, 'meow', 0.8],
  ['problem', 0.0, 'whoosh', 0.7], ['problem', 0.15, 'paper', 0.8], ['problem', 0.6, 'paper', 0.7], ['problem', 1.3, 'flip', 0.8], ['problem', 1.9, 'crumple', 0.6], ['problem', 2.5, 'pop', 0.7], ['problem', 2.8, 'pop', 0.7], ['problem', 3.05, 'pop', 0.7], ['problem', 3.3, 'pop', 0.7], ['problem', 3.5, 'pop', 0.8], ['problem', 3.7, 'pop', 0.8],
  ['reveal', 0.45, 'whoosh', 1.0], ['reveal', 0.8, 'box', 0.4], ['reveal', 1.0, 'pop', 0.5], ['reveal', 1.2, 'pop', 0.5], ['reveal', 1.4, 'pop', 0.5], ['reveal', 1.75, 'chime', 1.0], ['reveal', 2.1, 'sparkle', 0.8],
  ['product', 0.1, 'whoosh', 0.7], ['product', 0.55, 'box', 0.9], ['product', 0.95, 'crumple', 0.6], ['product', 1.2, 'pop', 0.8], ['product', 2.55, 'click', 1], ['product', 2.57, 'stamp', 0.8], ['product', 2.6, 'flip', 0.7], ['product', 3.05, 'whoosh', 0.4], ['product', 3.75, 'pencil', 0.8], ['product', 5.1, 'notify', 0.8],
  ['studio', 0.0, 'flip', 1], ['studio', 0.35, 'type', 0.9], ['studio', 1.1, 'shutter', 0.9], ['studio', 1.45, 'paper', 0.6], ['studio', 1.9, 'click', 1], ['studio', 3.65, 'click', 1], ['studio', 3.67, 'stamp', 0.9], ['studio', 3.85, 'whoosh', 0.7], ['studio', 4.78, 'notify', 0.9], ['studio', 4.95, 'pop', 0.8],
  ['team', 0.02, 'paper', 0.8], ['team', 0.35, 'pop', 0.6], ['team', 0.55, 'pop', 0.55], ['team', 0.75, 'pop', 0.5], ['team', 2.0, 'flip', 0.7], ['team', 2.7, 'click', 0.9], ['team', 2.85, 'sparkle', 0.45], ['team', 3.7, 'paper', 0.6], ['team', 4.35, 'click', 0.9], ['team', 4.5, 'notify', 0.55],
  ['money', 0.0, 'whoosh', 0.6], ['money', 1.55, 'click', 0.8], ['money', 1.85, 'whoosh', 0.5], ['money', 2.55, 'box', 0.5], ['money', 2.58, 'coin', 0.6], ['money', 2.72, 'coin', 0.45], ['money', 2.86, 'flip', 0.6], ['money', 3.68, 'pencil', 0.6], ['money', 4.45, 'click', 0.8], ['money', 4.66, 'coin', 0.55], ['money', 4.8, 'coin', 0.45], ['money', 4.95, 'coin', 0.35], ['money', 4.87, 'pencil', 0.6], ['money', 4.97, 'stamp', 0.6], ['money', 6.0, 'click', 0.8], ['money', 6.15, 'paper', 0.6], ['money', 6.3, 'chime', 0.55],
  ['rank', 0.12, 'paper', 0.6], ['rank', 1.15, 'pencil', 0.7], ['rank', 1.3, 'pop', 0.6], ['rank', 2.9, 'click', 0.9], ['rank', 3.1, 'whoosh', 0.7], ['rank', 3.85, 'chime', 0.55], ['rank', 4.1, 'pencil', 0.7], ['rank', 4.55, 'pencil', 0.5],
  ['brand', 0.35, 'notify', 0.8], ['brand', 0.95, 'notify', 0.6], ['brand', 1.15, 'boing', 0.5], ['brand', 1.8, 'whoosh', 0.7], ['brand', 2.72, 'click', 0.8], ['brand', 2.9, 'paper', 0.6], ['brand', 4.12, 'click', 0.8], ['brand', 4.28, 'pop', 0.6], ['brand', 4.95, 'flip', 0.6], ['brand', 5.45, 'pencil', 0.6], ['brand', 6.3, 'click', 0.8], ['brand', 6.47, 'stamp', 0.5], ['brand', 6.6, 'sparkle', 0.5],
  ['warm', 0.0, 'paper', 0.9], ['warm', 0.55, 'stamp', 0.5], ['warm', 0.85, 'stamp', 0.5], ['warm', 1.15, 'stamp', 0.5], ['warm', 1.7, 'meow', 0.8], ['warm', 2.2, 'purr', 0.9], ['warm', 3.6, 'purr', 0.7], ['warm', 3.1, 'sparkle', 0.5],
  ['end', 0.0, 'flip', 1.0], ['end', 0.5, 'chime', 0.9], ['end', 1.2, 'pop', 0.7], ['end', 2.2, 'meow', 0.7], ['end', 1.55, 'pop', 0.6], ['end', 5.45, 'whoosh', 0.8],
];

/** true = ใส่เสียงพากย์จาก src/vo.json · เรนเดอร์แบบไม่มีเสียงพูดได้ด้วย `node scripts/render.mjs --remux` */
export const VOICE: boolean = true;

export const startOf = (id: string) => {
  let t = 0;
  for (const s of SCENES) { if (s.id === id) return t; t += s.seconds; }
  throw new Error('no scene ' + id);
};
export const TOTAL_SECONDS = SCENES.reduce((a, s) => a + s.seconds, 0);
/** หาฉากด้วยชื่อ (แทรก/สลับฉากแล้วไม่เพี้ยน) */
export const sceneOf = (id: string) => {
  const sc = SCENES.find((x) => x.id === id);
  if (!sc) throw new Error('no scene ' + id);
  return sc;
};
