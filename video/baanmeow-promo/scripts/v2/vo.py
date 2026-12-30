"""เสียงพากย์ guide ของ V2: สังเคราะห์ทีละวลีด้วย edge-tts จาก scripts/v2/vo-lines.json
pip install edge-tts · รัน: python3 scripts/v2/vo.py [id ...]  (บทพูดจะถูกส่งไปที่บริการของ Microsoft)
ใช้เสียงจริงแทนได้: อัดทีละวลีแล้ววางทับ public/v2/vo/<id>.wav จากนั้นรัน python3 scripts/v2/vo.py --measure"""
import asyncio, json, os, ssl, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
OUT = os.path.join(ROOT, 'public/v2/vo')
LINES = json.load(open(os.path.join(ROOT, 'scripts/v2/vo-lines.json'), encoding='utf-8'))
VOICE, RATE, PITCH = 'th-TH-PremwadeeNeural', '+14%', '+5Hz'

def length(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))

async def say(key, text):
    import edge_tts, edge_tts.communicate
    ca = os.environ.get('SSL_CERT_FILE') or os.environ.get('REQUESTS_CA_BUNDLE')
    if ca:
        edge_tts.communicate._SSL_CTX = ssl.create_default_context(cafile=ca)
    mp3 = os.path.join(OUT, f'{key}.tmp.mp3')
    for attempt in range(5):
        try:
            words = []
            c = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH, boundary='WordBoundary', proxy=os.environ.get('HTTPS_PROXY'))
            with open(mp3, 'wb') as f:
                async for ch in c.stream():
                    if ch['type'] == 'audio': f.write(ch['data'])
                    elif ch['type'] == 'WordBoundary': words.append((ch['offset'] / 1e7, ch['duration'] / 1e7))
            break
        except edge_tts.exceptions.EdgeTTSException as e:
            print('retry', key, type(e).__name__)
            await asyncio.sleep(3 + attempt * 3)
    else:
        raise RuntimeError(f'TTS ไม่สำเร็จ: {key}')
    lead, end = max(0, words[0][0] - 0.03), words[-1][0] + words[-1][1] + 0.12
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(lead), '-to', str(end), '-i', mp3,
                    '-af', 'loudnorm=I=-15:TP=-2,afade=t=in:d=0.008', '-ar', '48000', '-ac', '1', os.path.join(OUT, f'{key}.wav')], check=True)
    os.remove(mp3)

async def main():
    os.makedirs(OUT, exist_ok=True)
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--measure' not in sys.argv:
        for key, text in LINES.items():
            if not args or key in args:
                await say(key, text)
    dur = {k: round(length(os.path.join(OUT, f'{k}.wav')), 2) for k in LINES}
    json.dump(dur, open(os.path.join(ROOT, 'src/v2/vo-durations.json'), 'w'), indent=1)
    print(dur, 'รวม', round(sum(dur.values()), 1))

asyncio.run(main())
