"""สร้างเฟรมฉากลูบแมว: แยกชั้น girl / cat / hand แล้วดัดเฉพาะแขนกับหัวแมว (ไม่ขยับทั้งตัว)
ใช้สไปรต์เดิมของเกม: girl_unbox_reach (ลบกล่องออก) + cat_purr_upright (พลิกให้หันเข้าหาหมู)
รัน: python3 scripts/make_pet.py  →  public/pet/*.webp + src/pet.json
"""
import json, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(ROOT, 'public/img')
OUT = os.path.join(ROOT, 'public/pet')
S = 3                      # ขยายก่อนดัดภาพ
W, H = 300, 390            # แคนวาสร่วม (พิกัดเดียวกับสไปรต์หมู)
CAT_K, CAT_X = 0.52, 172.0       # ขนาด/ตำแหน่งแมว (หน่วย px ของสไปรต์หมู)
INTRO, LOOP = 12, 72       # เล่นที่ 30fps

def poly_mask(pts, grow=0.0, blur=0.0):
    m = Image.new('L', (W * S, H * S), 0)
    ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in pts], fill=255)
    if grow:
        m = m.filter(ImageFilter.MaxFilter(int(grow * S) // 2 * 2 + 1))
    if blur:
        m = m.filter(ImageFilter.GaussianBlur(blur * S))
    return np.asarray(m, np.float32) / 255

def load(name, flip=False, k=1.0, x=0.0, y=0.0):
    im = Image.open(os.path.join(IMG, name)).convert('RGBA')
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im = im.resize((round(im.width * S * k), round(im.height * S * k)), Image.LANCZOS)
    c = Image.new('RGBA', (W * S, H * S))
    c.paste(im, (round(x * S), round(y * S)))
    a = np.asarray(c, np.float32) / 255
    a = a.copy()
    a[..., :3] *= a[..., 3:]        # premultiplied กันขอบคล้ำตอนดัด
    return a

def sample(img, sx, sy):
    h, w = img.shape[:2]
    sx = np.clip(sx, 0, w - 1.001); sy = np.clip(sy, 0, h - 1.001)
    x0 = sx.astype(np.int32); y0 = sy.astype(np.int32)
    fx = (sx - x0)[..., None]; fy = (sy - y0)[..., None]
    if img.ndim == 2:
        img = img[..., None]
    a = img[y0, x0] * (1 - fx) + img[y0, x0 + 1] * fx
    b = img[y0 + 1, x0] * (1 - fx) + img[y0 + 1, x0 + 1] * fx
    return a * (1 - fy) + b * fy

def save(a, path):
    al = np.clip(a[..., 3:], 0, 1)
    rgb = np.where(al > 1e-3, a[..., :3] / np.maximum(al, 1e-3), 0)
    Image.fromarray((np.clip(np.dstack([rgb, al]), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(path, 'WEBP', quality=93, method=4)

smooth = lambda t: (lambda c: c * c * (3 - 2 * c))(np.clip(t, 0, 1))
yy, xx = np.mgrid[0:H * S, 0:W * S].astype(np.float32)
X, Y = xx / S, yy / S

# ── หมู: ลบกล่อง → ต่อผมด้านหลัง → ซ่อมรองเท้าข้างขวาที่กล่องบัง ──
girl = load('girl_unbox_reach.webp')
box = [(227, 263.5), (275, 283), (275, 348), (211, 370), (164.5, 349), (165, 283.5)]
bm = poly_mask(box)
girl *= (1 - bm)[..., None]

def bez(*p, n=24):
    """เส้นโค้งเบซิเยร์กำลังสาม (พิกัดสไปรต์)"""
    p0, p1, p2, p3 = map(np.array, p)
    t = np.linspace(0, 1, n)[:, None]
    return [tuple(v) for v in (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3]

def shape(pts, fill, line=(84, 36, 30), width=1.5):
    im = Image.new('RGBA', (W * S * 2, H * S * 2))
    d = ImageDraw.Draw(im)
    q = [(x * S * 2, y * S * 2) for x, y in pts]
    d.polygon(q, fill=fill + (255,))
    if line:
        d.line(q + [q[0]], fill=line + (255,), width=round(width * S * 2), joint='curve')
    a = np.asarray(im.resize((W * S, H * S), Image.LANCZOS), np.float32) / 255
    a = a.copy(); a[..., :3] *= a[..., 3:]
    return a

over = lambda top, bottom: top + bottom * (1 - top[..., 3:])
# ปอยผมด้านหลังฝั่งขวา (แทนส่วนที่กล่องเคยบัง) อยู่หลังตัวละคร
lock = (bez((168, 244), (188, 254), (196, 270), (186, 284)) + bez((186, 284), (182, 292), (188, 300), (196, 298))
        + bez((196, 298), (186, 310), (170, 305), (170, 292)) + bez((170, 292), (170, 282), (164, 280), (156, 284)) + [(150, 250)])
girl = over(girl, shape(lock, (112, 63, 52)))
# รองเท้า: ยืมขอบหัวรองเท้า+พื้นจากข้างซ้าย (ลายเส้นเดิม) มาต่อให้ข้างขวาที่ถูกกล่องตัด
full = load('girl_unbox_reach.webp')
src_pts = [(116, 311), (125, 315), (132.5, 321), (135, 329), (136, 338), (135.5, 344), (132, 349), (124, 351), (116, 352)]
piece_m = poly_mask(src_pts, blur=.35)
piece = full * piece_m[..., None]
DX, DY_ = 38.0, -5.0
piece = sample(piece, (X - DX) * S, (Y - DY_) * S)
girl = girl * (1 - poly_mask([(155, 313), (180, 313), (180, 352), (155, 352)])[..., None] * (bm > .5)[..., None])
girl = over(piece, girl)

# ── แขนขวา (ข้างไกล) ตัดเป็นชิ้นหุ่นกระดาษ หมุนรอบหัวไหล่ ──
arm_pts = [(172.5, 187), (180.4, 186.4), (187.1, 197.1), (196.1, 207.5), (203.6, 209.6), (210.4, 213.2), (214.6, 218.9), (216.1, 223.6),
           (220.4, 227.1), (223.2, 231.4), (222.5, 235.7), (219.5, 234.8), (224.3, 239.3), (231.4, 243.2), (236.8, 247.5), (239.4, 251.1),
           (238.9, 257.5), (237.1, 261.8), (231.8, 263.1), (227.1, 260.4), (221.4, 255.1), (215.7, 252.7), (210.4, 252.5), (208.6, 255.7),
           (207.5, 260.7), (204.4, 263.7), (201.1, 261.8), (199.7, 254.3), (198.9, 251.4), (195, 252), (191.4, 250.4), (190, 245.4),
           (183.6, 240.7), (179.3, 234.3), (177.9, 227.5), (173.6, 222.1), (170, 216.4), (170.7, 201.4)]
hand_pts = [(200, 240), (222, 233), (239.5, 249), (240.5, 259), (234, 263), (214, 253.5), (208, 263), (202, 264), (199, 250)]
arm_m = poly_mask(arm_pts, grow=.7, blur=.25)
hand_m = poly_mask(hand_pts, grow=1.4) * arm_m
arm = girl * arm_m[..., None]

def inpaint(img, mask, iters=260):
    """เติมช่องที่แขนเคยอยู่ด้วยสีข้างเคียง (ผม/พื้นโปร่ง) — เห็นแค่ขอบเล็กน้อยตอนแขนขยับ"""
    ys, xs = np.where(mask > .01)
    y0, y1, x0, x1 = ys.min() - 3, ys.max() + 4, xs.min() - 3, xs.max() + 4
    reg = img[y0:y1, x0:x1].copy(); hole = mask[y0:y1, x0:x1] > .01
    known = (~hole).astype(np.float32)
    val = reg * known[..., None]
    for _ in range(iters):
        acc = sum(np.roll(val, d, ax) for d, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)))
        cnt = sum(np.roll(known, d, ax) for d, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)))
        upd = acc / np.maximum(cnt, 1e-6)[..., None]
        val = np.where(hole[..., None], upd, val)
        known = np.where(hole, (cnt > 0).astype(np.float32), known)
    out = img.copy(); out[y0:y1, x0:x1] = val
    return out

SH = (181.0, 195.0)
AX = np.array([37.0, 55.0]); AX /= np.linalg.norm(AX)          # แกนแขน (ไหล่ → ฝ่ามือ)
along = (X - SH[0]) * AX[0] + (Y - SH[1]) * AX[1]
# ลบเฉพาะท่อนปลาย ต้นแขนคงไว้ใต้ชิ้นที่ขยับ จึงไม่มีรอยโหว่/รอยเบลอ
hole = arm_m * smooth((along - 34) / 8)
body = inpaint(girl, np.clip(poly_mask(arm_pts, grow=1.6) * smooth((along - 32) / 8), 0, 1))
# ขอบคม: พิกเซลที่เคยเป็นพื้นโปร่งต้องโปร่งจริง ไม่ใช่เบลอครึ่ง ๆ
al = body[..., 3:]; crisp = smooth((al - .5) * 4 + .5)
body = np.where((poly_mask(arm_pts, grow=3) > .01)[..., None], body / np.maximum(al, 1e-3) * crisp, body)
# ต่อขอบผมให้เป็นเส้นโค้งเดิม: ใต้/ขวาของเส้นนี้คือพื้นโปร่ง
edge = bez((238, 231), (235, 243), (224, 246), (217, 252)) + bez((217, 252), (212, 256), (209, 262), (208, 270))
outside = poly_mask(edge + [(260, 270), (260, 231)])
body = body * (1 - outside)[..., None]
line = np.zeros_like(body)
im = Image.new('L', (W * S * 2, H * S * 2))
ImageDraw.Draw(im).line([(x * S * 2, y * S * 2) for x, y in edge], fill=255, width=round(1.5 * S * 2), joint='curve')
lm = np.asarray(im.resize((W * S, H * S), Image.LANCZOS), np.float32)[..., None] / 255
body = np.dstack([np.full(lm.shape, c / 255, np.float32) for c in (84, 36, 30)] + [np.ones_like(lm)]) * lm + body * (1 - lm)

def place(layer, ang, k=1.0):
    """หมุนรอบหัวไหล่ (องศา, ลบ = มือยกไปทางขวา) และยืด/หดตามแกนแขน k เท่า — ไหล่อยู่กับที่"""
    th = math.radians(ang); c, s_ = math.cos(th), math.sin(th)
    ox, oy = X - SH[0], Y - SH[1]
    ux, uy = c * ox + s_ * oy, -s_ * ox + c * oy                 # หมุนกลับ
    al = ux * AX[0] + uy * AX[1]
    g = al * (1 / k - 1)
    ux, uy = ux + g * AX[0], uy + g * AX[1]                     # ยืดกลับ
    out = sample(layer, (SH[0] + ux) * S, (SH[1] + uy) * S)
    return out[..., 0] if layer.ndim == 2 else out

# ── แมว ──
def make_cat(cat_y):
    return load('cat_purr_upright.webp', flip=True, k=CAT_K, x=CAT_X, y=cat_y)

def warp_cat(cat, cat_y, tilt, ear, tail):
    cx = (X - CAT_X) / CAT_K; cy = (Y - cat_y) / CAT_K     # พิกัดสไปรต์แมว (พลิกแล้ว)
    sx, sy = cx.copy(), cy.copy()
    def rot(mask, px, py, deg):
        th = np.radians(deg) * mask
        c, s_ = np.cos(-th), np.sin(-th)
        ox, oy = sx - px, sy - py
        return px + c * ox - s_ * oy, py + s_ * ox + c * oy
    # หางส่าย (ปลายหางอยู่ด้านหน้า)
    tm = smooth((182 - cx) / 55) * smooth((cy - 168) / 18) * smooth((cx - 70) / 25)
    sx, sy = rot(tm, 176, 214, tail)
    # หูกระดิก: ข้างซ้ายและขวา
    e1 = smooth((34 - cy) / 22) * smooth(1 - np.abs(cx - 50) / 30)
    sx, sy = rot(e1, 56, 40, -ear)
    e2 = smooth((44 - cy) / 22) * smooth(1 - np.abs(cx - 146) / 30)
    sx, sy = rot(e2, 138, 50, ear)
    # เงยหน้ารับมือ: หมุนหัวรอบคอ
    hm = smooth((150 - cy) / 34)
    sx, sy = rot(hm, 98, 140, tilt)
    return sample(cat, (CAT_X + sx * CAT_K) * S, (cat_y + sy * CAT_K) * S)

def cat_top(c, x):
    col = c[:, int(x * S), 3] > .5
    return float(np.argmax(col)) / S if col.any() else 1e9

def palm_bottom(mask, x):
    col = np.where(mask[:, int(x * S)] > .5)[0]
    return float(col.max()) / S if len(col) else None

# ฝ่ามือส่วนที่รับหัว (คอลัมน์กลางมือในพิกัดต้นฉบับ)
PALM_COLS = [208, 212, 216, 220, 224, 228, 232]
CAT_Y = 255.0 - 22 * CAT_K
cat0 = make_cat(CAT_Y)

def hand_cols(ang):
    """ตำแหน่งคอลัมน์ฝ่ามือหลังหมุนแขน"""
    th = math.radians(ang)
    return [SH[0] + (x - SH[0]) * math.cos(th) - (249 - SH[1]) * math.sin(th) for x in PALM_COLS]

def gap_at(c, m, cols):
    return float(np.median([cat_top(c, x) - palm_bottom(m, x) for x in cols if palm_bottom(m, x) is not None]))

def contact_k(c, ang):
    """หาความยาวแขนที่ทำให้ฝ่ามือกดลงบนกระหม่อมราว 4px ทุกเฟรม"""
    k = 1.0
    for _ in range(4):
        k += (gap_at(c, place(hand_m, ang, k), hand_cols(ang)) + 4.0) / 57.0
    return float(k)

def stroke(u):
    """ลูบจากหน้าผาก → ท้ายทอย (60%) แล้วเลื่อนกลับโดยยังแตะอยู่ (40%)"""
    if u < .6:
        return float(smooth(u / .6))
    return float(1 - smooth((u - .6) / .4))

meta = {'intro': INTRO, 'loop': LOOP, 'w': W, 'h': H, 'hand': [], 'gap': [], 'k': []}
frames = []
for i in range(LOOP):
    u = (i / (LOOP / 2)) % 1
    p = stroke(u)
    ang = 4.0 - 11.0 * p          # + = มืออยู่หน้าผาก, − = ท้ายทอย
    tilt = 2.0 + 4.5 * p
    ph = 2 * math.pi * i / LOOP
    ear = 13 * max(0, math.sin((i - 44) / 10 * 2 * math.pi)) if 44 <= i < 54 else 0.0
    tail = 6.0 * math.sin(ph * 2)
    frames.append((ang, tilt, ear, tail))

def emit(name, ang, k, c):
    save(place(arm, ang, k), f'{OUT}/h_{name}.webp')
    save(c, f'{OUT}/c_{name}.webp')

save(body, f'{OUT}/g_base.webp')
start = None
for i, (ang, tilt, ear, tail) in enumerate(frames):
    c = warp_cat(cat0, CAT_Y, tilt, ear, tail)
    k = contact_k(c, ang)
    emit(f'l{i:02d}', ang, k, c)
    m = place(hand_m, ang, k)
    cols = hand_cols(ang)
    meta['gap'].append(round(gap_at(c, m, cols), 2))
    meta['hand'].append([round(cols[3], 1), round(palm_bottom(m, cols[3]) or 250, 1)])
    meta['k'].append(round(k, 3))
    if i == 0:
        start = (ang, k, c)
for i in range(INTRO):
    t = float(smooth(i / INTRO))
    ang, k, c = start
    emit(f'i{i:02d}', ang - 8 * (1 - t), k - .09 * (1 - t), c)

json.dump(meta, open(os.path.join(ROOT, 'src/pet.json'), 'w'))
print('gap(px สไปรต์, ลบ = แตะ):', min(meta['gap']), max(meta['gap']))
print('hand x', min(h[0] for h in meta['hand']), max(h[0] for h in meta['hand']), 'y', min(h[1] for h in meta['hand']), max(h[1] for h in meta['hand']))
print('cat_y', CAT_Y, 'arm k', min(meta['k']), max(meta['k']))
