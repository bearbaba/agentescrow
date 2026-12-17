// Real screenshots of the live app for visual QA (judge's-eye check).
import { chromium } from 'playwright-core';
import fs from 'fs';
const URL = process.env.APP_URL || 'http://127.0.0.1:4173';
const exe = process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.route('**/*', async route => {
  const req = route.request();
  try {
    const headers = { ...req.headers() }; delete headers['host']; delete headers['content-length'];
    const resp = await fetch(req.url(), { method: req.method(), headers,
      body: ['GET', 'HEAD'].includes(req.method()) ? undefined : req.postDataBuffer() });
    const body = Buffer.from(await resp.arrayBuffer());
    const rh = {}; resp.headers.forEach((v, k) => { if (!['content-encoding', 'content-length', 'transfer-encoding'].includes(k)) rh[k] = v; });
    await route.fulfill({ status: resp.status, headers: rh, body });
  } catch (e) { await route.abort(); }
});
fs.mkdirSync('../screenshots', { recursive: true });
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => /GEN/.test(document.querySelector('#live-stats')?.innerText || '')
  && !/Reading/.test(document.querySelector('#live-stats')?.innerText || ''), null, { timeout: 60000 })
  .catch(() => console.log('stats timeout'));
console.log('STATS:', (await page.locator('#live-stats').innerText()).replace(/\n/g, ' | '));
await page.waitForTimeout(1500);
await page.screenshot({ path: '../screenshots/overview.png' });
for (const view of ['jobs', 'verdicts', 'act', 'txs', 'how']) {
  await page.locator(`[data-view="${view}"]`).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `../screenshots/${view}.png` });
  console.log('shot', view);
}
await ctx.close(); await browser.close();
console.log('done');
