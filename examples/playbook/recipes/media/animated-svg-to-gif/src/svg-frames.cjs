// SVG with CSS animations -> numbered PNG frames.
// usage: node svg-frames.cjs <in.svg> <frames-dir> <width> <height> <seconds> <fps>
const { chromium } = require('playwright');
const path = require('path');
const { pathToFileURL } = require('url');

const [svg, out, ...nums] = process.argv.slice(2);
const [width, height, seconds, fps] = nums.map(Number);
if (!svg || !out || nums.length !== 4 || nums.some((n) => !(Number(n) > 0))) {
  console.error('usage: node svg-frames.cjs <in.svg> <frames-dir> <width> <height> <seconds> <fps>');
  process.exit(2);
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width, height }, colorScheme: 'dark' });
  await page.goto(pathToFileURL(path.resolve(svg)).href);
  const n = await page.evaluate(() => document.getAnimations().length);
  if (!n) { console.error('no animations found: every frame would be identical'); await browser.close(); process.exit(1); }
  const frames = Math.round(seconds * fps);
  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t; }), (i * 1000) / fps);
    await page.screenshot({ path: path.join(out, `f${String(i).padStart(4, '0')}.png`) });
  }
  await browser.close();
  console.log(`${n} animations, ${frames} frames`);
})();
