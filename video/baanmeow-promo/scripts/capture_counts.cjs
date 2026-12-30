// แคป "ตัวเลขไล่ขึ้น" จากเดโมจริง (อ่านอย่างเดียว): เปลี่ยนเฉพาะข้อความตัวเลขในหน้าที่เปิดบนเครื่อง แล้วแคปเฉพาะช่องตัวเลข
// เฟรมสุดท้าย = ค่าจริงของเดโม · ใช้: node scripts/capture_counts.cjs
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(process.env.DEMO_DIR || path.join(__dirname, '../../../../b6703868/baanmeow-demo'));
const out = path.resolve(__dirname, '../public/counts');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const STEPS = 30;
const TARGETS = [ // [ชื่อ, ข้อความบนจอ, ค่า, รูปแบบ]
  ['views', '10,170', 10170, (v) => v.toLocaleString('en-US')],
  ['growth', '+12%', 12, (v) => `+${v}%`],
  ['top', '5120', 5120, (v) => String(v)],
];
(async () => {
  const srv = http.createServer((q, r) => {
    let p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (p.endsWith('/')) p += 'index.html';
    fs.readFile(p, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', mime[path.extname(p)] || 'application/octet-stream'); r.end(d); });
  });
  await new Promise((res) => srv.listen(0, res));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 3, locale: 'th-TH', timezoneId: 'Asia/Bangkok', isMobile: true, hasTouch: true});
  const pg = await ctx.newPage();
  await pg.clock.setFixedTime(new Date('2027-01-05T10:20:00+07:00'));
  await pg.goto(`http://localhost:${srv.address().port}/`, {waitUntil: 'networkidle'});
  await pg.waitForTimeout(3500);
  await pg.addStyleTag({content: '.toast,#bub{visibility:hidden!important}'});
  await pg.evaluate(() => { for (const e of document.body.children) if (e.tagName === 'DIV' && !e.id && !e.className) e.style.display = 'none'; });
  await pg.evaluate(() => window.open('publishing'));
  await pg.waitForTimeout(200);
  // เลื่อนซ้ำหลังหน้าจัดวางนิ่ง: ตำแหน่งต้องตรงกับ public/screens/report.png ไม่อย่างนั้นตัวเลขจะวางคลาด
  const scroll = () => pg.evaluate(() => { const b = document.querySelector('#pb'); const h = [...b.querySelectorAll('h3,h4,b,div')].find((e) => e.textContent.trim() === 'รายงานสัปดาห์'); b.scrollTop += h.getBoundingClientRect().top - b.getBoundingClientRect().top - 8; });
  for (let i = 0; i < 3; i++) { await scroll(); await pg.waitForTimeout(900); }
  fs.mkdirSync(out, {recursive: true});
  await pg.screenshot({timeout: 120000, path: `${out}/check.png`});
  // ซ่อนห้อง 3D ด้านหลังระหว่างแคปเฉพาะช่องตัวเลข (อยู่นอกช่องอยู่แล้ว) ไม่ให้แคปช้า
  await pg.addStyleTag({content: 'iframe,canvas{visibility:hidden!important}'});
  const rects = {};
  for (const [name, text, value, fmt] of TARGETS) {
    const el = await pg.evaluateHandle((t) => [...document.querySelectorAll('#pb *')].find((e) => e.children.length === 0 && e.textContent.trim() === t), text);
    const box = await el.asElement().boundingBox();
    // เผื่อขอบเล็กน้อย ความกว้างตามข้อความค่าจริง (ค่าระหว่างทางสั้นกว่าเสมอ)
    const clip = {x: Math.floor(box.x) - 1, y: Math.floor(box.y), width: Math.ceil(Math.min(box.width, name === 'top' ? box.width : 110)) + 3, height: Math.ceil(box.height)};
    rects[name] = [clip.x * 3, clip.y * 3, clip.width * 3, clip.height * 3];
    // ตัวเลขที่อยู่กลางบรรทัด (inline): ล็อกความกว้าง ข้อความข้าง ๆ จะได้ไม่ขยับเข้ามาในช่องที่แคป
    if (name === 'top') await el.evaluate((e) => { const w = e.getBoundingClientRect().width; e.style.display = 'inline-block'; e.style.width = w + 'px'; });
    for (let i = 0; i <= STEPS; i++) {
      const v = Math.round(value * (1 - Math.pow(1 - i / STEPS, 3)));
      await el.evaluate((e, s) => { e.textContent = s; }, fmt(v));
      await pg.screenshot({timeout: 120000, path: `${out}/${name}_${String(i).padStart(2, '0')}.png`, clip});
    }
  }
  fs.writeFileSync(path.resolve(__dirname, '../src/counts.json'), JSON.stringify({steps: STEPS, rects}, null, 1));
  console.log(rects);
  await browser.close(); srv.close();
})();
