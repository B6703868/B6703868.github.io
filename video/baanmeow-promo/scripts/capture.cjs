// แคปหน้าจอจริงจากเดโมบ้านเหมียว (อ่านอย่างเดียว ไม่แตะของจริง)
// ใช้: DEMO_DIR=/path/to/baanmeow-demo npm run capture
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(process.env.DEMO_DIR || '../../../b6703868/baanmeow-demo');
const out = path.resolve(__dirname, '../public/screens');
const foot = path.resolve(__dirname, '../public/footage');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const NOW = '2027-01-05T10:20:00+07:00';
(async () => {
  const srv = http.createServer((q, r) => {
    let p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (p.endsWith('/')) p += 'index.html';
    fs.readFile(p, (e, d) => { if (e) { r.statusCode = 404; return r.end(); }
      // เฉพาะตอนแคป: ตัดชั้นพื้นหลัง/vignette ของห้อง เพื่อให้ได้ภาพพื้นโปร่ง (ไม่แก้ไฟล์เดโม)
      if (p.endsWith('room/index.html')) d = d.toString().replace('blend(3); const [p, q] = self.bg;', 'blend(3); const [p, q] = self.bg; return;'); r.setHeader('content-type', mime[path.extname(p)] || 'application/octet-stream'); r.end(d); });
  });
  await new Promise(res => srv.listen(0, res));
  const base = `http://localhost:${srv.address().port}/`;
  const browser = await chromium.launch();
  const mk = async (dpr) => {
    const ctx = await browser.newContext({ viewport: {width: 390, height: 844}, deviceScaleFactor: dpr, locale: 'th-TH', timezoneId: 'Asia/Bangkok', isMobile: true, hasTouch: true });
    return ctx.newPage();
  };
  const pg = await mk(3);
  await pg.clock.setFixedTime(new Date(NOW));
  await pg.goto(base, {waitUntil: 'networkidle'});
  await pg.waitForTimeout(3500);
  // ซ่อนป้าย "เดโม" ลอย (ในคลิปมีป้าย "ข้อมูลตัวอย่าง" แทน)
  await pg.addStyleTag({content: '.toast,#bub{visibility:hidden!important}'});
  await pg.evaluate(() => { for (const e of document.body.children) if (e.tagName === 'DIV' && !e.id && !e.className) e.style.display = 'none'; });
  const rects = {};
  const shot = async (name, marks = {}) => {
    await pg.waitForTimeout(900);
    await pg.screenshot({path: `${out}/${name}.png`});
    rects[name] = await pg.evaluate((marks) => Object.fromEntries(Object.entries(marks).map(([k, [sel, text]]) => {
      const el = [...document.querySelectorAll(sel)].find(e => e.offsetParent !== null && (!text || e.textContent.includes(text)));
      if (!el) return [k, null];
      const b = el.getBoundingClientRect();
      return [k, [b.x, b.y, b.width, b.height].map(v => Math.round(v * 3))];
    })), marks);
  };
  const open = async (v, scroll = 0) => {
    await pg.evaluate(v => window.open(v), v);
    await pg.waitForTimeout(200);
    await pg.evaluate(s => { document.querySelector('#pb').scrollTop = s; }, scroll);
  };
  await open('product');
  await shot('product', {chip: ['#pb button', 'ตัวอย่างฟรี'], card: ['#pb .item, #pb article, #pb .card', 'กระเป๋าผ้าลายแมว'], status: ['#pb *', 'ลงแล้ว 1/2'], dock: ['#dock', '']});
  await pg.locator('#pb button', {hasText: /^\s*🎁\s*ตัวอย่างฟรี\s*$/}).first().click();
  await shot('product_free', {chip: ['#pb button', 'ตัวอย่างฟรี']});
  await open('production');
  await shot('studio', {check: ['#pb button', '✓'], capcut: ['#pb button', 'CapCut'], add: ['#pb button', 'คลิปใหม่'], dock: ['#dock', '']});
  await pg.locator('#pb button', {hasText: '✓'}).first().click();
  await shot('studio_done', {dock: ['#dock', '']});
  await open('publishing');
  await shot('publish', {ready: ['#pb button, #pb div', 'ตัดเสร็จ พร้อมลง'], dock: ['#dock', '']});
  await pg.evaluate(() => { const b = document.querySelector('#pb'); const h = [...b.querySelectorAll('h3,h4,b,div')].find(e => e.textContent.trim() === 'รายงานสัปดาห์'); if (h) b.scrollTop += h.getBoundingClientRect().top - b.getBoundingClientRect().top - 8; });
  await shot('report', {views: ['#pb div', 'วิวรวม'], growth: ['#pb div', 'เทียบสัปดาห์ก่อน']});
  await open('planning'); await shot('calendar', {});

  // ห้อง: ภาพตัดพื้นหลังโปร่ง + ฟุตเทจเคลื่อนไหวจริง
  const room = await mk(4);
  await room.clock.setFixedTime(new Date(NOW));
  await room.goto(base + 'room/index.html?embed=1&full=1', {waitUntil: 'networkidle'});
  await room.waitForTimeout(4000);
  await room.addStyleTag({content: 'html,body,#view{background:transparent!important}#bg,#hud,#dock,#vig,#fx,#view>:not(#gl){display:none!important}body>:not(#view){display:none!important}'});
  await room.waitForTimeout(400);
  for (let i = 0; i < 60; i++) {
    await room.screenshot({path: `${foot}/room_${String(i).padStart(2, '0')}.png`, omitBackground: true, clip: {x: 0, y: 175, width: 390, height: 465}});
    await room.waitForTimeout(60);
  }
  fs.writeFileSync(`${out}/rects.json`, JSON.stringify(rects, null, 1));
  console.log(JSON.stringify(rects));
  await browser.close(); srv.close();
})();
