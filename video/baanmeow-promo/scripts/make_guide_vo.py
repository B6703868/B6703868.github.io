"""สร้างเสียงพากย์ guide ด้วย edge-tts จากรายการ VO ใน src/voice.json
pip install edge-tts · รัน: python3 scripts/make_guide_vo.py แล้ว npm run audio && npm run render

หลักการ: สังเคราะห์ "ทีละวลีเต็ม" ที่ความเร็วปกติ ไม่หั่นประโยคและไม่เร่งเสียง
ตัดเฉพาะความเงียบหัว/ท้ายไฟล์ (เหลือกันชนไว้) จึงไม่มีทางขาดกลางคำ
หมายเหตุ: ข้อความบทถูกส่งไปแปลงเป็นเสียงที่บริการของ Microsoft · ใช้เสียงคนจริงแทนได้โดยวางไฟล์ทับใน public/vo"""
import asyncio, json, os, re, ssl, subprocess
import numpy as np
import edge_tts, edge_tts.communicate

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ca = os.environ.get('SSL_CERT_FILE') or os.environ.get('REQUESTS_CA_BUNDLE')
if ca:  # เครื่องที่ออกเน็ตผ่าน proxy องค์กร
    edge_tts.communicate._SSL_CTX = ssl.create_default_context(cafile=ca)
VOICE = 'th-TH-PremwadeeNeural'
SR = 48000
SILENCE = 10 ** (-55 / 20)

content = open(os.path.join(ROOT, 'src/content.ts'), encoding='utf-8').read()
SECONDS = {i: float(s) for i, s in re.findall(r"id: '(\w+)', seconds: ([\d.]+)", content)}
LINES = json.load(open(os.path.join(ROOT, 'src/voice.json'), encoding='utf-8'))

async def say(text, mp3):
    words = []
    c = edge_tts.Communicate(text, VOICE, pitch='+6Hz', boundary='WordBoundary', proxy=os.environ.get('HTTPS_PROXY'))
    with open(mp3, 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': words.append([ch['offset'] / 1e7, ch['duration'] / 1e7, ch['text']])
    return words

def decode(path):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'])
    return np.frombuffer(raw, np.float32).copy()

def trim(x):
    """ตัดความเงียบหัว-ท้าย โดยเก็บกันชน 80 ms / 220 ms · คืน (เสียง, จุดเริ่มที่ตัด)"""
    w = SR // 100
    rms = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same'))
    loud = np.flatnonzero(rms > SILENCE)
    a, b = max(0, loud[0] - int(.08 * SR)), min(len(x), loud[-1] + int(.22 * SR))
    y = x[a:b].copy()
    n = int(.01 * SR)
    y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)  # เฟดอยู่ในกันชนเงียบเท่านั้น
    # ยืนยันว่าส่วนที่ตัดทิ้งเป็นความเงียบจริง
    assert max(rms[:a].max(initial=0), rms[b:].max(initial=0)) <= SILENCE
    return y, a / SR

def level(y):
    voiced = y[np.abs(y) > 0.01]
    g = min(10 ** (-19 / 20) / np.sqrt(np.mean(voiced ** 2)), 10 ** (-3 / 20) / np.abs(y).max())
    return (y * g).astype(np.float32)

async def main():
    os.makedirs(os.path.join(ROOT, 'public/vo'), exist_ok=True)
    out = []
    for line in LINES:
        mp3 = os.path.join(ROOT, f"public/vo/{line['id']}.tmp.mp3")
        for attempt in range(8):  # บริการตัดการเชื่อมต่อเป็นครั้งคราว ลองซ้ำ
            try:
                words = await say(line['text'], mp3)
                break
            except edge_tts.exceptions.EdgeTTSException as e:
                print('retry', line['id'], type(e).__name__)
                await asyncio.sleep(3 + attempt * 3)
        else:
            raise RuntimeError('TTS ไม่สำเร็จ: ' + line['id'])
        y, lead = trim(decode(mp3))
        os.remove(mp3)
        wav = f"vo/{line['id']}.wav"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', os.path.join(ROOT, 'public', wav)], input=level(y).tobytes(), check=True)
        dur = len(y) / SR
        out.append({**line, 'file': wav, 'dur': round(dur, 2), 'words': [[round(w[0] - lead, 2), w[2]] for w in words]})
        print(f"{line['id']:10s} {line['scene']:9s} {line['at']:5.2f} → {line['at'] + dur:5.2f} / {SECONDS[line['scene']]}  {line['text']}")
    for a in out:
        assert a['at'] + a['dur'] <= SECONDS[a['scene']] + 0.001, f"เสียงล้นฉาก: {a['id']}"
    for a, b in zip(out, out[1:]):
        assert a['scene'] != b['scene'] or a['at'] + a['dur'] <= b['at'] + 0.001, f"เสียงซ้อนกัน: {a['id']} / {b['id']}"
    json.dump(out, open(os.path.join(ROOT, 'src/vo.json'), 'w'), ensure_ascii=False, indent=1)

asyncio.run(main())
