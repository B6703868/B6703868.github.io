// ★★★ แก้ข้อความ + จังหวะเวลา ได้ที่ไฟล์นี้ไฟล์เดียว ★★★
// เวลาเป็น "วินาที นับจากต้นฉากนั้น" · แก้แล้วกด Render ใหม่ได้เลย ไม่ต้องแตะโค้ดฉาก
// แก้บทพูด/เวลา/เสียง แล้วรัน `npm run audio` ด้วย เพื่อให้เพลงหลบเสียงพูดตรงจังหวะ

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
    id: 'hook', seconds: 3,
    head: ['พนักงานโกดัง?'], kicker: 'wait, what?!',
    vo: 'เป็นนายหน้า TikTok หรือเป็นพนักงานโกดังกันแน่เนี่ย!',
    caps: [[0, 1.05, 'เป็นนายหน้า TikTok'], [1.05, 1.95, 'หรือเป็นพนักงานโกดัง'], [1.95, 2.95, 'กันแน่เนี่ย!']],
  },
  {
    id: 'problem', seconds: 4,
    head: ['งานล้นหัว!'], kicker: 'so many things...',
    vo: 'ของก็ต้องรีวิว คลิปก็ต้องตัด แล้วอันไหนยังไม่ได้ลงนะ?',
    caps: [[0.1, 1.2, 'ของก็ต้องรีวิว'], [1.3, 2.4, 'คลิปก็ต้องตัด'], [2.5, 3.9, 'แล้วอันไหนยังไม่ได้ลงนะ?']],
  },
  {
    id: 'reveal', seconds: 3,
    head: ['บ้านเหมียว'], kicker: 'Baan Meow',
    vo: 'เราเลยสร้างผู้จัดการส่วนตัวขึ้นมาเอง!',
    caps: [[0.45, 1.27, 'เราเลยสร้าง'], [1.27, 2.95, 'ผู้จัดการส่วนตัวขึ้นมาเอง!']],
  },
  {
    id: 'product', seconds: 6,
    head: ['ตู้ของ', 'ของมาถึง เก็บเข้าตู้'], kicker: 'unbox → organize',
    vo: 'ของชิ้นไหนมาถึงแล้ว ก็เก็บเข้าตู้ไว้เลย',
    caps: [[0.3, 1.5, 'ของชิ้นไหน'], [1.5, 2.6, 'มาถึงแล้ว'], [2.8, 4.4, 'ก็เก็บเข้าตู้ไว้เลย']],
  },
  {
    id: 'studio', seconds: 6,
    head: ['สตูดิโอ', 'เช็กได้ว่าถึงไหนแล้ว'], kicker: 'script · shoot · edit',
    vo: 'เขียนสคริปต์ ถ่ายคลิป ตัดต่อ เช็กได้หมดว่าถึงไหนแล้ว',
    caps: [[0.2, 1.1, 'เขียนสคริปต์'], [1.1, 1.9, 'ถ่ายคลิป'], [1.9, 2.7, 'ตัดต่อ'], [2.8, 4.6, 'เช็กได้หมดว่าถึงไหนแล้ว']],
  },
  {
    id: 'tracking', seconds: 6,
    head: ['หน้าต่างโชว์', 'ตามดูผลงานตัวเอง'], kicker: 'show window',
    vo: 'ลงคลิปแล้วก็ตามดูผลงานของตัวเองได้อีก',
    caps: [[0.3, 1.4, 'ลงคลิปแล้ว'], [1.5, 2.8, 'ก็ตามดูผลงาน'], [2.8, 4.4, 'ของตัวเองได้อีก']],
  },
  {
    id: 'warm', seconds: 5,
    head: ['มีแมวอยู่เป็นเพื่อน'], kicker: 'you are not alone',
    vo: 'ที่สำคัญ มีแมวอยู่เป็นเพื่อนตอนทำงานด้วย!',
    caps: [[0.3, 1.3, 'ที่สำคัญ'], [1.4, 3.0, 'มีแมวอยู่เป็นเพื่อน'], [3.0, 4.5, 'ตอนทำงานด้วย!']],
  },
  {
    id: 'end', seconds: 6,
    head: ['บ้านเหมียว', 'ทำงานไป เลี้ยงแมวไป'], kicker: 'Baan Meow',
    vo: 'นี่แหละ บ้านเหมียว ผู้จัดการส่วนตัวของเหล่าทาสแมว',
    caps: [[0.3, 1.5, 'นี่แหละ บ้านเหมียว'], [1.6, 2.8, 'ผู้จัดการส่วนตัว'], [2.8, 4.2, 'ของเหล่าทาสแมว']],
  },
];

// ข้อความตกแต่ง/ป้ายอื่น ๆ บนจอ
export const LABELS = {
  demo: 'หน้าจอจริง · ข้อมูลตัวอย่าง',
  notes: ['ของรอรีวิว', 'คลิปรอตัด', 'ยังไม่ได้ลง?', 'ดราฟต์ส่งวันไหน', 'ค่าคอมเท่าไหร่'],
  productSteps: ['กล่องมาแล้ว!', 'กรองตัวอย่างฟรี', 'รู้ว่าเหลือกี่วัน'],
  studioSteps: ['บทพูด', 'ถ่าย', 'ตัดต่อ', 'ติ๊กแล้ว!'],
  trackSteps: ['วิวรวม', 'เทียบสัปดาห์ก่อน', 'คลิปเด่น'],
  search: 'บ้านเหมียว เดโม', // การ์ดค้นหาตอนจบ
  url: 'b6703868.github.io/baanmeow-demo',
  cta: 'ลองเล่นเดโมได้เลย',
};

// เสียงประกอบ: [ฉาก, วินาทีในฉาก, ชื่อไฟล์ใน public/audio/sfx, ความดัง]
export const SFX: [string, number, string, number][] = [
  ['hook', 0.05, 'box', 0.9], ['hook', 0.22, 'box', 0.7], ['hook', 0.5, 'box', 0.8], ['hook', 0.68, 'box', 0.6],
  ['hook', 0.86, 'boing', 0.8], ['hook', 1.0, 'box', 0.6], ['hook', 1.28, 'box', 0.5], ['hook', 1.5, 'pop', 0.9], ['hook', 2.05, 'meow', 0.8],
  ['problem', 0.0, 'whoosh', 0.7], ['problem', 0.15, 'paper', 0.8], ['problem', 0.6, 'paper', 0.7], ['problem', 1.3, 'flip', 0.8],
  ['problem', 1.9, 'crumple', 0.6], ['problem', 2.5, 'pop', 0.7], ['problem', 2.8, 'pop', 0.7], ['problem', 3.05, 'pop', 0.7],
  ['problem', 3.3, 'pop', 0.7], ['problem', 3.5, 'pop', 0.8], ['problem', 3.7, 'pop', 0.8],
  ['reveal', 0.45, 'whoosh', 1], ['reveal', 0.8, 'box', 0.4], ['reveal', 1.0, 'pop', 0.5], ['reveal', 1.2, 'pop', 0.5],
  ['reveal', 1.4, 'pop', 0.5], ['reveal', 1.75, 'chime', 1], ['reveal', 2.1, 'sparkle', 0.8],
  ['product', 0.1, 'whoosh', 0.7], ['product', 0.55, 'box', 0.9], ['product', 0.95, 'crumple', 0.6], ['product', 1.2, 'pop', 0.8],
  ['product', 3.0, 'click', 1], ['product', 3.02, 'stamp', 0.8], ['product', 3.05, 'flip', 0.7], ['product', 4.25, 'pencil', 0.8], ['product', 4.3, 'notify', 0.8],
  ['studio', 0.0, 'flip', 1], ['studio', 0.35, 'type', 0.9], ['studio', 1.1, 'shutter', 0.9], ['studio', 1.45, 'paper', 0.6], ['studio', 1.9, 'click', 1],
  ['studio', 3.35, 'click', 1], ['studio', 3.37, 'stamp', 0.9], ['studio', 3.55, 'whoosh', 0.7], ['studio', 4.4, 'notify', 0.9], ['studio', 4.55, 'pop', 0.7],
  ['tracking', 0.0, 'whoosh', 1], ['tracking', 1.45, 'pop', 0.6], ['tracking', 1.6, 'pencil', 0.8], ['tracking', 2.55, 'pop', 0.6], ['tracking', 2.75, 'sparkle', 0.8],
  ['tracking', 3.6, 'flip', 0.6], ['tracking', 4.35, 'pop', 0.6], ['tracking', 4.45, 'chime', 0.6],
  ['warm', 0.0, 'paper', 0.9], ['warm', 0.55, 'stamp', 0.5], ['warm', 0.85, 'stamp', 0.5], ['warm', 1.15, 'stamp', 0.5], ['warm', 1.7, 'meow', 0.8], ['warm', 2.2, 'purr', 0.9], ['warm', 3.6, 'purr', 0.7], ['warm', 3.1, 'sparkle', 0.5],
  ['end', 0.0, 'flip', 1], ['end', 0.5, 'chime', 0.9], ['end', 1.2, 'pop', 0.7], ['end', 2.2, 'meow', 0.7],
  ['end', 1.8, 'type', 0.7], ['end', 2.75, 'click', 0.8], ['end', 5.45, 'whoosh', 0.8],
];

/** false = ไม่ใส่เสียงพากย์ (พากเองภายหลัง) · true = ใส่ไฟล์ใน public/vo */
export const VOICE: boolean = false;

export const startOf = (id: string) => {
  let t = 0;
  for (const s of SCENES) { if (s.id === id) return t; t += s.seconds; }
  throw new Error('no scene ' + id);
};
export const TOTAL_SECONDS = SCENES.reduce((a, s) => a + s.seconds, 0);
