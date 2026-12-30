// เปิด "หน้าอัดคลิป" (ข้อมูลสมมติ) ในเครื่อง เพื่อถ่ายหน้าจอจริง
// ฐานข้อมูลเป็นของจำลองในหน่วยความจำ ไม่มีการเขียนกลับหน้าเว็บจริงหรือ Drive
// ใช้ REC_DIR (ไฟล์หน้าอัดคลิป), DEMO_DIR (ไฟล์ภาพ/ฟอนต์ที่เหมือนกัน), STATE_JSON (สำเนาข้อมูลตัวอย่าง)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const need = (k) => { const v = process.env[k]; if (!v) throw new Error('ต้องกำหนด ' + k); return v; };
const mime = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
  '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.wav': 'audio/wav'};

// ย้อนกระปุกเป็น "ก่อนนำเข้าไฟล์" ในสำเนาเท่านั้น จะได้ถ่ายตอนยอดขึ้นจริงโดยไม่นำเข้าซ้ำ
const beforeImport = (state) => {
  const s = JSON.parse(JSON.stringify(state));
  s.money.items = s.money.items.filter((x) => x.src !== 'tt');
  delete s.money.tt;
  delete s.vidKom;
  return s;
};

const shim = (state, library) => `<script>(()=>{
  const store = {'office/state': ${JSON.stringify(state)}, 'office/library': ${JSON.stringify(library)}};
  const subs = {}, cl = (d) => JSON.parse(JSON.stringify(d));
  const snap = (k) => ({id: k.split('/').pop(), exists: store[k] != null, data: () => store[k] == null ? undefined : cl(store[k]), metadata: {fromCache: false, hasPendingWrites: false}});
  const emit = (k) => (subs[k] || []).forEach((f) => f(snap(k)));
  const doc = (k) => ({get: async () => snap(k), set: async (v) => { store[k] = cl(v); emit(k); }, update: async (v) => { store[k] = {...store[k], ...cl(v)}; emit(k); },
    delete: async () => { delete store[k]; emit(k); }, onSnapshot: (cb) => { (subs[k] = subs[k] || []).push(cb); setTimeout(() => cb(snap(k)), 30); return () => {}; }});
  window.__store = store;
  window.claude = {use: async (n) => { if (n === 'db') return {doc}; throw Object.assign(new Error('not available'), {code: 'unavailable'}); }};
  try { localStorage.setItem('sfx', '0'); } catch (e) {}
})();</script>`;

async function open({state, date = '2026-12-30T10:20:00+07:00', dpr = 3} = {}) {
  const rec = need('REC_DIR'), demo = need('DEMO_DIR');
  const full = JSON.parse(fs.readFileSync(need('STATE_JSON'), 'utf8'));
  const library = JSON.parse(fs.readFileSync(path.join(rec, 'library.json'), 'utf8'));
  const inject = shim(state === 'beforeImport' ? beforeImport(full) : full, library);
  const srv = http.createServer((q, r) => {
    let rel = decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
    if (rel.endsWith('/')) rel += 'index.html';
    if (rel.split('/').includes('..')) { r.statusCode = 403; return r.end(); }
    const file = [rec, demo].map((d) => path.join(d, rel)).find((p) => fs.existsSync(p));
    if (!file) { r.statusCode = 404; return r.end(); }
    let body = fs.readFileSync(file);
    if (rel === 'index.html') {
      const html = body.toString('utf8');
      body = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => m + inject) : inject + html;
    }
    r.setHeader('content-type', mime[path.extname(file)] || 'application/octet-stream');
    r.end(body);
  });
  await new Promise((res) => srv.listen(0, '127.0.0.1', res));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: dpr, locale: 'th-TH', timezoneId: 'Asia/Bangkok', isMobile: true, hasTouch: true});
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', (e) => errors.push(String(e)));
  await pg.clock.setFixedTime(new Date(date));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`, {waitUntil: 'domcontentloaded'});
  await pg.waitForTimeout(3500);
  await pg.evaluate(() => document.fonts.ready);
  // ซ่อนห้อง 3D ด้านหลัง (หน้าต่างที่ถ่ายบังอยู่แล้ว) ให้ถ่ายหน้าจอได้เร็ว
  await pg.addStyleTag({content: 'iframe,canvas{visibility:hidden!important}'});
  return {pg, errors, close: async () => { await browser.close(); srv.close(); }};
}
module.exports = {open};
