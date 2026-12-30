"""จัดภาพหน้าจอสถานะ "หลังกด" ให้ตำแหน่งตรงกับภาพ "ก่อนกด" (ต้นฉบับเป็นแผ่นเลื่อนขึ้นจึงเยื้องกัน)
กล้องและอุ้งเท้าจึงไม่กระโดด · รัน: python3 scripts/make_screens.py"""
import os
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '..', 'public/screens')
NAV = 2262  # แถบสรุปด้านล่าง (อยู่กับที่ทุกสถานะ)

def align(name, dy, out):
    src = Image.open(f'{D}/{name}.png').convert('RGB')
    W, H = src.size
    body = src.crop((0, dy, W, NAV))
    im = Image.new('RGB', (W, H))
    # เติมช่วงที่ว่างด้วยพื้นของแผ่นเดียวกัน (ยืดแถวล่างสุดของเนื้อหา จึงเห็นกรอบซ้ายขวาต่อเนื่อง)
    fill = src.crop((0, NAV - 4, W, NAV)).resize((W, NAV - body.height + 4))
    im.paste(fill, (0, body.height - 4))
    im.paste(body, (0, 0))
    im.paste(src.crop((0, NAV, W, H)), (0, NAV))
    im.save(f'{D}/{out}.png')

align('product_free', 642, 'product_free_al')
align('studio_done', 282, 'studio_done_al')
