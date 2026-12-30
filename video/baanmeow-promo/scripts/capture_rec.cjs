// ถ่ายหน้าจอจริงจาก "หน้าอัดคลิป" (ข้อมูลสมมติ) สำหรับฉากกระปุก / คลิปทำเงิน / ตู้จดหมาย
// ใช้: REC_DIR=… DEMO_DIR=… STATE_JSON=… XLSX=… node scripts/capture_rec.cjs
// ผลลัพธ์: public/rec/*.png (1170×2532 เท่าจอเดิม) + src/rec.json (ตำแหน่งปุ่ม/ตัวเลขในพิกัดภาพ)
const fs = require('fs');
const path = require('path');
const {open} = require('./rec_harness.cjs');

const out = path.join(__dirname, '..', 'public', 'rec');
const DPR = 3;
const shots = {};

(async () => {
  fs.mkdirSync(out, {recursive: true});
  // ONLY=money|rank|brand ถ่ายซ้ำเฉพาะส่วน (ค่าตำแหน่งของส่วนอื่นคงเดิม)
  const only = process.env.ONLY;
  const json = path.join(__dirname, '..', 'src', 'rec.json');
  const rects = only && fs.existsSync(json) ? JSON.parse(fs.readFileSync(json, 'utf8')) : {};
  const part = (name) => !only || only === name;

  // ตำแหน่งของ element ในพิกัดภาพหน้าจอ [x, y, w, h]
  const rect = async (pg, loc) => {
    const b = await loc.boundingBox();
    if (!b) throw new Error('หา element ไม่เจอ: ' + loc);
    return [b.x, b.y, b.width, b.height].map((v) => Math.round(v * DPR));
  };
  const shot = async (pg, name, opts = {}) => {
    await pg.waitForTimeout(700);
    await pg.screenshot({path: `${out}/${name}.png`, timeout: 120000, animations: 'disabled', ...opts});
    console.log('shot', name);
  };
  // เลื่อนในหน้าต่างให้ element อยู่ห่างจากขอบบน top พิกเซล (CSS)
  const scrollTo = (loc, top) => loc.evaluate((el, t) => {
    let box = el.parentElement;
    while (box && !(box.scrollHeight > box.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    if (box) box.scrollTop += el.getBoundingClientRect().top - t;
  }, top);
  // ป้ายแจ้งผลหายเองในไม่กี่วินาที (ถ่ายหน้าจอในเครื่องนี้ช้ากว่านั้น) → ทำสำเนาค้างไว้ก่อนถ่าย
  const pinToast = async (pg) => {
    await pg.evaluate(() => document.querySelectorAll('.toast').forEach((t) => (t.style.visibility = '')));
    await pg.locator('.toast').first().waitFor({state: 'visible', timeout: 10000});
    return pg.evaluate(() => {
      const t = document.querySelector('.toast');
      const c = t.cloneNode(true);
      c.removeAttribute('id');
      c.classList.add('pinned');
      t.after(c);
      t.style.visibility = 'hidden';
      return c.innerText;
    });
  };
  const hideToast = (pg) => pg.evaluate(() => document.querySelectorAll('.toast').forEach((t) => (t.style.visibility = 'hidden')));

  // ── กระปุก: นำเข้าไฟล์ (เริ่มจากสำเนาที่ย้อนเป็นก่อนนำเข้า จะได้ไม่นำเข้าซ้ำ) ──
  if (part('money')) {
    const {pg, errors, close} = await open({state: 'beforeImport', dpr: DPR});
    await pg.evaluate(() => window.open('accounting'));
    await pg.waitForTimeout(900);
    await shot(pg, 'money_before');
    const tt = pg.locator('#pb').getByText('💰 เงินจาก TikTok', {exact: false}).first();
    await scrollTo(tt, 250);
    await shot(pg, 'money_tiktok0');
    rects.tiktok0 = await rect(pg, pg.locator('#pb .stats, #pb .grid2').filter({hasText: 'กำลังจะเข้า'}).first()).catch(() => null);
    const imp = pg.locator('#pb [data-a="mxl"]').first();
    await scrollTo(imp, 470);
    await shot(pg, 'money_btn');
    rects.importBtn = await rect(pg, imp);
    await imp.click();
    await pg.waitForTimeout(900);
    await shot(pg, 'money_pick');
    rects.fileField = await rect(pg, pg.locator('#xlF'));

    // ชื่อไฟล์ภาษาไทย: ส่งเป็น buffer (ส่งเป็น path แล้ว Chromium ในเครื่องนี้ไม่รับ)
    const chooser = pg.waitForEvent('filechooser');
    await pg.locator('#xlF').click();
    await (await chooser).setFiles({name: 'affiliate_orders_ตัวอย่าง.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: fs.readFileSync(process.env.XLSX)});
    const add = pg.locator('#pb [data-a="xladd"]').first();
    await add.waitFor({timeout: 30000});
    const paidRow = pg.locator('#pb label, #pb .item').filter({hasText: 'ชำระแล้ว'}).first();
    await scrollTo(paidRow, 330);
    await shot(pg, 'money_preview');
    rects.paidRow = await rect(pg, paidRow);
    rects.sum675 = await rect(pg, pg.locator('#pb .stat, #pb .kpi, #pb div').filter({hasText: /^฿675\s*รายรับที่นับ$/}).first()).catch(() => null);
    await scrollTo(add, 640);
    await shot(pg, 'money_add');
    rects.addBtn = await rect(pg, add);
    await add.click();
    const toastText = await pinToast(pg);
    const toast = pg.locator('.toast.pinned').first();
    if (!/฿675 \(13 วัน\) · แยกคอมได้ 6 คลิป/.test(toastText)) throw new Error('ผลนำเข้าไม่ตรง: ' + toastText);
    await scrollTo(pg.locator('#pb').getByText('💰 เงินจาก TikTok', {exact: false}).first(), 250);
    await pg.screenshot({path: `${out}/money_after.png`, timeout: 120000});
    rects.toast = await rect(pg, toast);
    rects.got675 = await rect(pg, pg.locator('#pb div').filter({hasText: /^฿675\s*ได้แล้ว$/}).last()).catch(() => null);
    console.log('shot money_after |', toastText);
    if (errors.length) throw new Error(errors[0]);
    fs.writeFileSync(json, JSON.stringify(rects, null, 1));
    await close();
  }

  // ── คลิปทำเงิน: คอมรวม ↔ ต่อ 1,000 วิว · แคปทีละแถว จะได้ขยับสลับอันดับด้วยภาพจริง ──
  if (part('rank')) {
    const {pg, errors, close} = await open({state: 'full', dpr: DPR});
    await pg.evaluate(() => window.open('ideas'));
    await pg.waitForTimeout(900);
    for (const mode of ['kom', 'per']) {
      if (mode === 'per') await pg.locator('#idKm [data-ks="per"]').click();
      await pg.waitForTimeout(600);
      await hideToast(pg);
      await scrollTo(pg.locator('#idKm h3').first(), 135);
      await shot(pg, `rank_${mode}`);
      const cards = pg.locator('#idKm .kcard');
      const n = Math.min(3, await cards.count());
      rects[mode] = [];
      for (let i = 0; i < n; i++) {
        const c = cards.nth(i);
        const cap = (await c.locator('.libcap').innerText()).trim();
        const key = /กระเป๋าผ้า/.test(cap) ? 'bag' : /หูฟัง/.test(cap) ? 'phone' : /จัดโต๊ะ/.test(cap) ? 'desk' : null;
        if (!key) throw new Error('คลิปที่ไม่คาดไว้: ' + cap);
        const r = await rect(pg, c);
        await pg.screenshot({path: `${out}/row_${mode}_${key}.png`, timeout: 120000, clip: {x: r[0] / DPR, y: r[1] / DPR, width: r[2] / DPR, height: r[3] / DPR}});
        rects[mode].push({key, r});
      }
      rects[`${mode}Chip`] = await rect(pg, pg.locator(`#idKm [data-ks="${mode}"]`));
      // พื้นหลังที่ซ่อนแถว (ให้แถวจริงที่แคปแยกขยับอยู่ข้างบน)
      await pg.addStyleTag({content: '#idKm .kcard{visibility:hidden!important}'});
      await shot(pg, `rank_${mode}_bg`);
      await pg.evaluate(() => document.querySelectorAll('style').forEach((s) => { if (s.textContent.includes('.kcard{visibility')) s.remove(); }));
    }
    const order = (m) => rects[m].map((x) => x.key).join(',');
    if (order('kom') !== 'bag,desk,phone' || order('per') !== 'phone,desk,bag') throw new Error(`อันดับไม่ตรงบรีฟ: ${order('kom')} / ${order('per')}`);
    if (errors.length) throw new Error(errors[0]);
    fs.writeFileSync(json, JSON.stringify(rects, null, 1));
    await close();
  }

  // ── ตู้จดหมาย: ข้อความตอบแบรนด์ + คิดราคา ──
  if (part('brand')) {
    const {pg, errors, close} = await open({state: 'full', dpr: DPR});
    await pg.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await pg.evaluate(() => window.open('brand'));
    await pg.waitForTimeout(900);
    await shot(pg, 'mail_home');
    rects.tplBtn = await rect(pg, pg.locator('#pb [data-a="tpl"]').first());
    rects.ratesBtn = await rect(pg, pg.locator('#pb [data-a="rates"]').first());
    await pg.locator('#pb [data-a="tpl"]').first().click();
    await pg.waitForTimeout(600);
    const sum = pg.locator('#pb summary').filter({hasText: 'ตอบรับเมื่อแบรนด์ทักมา'}).first();
    await sum.click();
    await scrollTo(sum, 200);
    await shot(pg, 'mail_tpl');
    const copy = sum.locator('xpath=..').locator('[data-a="tcopy"]').first();
    rects.copyBtn = await rect(pg, copy);
    if (rects.copyBtn[1] + rects.copyBtn[3] > 2380) {
      await scrollTo(copy, 660);
      await shot(pg, 'mail_tpl');
      rects.copyBtn = await rect(pg, copy);
    }
    await copy.click();
    console.log('toast copy |', await pinToast(pg));
    await pg.waitForTimeout(400);
    rects.copyToast = await rect(pg, pg.locator('.toast.pinned').first());
    await pg.screenshot({path: `${out}/mail_copied.png`, timeout: 120000});
    await pg.evaluate(() => document.querySelectorAll('.toast.pinned').forEach((t) => t.remove()));

    await pg.evaluate(() => window.open('brand'));
    await pg.waitForTimeout(600);
    await pg.locator('#pb [data-a="rates"]').first().click();
    await pg.waitForTimeout(600);
    // เลือกดีลตัวอย่าง → ฟอร์มเติมชื่อแบรนด์กับสินค้าให้เอง
    const deal = pg.locator('#pb select').first();
    const value = await deal.locator('option').filter({hasText: 'แบรนด์ตัวอย่าง'}).first().getAttribute('value');
    await deal.selectOption(value);
    await pg.waitForTimeout(600);
    await hideToast(pg);
    const total = pg.locator('#pb').getByText('ยอดรวม', {exact: true}).first();
    await scrollTo(total, 225);
    await shot(pg, 'mail_rate');
    const price = pg.locator('#pb [data-a="rccopy"]').first();
    rects.rateTotal = await rect(pg, total.locator('xpath=..').locator('b, .big, [class*=tot]').first()).catch(() => null);
    rects.total = await rect(pg, total);
    rects.priceBtn = await rect(pg, price);
    await price.click();
    console.log('toast price |', await pinToast(pg));
    await pg.waitForTimeout(400);
    rects.priceToast = await rect(pg, pg.locator('.toast.pinned').first());
    await pg.screenshot({path: `${out}/mail_priced.png`, timeout: 120000});
    if (errors.length) throw new Error(errors[0]);
    fs.writeFileSync(json, JSON.stringify(rects, null, 1));
    await close();
  }

  fs.writeFileSync(json, JSON.stringify(rects, null, 1));
  console.log(JSON.stringify(rects));
})();
