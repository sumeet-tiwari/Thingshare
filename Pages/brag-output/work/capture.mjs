// Usage: node capture.mjs stills t1,t2,...   -> work/stills/still-<t>.png
//        node capture.mjs video              -> work/video-silent.mp4 (600 frames piped to ffmpeg)
import { createRequire } from 'module';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const req = createRequire('C:/Users/16476/OneDrive/Documents/Personal/App/TAPSMART/package.json');
const { chromium } = req('playwright');
const ffmpeg = createRequire(path.join(here, 'tools/package.json'))('ffmpeg-static');

const FPS = 30, DURATION = 20;
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.join(here, 'video.html')).href, { waitUntil: 'networkidle' });
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => (i.onload = i.onerror = r))));
});
const interOk = await page.evaluate(() => document.fonts.check('800 40px Inter'));
console.log('Inter loaded:', interOk);

const shot = async (t) => {
  await page.evaluate((t) => window.render(t), t);
  return page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1080, height: 1920 } });
};

const mode = process.argv[2];
if (mode === 'stills') {
  const dir = path.join(here, 'stills');
  fs.mkdirSync(dir, { recursive: true });
  for (const s of process.argv[3].split(',')) {
    fs.writeFileSync(path.join(dir, `still-${s}.png`), await shot(parseFloat(s)));
  }
} else {
  const out = path.join(here, 'video-silent.mp4');
  const ff = spawn(ffmpeg, ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-r', String(FPS), out],
    { stdio: ['pipe', 'ignore', 'inherit'] });
  const total = FPS * DURATION;
  for (let i = 0; i < total; i++) {
    const buf = await shot(i / FPS);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 60 === 0) console.log('frame', i);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log('wrote', out);
}
await browser.close();
