// แคปทุกสถานะก่อน/หลังกดจริงจากเดโมบ้านเหมียว (อ่านอย่างเดียว ไม่แตะของจริง)
// ใช้: DEMO_DIR=/path/to/baanmeow-demo node scripts/v2/capture.cjs
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(process.env.DEMO_DIR || path.join(__dirname, '../../../../../b6703868/baanmeow-demo'));
const out = path.resolve(__dirname, '../../public/v2/screens');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const NOW = '2027-01-05T10:20:00+07:00';
const LINK = 'https://vt.tiktok.com/ZSdemo123/';
(async () => {
  fs.mkdirSync(out, {recursive: true});
  const srv = http.createServer((q, r) => {
    let p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (p.endsWith('/')) p += 'index.html';
    fs.readFile(p, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', mime[path.extname(p)] || 'application/octet-stream'); r.end(d); });
  });
  await new Promise((res) => srv.listen(0, res));
  const base = `http://localhost:${srv.address().port}/`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 3, locale: 'th-TH', timezoneId: 'Asia/Bangkok', isMobile: true, hasTouch: true});
  const pg = await ctx.newPage();
  await pg.clock.setFixedTime(new Date(NOW));
  const rects = {};
  const load = async () => {
    await pg.goto(base, {waitUntil: 'networkidle'});
    await pg.evaluate(() => localStorage.clear());
    await pg.reload({waitUntil: 'networkidle'});
    await pg.waitForTimeout(3500);
    // ซ่อนป้าย "เดโม" ลอย (ในคลิปมีป้าย "ข้อมูลตัวอย่าง" แทน)
    await pg.evaluate(() => { for (const e of document.body.children) if (e.tagName === 'DIV' && !e.id && !e.className) e.style.display = 'none'; });
    await pg.addStyleTag({content: 'html.notoast .toast{visibility:hidden!important} body>div[role=note]{display:none!important}'});
  };
  const box = async (loc) => { if (!(await loc.count())) return null; const b = await loc.first().boundingBox({timeout: 3000}); return b && [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 3)); };
  const shot = async (name, marks = {}, toast = false) => {
    await pg.evaluate((t) => document.documentElement.classList.toggle('notoast', !t), toast);
    await pg.mouse.move(0, 0);
    await pg.waitForTimeout(800);
    await pg.screenshot({path: `${out}/${name}.png`});
    rects[name] = {};
    for (const [k, loc] of Object.entries(marks)) rects[name][k] = await box(loc);
    console.log(name, JSON.stringify(rects[name]));
  };
  const open = async (v) => { await pg.evaluate((v) => window.open(v), v); await pg.waitForTimeout(600); };
  const scrollTo = async (loc, gap) => { await loc.first().evaluate((el, gap) => { const b = document.querySelector('#pb'); b.scrollTop += el.getBoundingClientRect().top - b.getBoundingClientRect().top - gap; }, gap); await pg.waitForTimeout(300); };
  const L = (s, o) => pg.locator(s, o);

  // 1) เรื่องรอทำ
  await load();
  const fr = pg.frameLocator('iframe').first();
  await shot('home', {mail: fr.locator('button.ib[data-room=mail]')});
  await fr.locator('button.ib[data-room=mail]').click();
  await pg.waitForTimeout(900);
  await shot('mail', {
    panel: L('#hs .panel'),
    urgent: L('#hs button, #hs [data-go], #hs li', {hasText: 'ลงคลิป ลิปทินต์'}),
    sample: L('#hs button, #hs [data-go], #hs li', {hasText: 'ตัวอย่างฟรี: กระเป๋า'}),
    title: L('#hs h2'),
  });

  // 2) ตัวอย่างฟรี
  await load(); await open('product');
  const chip = L('#pb button', {hasText: /^\s*🎁\s*ตัวอย่างฟรี\s*$/});
  await shot('product', {chip, link: L('#pb [data-a=pquick]'), count: L('#pb p, #pb div', {hasText: /^7 รายการ/})});
  await chip.first().click();
  await shot('free', {chip, days: L('#pb span', {hasText: 'เหลือ 4 วัน'}), name: L('#pb b, #pb h3, #pb h4', {hasText: 'กระเป๋าผ้าลายแมว'})});

  // 3) แปะลิงก์
  await load(); await open('product');
  await L('#pb [data-a=pquick]').click();
  await shot('form', {input: L('#q-tt')});
  await pg.fill('#q-tt', LINK);
  await pg.locator('#q-tt').blur();
  await shot('form_filled', {input: L('#q-tt')});
  const submit = L('#qform button[type=submit]');
  await scrollTo(submit, 420);
  await shot('form_submit', {submit});
  await submit.click();
  await shot('added', {link: L('#pb [data-a=pquick]'), toast: L('.toast')}, true);
  const newCard = L('#pb b, #pb h3, #pb h4', {hasText: 'รอทีมเติมชื่อ'});
  await scrollTo(newCard, 260);
  await shot('added_card', {name: newCard});
  await load(); await open('product');
  await L('#pb [data-a=pquick]').click(); await pg.fill('#q-tt', LINK); await submit.click(); await pg.waitForTimeout(600);
  await L('#pb [data-a=pquick]').click(); await pg.fill('#q-tt', LINK); await submit.click();
  await shot('dup', {toast: L('.toast')}, true);

  // 4) โหมดอ่านบท
  await load(); await open('production');
  const title = L('#pb button.cct', {hasText: 'กระเป๋าผ้าลายแมว'});
  await shot('studio', {title});
  await title.click();
  await shot('read', {big: L('#pb [data-a=bigf]')});
  await L('#pb [data-a=bigf]').click();
  const line = (i) => L(`#pb button.line[data-i="${i}"]`);
  await scrollTo(L('#pb .srow'), 14);
  await shot('read_big', {l0: line(0), l1: line(1), l2: line(2), l3: line(3), shot: L('#pb [data-a=cnext]')});
  for (let i = 0; i < 4; i++) {
    await line(i).click();
    await scrollTo(L('#pb .srow'), 14);
    await shot(`read_${i + 1}`, {count: L('#pb .srow p'), shot: L('#pb [data-a=cnext]')});
  }
  await L('#pb [data-a=cnext]').click();
  await shot('shot_done', {toast: L('.toast')}, true);

  // 5) ข้อความตอบแบรนด์
  await load(); await open('brand');
  const lib = L('#pb [data-a=tpl]');
  await shot('brand', {lib});
  await lib.click();
  const sum = L('#pb summary', {hasText: 'ทวงเงินแบบสุภาพ'});
  await scrollTo(sum, 230);
  await shot('tpl', {sum});
  await sum.click();
  await scrollTo(sum, 90);
  const copy = L('#pb details[open] [data-a=tcopy]');
  await shot('tpl_open', {copy, text: L('#pb details[open] pre'), sum});
  await copy.click();
  await shot('tpl_copied', {toast: L('.toast'), copy}, true);

  // รางวัล: ติ๊ก ✓ ส่งคลิป → แมวได้กิน
  await load(); await open('production');
  await L('#pb [data-cf=edited]').first().click();
  const tick = L('#pb [data-a=cnext]');
  await shot('edited', {tick, coins: L('#coins')});
  await tick.click();
  await shot('served', {toast: L('.toast'), coins: L('#coins')}, true);
  await L('#close').click();
  await pg.waitForTimeout(400);
  await shot('home_fed', {coins: L('#coins')});

  fs.writeFileSync(`${out}/rects.json`, JSON.stringify(rects, null, 1));
  await browser.close(); srv.close();
})().catch((e) => { console.error(String(e).slice(0, 1500)); process.exit(1); });
