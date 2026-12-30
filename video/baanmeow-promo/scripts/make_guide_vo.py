"""สร้างเสียงพากย์ guide ด้วย edge-tts (เสียงไทยของ Microsoft) จากบทใน src/content.ts
pip install edge-tts · รัน: python3 scripts/make_guide_vo.py แล้ว npm run audio && npm run render
หมายเหตุ: บทพูดจะถูกส่งไปแปลงเป็นเสียงที่บริการของ Microsoft · ใส่เสียงคนจริงแทนได้โดยวางไฟล์ทับใน public/vo"""
import asyncio, json, os, re, ssl, subprocess
import edge_tts, edge_tts.communicate

ROOT = os.path.join(os.path.dirname(__file__), '..')
ca = os.environ.get('SSL_CERT_FILE') or os.environ.get('REQUESTS_CA_BUNDLE')
if ca:  # เครื่องที่ออกเน็ตผ่าน proxy องค์กร
    edge_tts.communicate._SSL_CTX = ssl.create_default_context(cafile=ca)
VOICE = 'th-TH-PremwadeeNeural'
src = open(os.path.join(ROOT, 'src/content.ts'), encoding='utf-8').read()
scenes = re.findall(r"id: '(\w+)', seconds: (\d+),.*?vo: '([^']*)'", src, re.S)

def clean(t):
    return re.sub(r'[\s!?.,…]', '', t)

def caps_of(sid):
    block = src[src.index(f"id: '{sid}'"):]
    block = block[block.index('caps: ['):block.index('\n  },')]
    return [(float(a), t) for a, _, t in re.findall(r"\[([\d.]+), ([\d.]+), '([^']*)'\]", block)]

def place(full, out, words, caps, sec, total):
    """ตัดเสียงเต็มประโยคเป็นวลีตามซับ แล้ววางให้เริ่มตรงเวลาของซับแต่ละอัน"""
    segs, i = [], 0
    for at, text in caps:
        start_i, got = i, ''
        while i < len(words) and len(got) < len(clean(text)):
            got += clean(words[i][2]); i += 1
        assert got == clean(text), f'ซับ "{text}" ไม่ตรงกับบทพูด (ได้ "{got}")'
        segs.append([at, words[start_i][0]])
    cuts = [max(0, s[1] - 0.02) for s in segs[1:]]
    ends = cuts + [total]
    starts = [0] + cuts
    lens = [e - s for s, e in zip(starts, ends)]
    t, parts, placed = 0.0, [], []
    for k, (at, _) in enumerate(segs):
        t = max(t, min(at, sec - 0.05 - sum(lens[k:])))
        parts.append(f'[0]atrim={starts[k]}:{ends[k]},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={max(0, lens[k] - 0.012)}:d=0.012,adelay={int(t * 1000)}:all=1[a{k}]')
        placed.append(round(t, 2)); t += lens[k]
    mix = ''.join(f'[a{k}]' for k in range(len(segs))) + f'amix=inputs={len(segs)}:normalize=0'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', full, '-filter_complex', ';'.join(parts + [mix]), '-ar', '48000', '-ac', '1', out], check=True)
    drift = [f'"{c[1]}" ซับ {c[0]} เสียง {p}' for c, p in zip(caps, placed) if abs(c[0] - p) > 0.15]
    if drift:
        print('  ⚠ ปรับ caps ใน content.ts:', sid_now, drift)
    return placed

def length(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))

async def say(text, rate, mp3):
    words = []
    c = edge_tts.Communicate(text, VOICE, rate=f'+{rate}%', pitch='+6Hz', boundary='WordBoundary', proxy=os.environ.get('HTTPS_PROXY'))
    with open(mp3, 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': words.append([ch['offset'] / 1e7, ch['duration'] / 1e7, ch['text']])
    return words

async def main():
    os.makedirs(os.path.join(ROOT, 'public/vo'), exist_ok=True)
    timing = {}
    for sid, sec, text in scenes:
        limit = int(sec) - 0.15
        mp3 = os.path.join(ROOT, f'public/vo/{sid}.tmp.mp3')
        for rate in (8, 16, 24, 32, 40):
            for attempt in range(4):  # บริการตัดการเชื่อมต่อเป็นครั้งคราว ลองซ้ำ
                try:
                    words = await say(text, rate, mp3)
                    break
                except edge_tts.exceptions.EdgeTTSException as e:
                    print('retry', sid, type(e).__name__)
                    await asyncio.sleep(3 + attempt * 3)
            else:
                raise RuntimeError(f'TTS ไม่สำเร็จ: {sid}')
            lead = max(0, words[0][0] - 0.03)          # ตัดเงียบหัวไฟล์
            end = words[-1][0] + words[-1][1] + 0.15   # และหางไฟล์
            if end - lead <= limit:
                break
        full = os.path.join(ROOT, f'public/vo/{sid}.full.tmp.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(lead), '-to', str(end), '-i', mp3,
                        '-af', 'loudnorm=I=-16:TP=-2', '-ar', '48000', '-ac', '1', full], check=True)
        os.remove(mp3)
        out = os.path.join(ROOT, f'public/vo/{sid}.wav')
        rel = [[w[0] - lead, w[1], w[2]] for w in words]
        global sid_now
        sid_now = sid
        placed = place(full, out, rel, caps_of(sid), int(sec), length(full))
        os.remove(full)
        timing[sid] = {'rate': rate, 'seconds': round(length(out), 2), 'phrase_starts': placed}
        print(sid, f'+{rate}%', timing[sid]['seconds'], '/', sec, placed)
    json.dump(timing, open(os.path.join(ROOT, 'docs/vo-timing.json'), 'w'), ensure_ascii=False, indent=1)

asyncio.run(main())
