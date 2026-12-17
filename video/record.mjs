// Real screen recording of the live AGENTESCROW web app (Playwright +
// CDP screencast). No AI-generated imagery: every frame is the actual
// site reading the actual Studionet contract.
import { chromium } from 'playwright-core';
import fs from 'fs';
const URL = process.env.APP_URL || 'http://127.0.0.1:4173';
const exe = process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await ctx.newPage();
fs.mkdirSync('raw/frames', { recursive: true });
const cdp = await ctx.newCDPSession(page);
let fi = 0; const frameTs = [];
const t0ref = Date.now();
cdp.on('Page.screencastFrame', async ev => {
  const idx = fi++; frameTs.push({ idx, t: (Date.now() - t0ref) / 1000 });
  fs.writeFileSync(`raw/frames/${String(idx).padStart(6, '0')}.jpg`, Buffer.from(ev.data, 'base64'));
  try { await cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId }); } catch {}
});
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: 1280, maxHeight: 720, everyNthFrame: 1 });
// Route through Node fetch so live RPC reads work in this environment.
await page.route('**/*', async route => {
  const req = route.request();
  try {
    const headers = { ...req.headers() }; delete headers['host']; delete headers['content-length'];
    const resp = await fetch(req.url(), { method: req.method(), headers,
      body: ['GET', 'HEAD'].includes(req.method()) ? undefined : req.postDataBuffer() });
    const body = Buffer.from(await resp.arrayBuffer());
    const rh = {}; resp.headers.forEach((v, k) => { if (!['content-encoding', 'content-length', 'transfer-encoding'].includes(k)) rh[k] = v; });
    await route.fulfill({ status: resp.status, headers: rh, body });
  } catch (e) { console.log('route fail', req.url().slice(0, 90), e.message); await route.abort(); }
});
const scenes = [];
const mark = name => { scenes.push({ t: (Date.now() - t0ref) / 1000, name }); console.log(((Date.now() - t0ref) / 1000).toFixed(1), name); };
const wait = ms => page.waitForTimeout(ms);
await page.addInitScript(() => {
  addEventListener('DOMContentLoaded', () => {
    const d = document.createElement('div');
    d.id = 'cursor-dot';
    d.style.cssText = 'position:fixed;width:18px;height:18px;border-radius:50%;background:rgba(182,240,156,.9);border:2px solid #0b0f14;z-index:99999;pointer-events:none;transform:translate(-50%,-50%);left:-50px;top:-50px;transition:width .15s,height .15s';
    document.body.appendChild(d);
    addEventListener('mousemove', e => { d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; });
    addEventListener('mousedown', () => { d.style.width = '26px'; d.style.height = '26px'; });
    addEventListener('mouseup', () => { d.style.width = '18px'; d.style.height = '18px'; });
  });
});
async function moveClick(sel, label) {
  const el = page.locator(sel).first();
  await el.scrollIntoViewIfNeeded().catch(() => {});
  const box = await el.boundingBox();
  if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 25 });
  await wait(450);
  await el.click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(700);
  mark(label);
}
async function smoothScroll(dy, ms = 1600) {
  await page.mouse.move(760, 380, { steps: 8 });
  const steps = 28;
  for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await wait(ms / steps); }
}
mark('load');
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => /GEN/.test(document.querySelector('#live-stats')?.innerText || '')
  && !/Reading/.test(document.querySelector('#live-stats')?.innerText || ''), null, { timeout: 60000 })
  .catch(() => console.log('stats wait timeout'));
await wait(2500); mark('overview');
console.log('STATS:', (await page.locator('#live-stats').innerText().catch(() => '')).replace(/\n/g, ' | ').slice(0, 300));
await wait(4500);
await smoothScroll(560); mark('overview_features'); await wait(4500);
const slider = page.locator('#calc-bps');
if (await slider.count()) {
  await slider.scrollIntoViewIfNeeded(); await wait(600);
  const b = await slider.boundingBox();
  if (b) { await page.mouse.move(b.x + b.width * 0.95, b.y + b.height / 2, { steps: 20 }); await page.mouse.down();
    await page.mouse.move(b.x + b.width * 0.45, b.y + b.height / 2, { steps: 30 }); await page.mouse.up(); }
  mark('calculator'); await wait(4000);
}
await moveClick('[data-view="jobs"]', 'jobs');
await wait(5500);
await smoothScroll(620); mark('jobs_scroll'); await wait(5000);
await moveClick('[data-view="verdicts"]', 'verdicts');
await wait(5500);
await smoothScroll(680); mark('verdicts_scroll'); await wait(5500);
await moveClick('[data-view="act"]', 'act');
const cb = page.locator('#connect-btn');
const cbb = await cb.boundingBox();
if (cbb) await page.mouse.move(cbb.x + cbb.width / 2, cbb.y + cbb.height / 2, { steps: 25 });
mark('connect_hover'); await wait(3000);
await smoothScroll(700); mark('act_forms'); await wait(5000);
await moveClick('[data-view="txs"]', 'txs');
await wait(5000);
await smoothScroll(620); mark('txs_scroll'); await wait(4500);
await moveClick('[data-view="how"]', 'how');
await wait(5000);
await smoothScroll(600); mark('how_scroll'); await wait(4500);
await moveClick('[data-view="overview"]', 'final_overview');
await wait(5000);
mark('end');
await cdp.send('Page.stopScreencast').catch(() => {});
await wait(800);
fs.writeFileSync('raw/scenes.json', JSON.stringify(scenes, null, 1));
fs.writeFileSync('raw/frames.json', JSON.stringify(frameTs));
console.log('frames', fi);
await ctx.close(); await browser.close();
console.log('done');
