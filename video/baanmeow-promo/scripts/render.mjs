// Render MP4 1080×1920 60fps H.264 · ใช้: npm run render [-- --stills]
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import {execFileSync} from 'child_process';

const browserExecutable = process.env.CHROME_PATH || null;
const v2 = process.argv.includes('--v2');
const out = v2 ? 'out/baanmeow-promo-v2.mp4' : 'out/baanmeow-promo-v1-genz.mp4';
// --remux: เรนเดอร์เฉพาะเสียงใหม่แล้วประกบกับภาพเดิม (ใช้เมื่อแก้แต่เสียง) → <ชื่อเดิม>-novo.mp4
const remux = process.argv.includes('--remux');
const AF = 'volume=-1.5dB,alimiter=limit=0.8:level=false';
// --remux ใช้กับ V1: เสียงชุดใหม่แบบไม่มีเสียงพูด
const inputProps = remux ? {noVoice: true} : {};
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const composition = await selectComposition({serveUrl, id: v2 ? 'BaanMeowPromoV2' : 'BaanMeowPromo', browserExecutable, inputProps});
fs.mkdirSync('out/stills', {recursive: true});
const stills = process.argv.find((a) => a.startsWith('--stills'));
if (remux) {
  const wav = v2 ? 'out/.audio-v2.wav' : 'out/.audio-v1.wav';
  await renderMedia({serveUrl, composition, browserExecutable, inputProps, codec: 'wav', outputLocation: wav, concurrency: 2});
  const dest = out.replace('.mp4', '-novo.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', out, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', AF, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', dest]);
  fs.rmSync(wav);
  console.log('done → ' + dest);
} else if (stills) {
  const dir = v2 ? 'out/stills-v2' : 'out/stills';
  fs.mkdirSync(dir, {recursive: true});
  const list = stills.includes('=') ? stills.split('=')[1].split(',').map(Number) : [0, 2.5, 5, 6.8, 7.7, 9.6, 11, 12.3, 14, 16, 18.3, 19.4, 21.8, 23, 24.5, 27.5, 29.5, 31, 33.8, 34.98];
  for (const sec of list) {
    await renderStill({serveUrl, composition, browserExecutable, frame: Math.min(composition.durationInFrames - 1, Math.round(sec * 60)), output: `${dir}/t${sec.toFixed(2).padStart(5, '0')}.jpg`, imageFormat: 'jpeg', scale: 0.4});
  }
} else {
  let last = 0;
  await renderMedia({
    serveUrl, composition, browserExecutable, codec: 'h264', outputLocation: 'out/.raw.mp4',
    crf: 18, imageFormat: 'jpeg', jpegQuality: 95, pixelFormat: 'yuv420p', audioBitrate: '192k', concurrency: 4,
    onProgress: ({progress}) => { if (progress - last >= 0.1) { last = progress; console.log(Math.round(progress * 100) + '%'); } },
  });
  // แปลงช่วงสีเป็น TV range / BT.709 ให้สีตรงบนมือถือและ TikTok (ต้องมี ffmpeg ในเครื่อง)
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', 'out/.raw.mp4', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-af', AF, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', out]);
  fs.rmSync('out/.raw.mp4');
  console.log('done → ' + out);
}
