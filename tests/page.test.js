const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const PHONE = { width: 390, height: 844 };
const LAPTOP = { width: 1440, height: 900 };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
let server, browser, url;

test.before(async () => {
  // Served from a subfolder, as GitHub Pages does.
  server = http.createServer((req, res) => {
    const name = req.url.split('?')[0].replace(/^\/Christmas_Card\//, '') || 'index.html';
    const file = path.join(ROOT, name);
    if (!req.url.startsWith('/Christmas_Card/') || !fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(fs.readFileSync(file));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  url = `http://127.0.0.1:${server.address().port}/Christmas_Card/`;
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

async function open({ viewport = PHONE, letter, reducedMotion, slowFonts, touch, address = url } = {}) {
  const page = await browser.newPage({ viewport, reducedMotion, hasTouch: touch, isMobile: touch });
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  page.on('requestfailed', (r) => problems.push(`failed ${r.url()}`));
  page.on('request', (r) => { if (!/^(http:\/\/127|file:|data:)/.test(r.url())) problems.push(`outside ${r.url()}`); });
  if (letter !== undefined) await page.route('**/letter.js', (r) => r.fulfill({ contentType: 'text/javascript', body: letter }));
  if (slowFonts) await page.route('**/*.woff2', async (r) => { await new Promise((d) => setTimeout(d, 1000)); await r.continue(); });
  await page.goto(address, { waitUntil: slowFonts ? 'domcontentloaded' : 'load' });
  return { page, problems };
}
const reach = (page, scene, timeout) => page.waitForFunction((s) => document.body.dataset.scene === s, scene, { timeout });
const withLetter = (l) => `Card.letter = ${JSON.stringify({ to: 'Ana', message: 'Hello', closing: 'Love,', from: 'Sam', ...l })};`;
async function toLetter(page) {
  await page.mouse.click(100, 100);
  await reach(page, 'card', 2000);
  await page.click('#cover');
  await reach(page, 'letter', 3000);
}

test.describe('the page', { concurrency: 3 }, () => {
for (const [name, viewport] of [['phone', PHONE], ['laptop', LAPTOP]])
  test(`${name}: plays bloom, greeting, then the card`, async () => {
    const { page, problems } = await open({ viewport });
    assert.strictEqual(await page.evaluate(() => document.body.dataset.scene), 'bloom');
    await reach(page, 'greeting', 8000);
    await reach(page, 'card', 6000);
    assert.deepStrictEqual(problems, []);
    await page.close();
  });

test('a tap during the intro skips to the card', async () => {
  const { page } = await open();
  await page.mouse.click(100, 100);
  await reach(page, 'card', 1000);
  await page.close();
});

test('rotating the phone repaints to fill the screen', async () => {
  const { page } = await open();
  await page.waitForTimeout(1500);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(500);
  const box = await page.locator('#cloth').boundingBox();
  assert.ok(box.width >= 844 && box.height >= 390, JSON.stringify(box));
  await page.close();
});

test('reduced motion reaches the card quickly', async () => {
  const { page } = await open({ reducedMotion: 'reduce' });
  await reach(page, 'card', 5000);
  await page.close();
});

test('the cover opens with Enter', async () => {
  const { page } = await open();
  await page.mouse.click(100, 100);
  await reach(page, 'card', 1000);
  await page.waitForTimeout(1200);
  await page.focus('#cover');
  await page.keyboard.press('Enter');
  await reach(page, 'letter', 2000);
  await page.close();
});

test('a double click opens the cover once and it stays open', async () => {
  const { page } = await open();
  await page.mouse.click(100, 100);
  await reach(page, 'card', 1000);
  await page.dblclick('#cover');
  await page.waitForTimeout(2000);
  assert.strictEqual(await page.evaluate(() => document.body.dataset.scene), 'letter');
  await page.close();
});

test('letter text appears exactly as typed, in paragraphs', async () => {
  const message = '<b>Ñ "hi"</b> 🎄\n\nSecond';
  const { page, problems } = await open({ letter: withLetter({ message }) });
  await toLetter(page);
  assert.strictEqual(await page.textContent('#letter-to'), 'Dear Ana,');
  assert.deepStrictEqual(await page.locator('#letter-body p').allTextContents(), ['<b>Ñ "hi"</b> 🎄', 'Second']);
  assert.deepStrictEqual(problems, []);
  await page.close();
});

test('blank or missing fields leave no gaps', async () => {
  const { page } = await open({ letter: 'Card.letter = { to: "", message: "Hi" };' });
  await toLetter(page);
  assert.strictEqual(await page.textContent('#letter-to'), 'Dear you,');
  assert.strictEqual(await page.isVisible('#letter-from'), false);
  assert.strictEqual(await page.isVisible('#letter-closing'), false);
  await page.close();
});

test('a typing mistake in letter.js is explained on the card', async () => {
  const { page } = await open({ letter: 'Card.letter = { to: "Ana' });
  await toLetter(page);
  assert.match(await page.textContent('#letter-body'), /letter\.js/);
  await page.close();
});

test('a very long letter scrolls to the end, and can be watched again', async () => {
  const message = Array.from({ length: 40 }, (_, i) => `Paragraph ${i + 1}`).join('\n\n');
  const { page } = await open({ letter: withLetter({ message }) });
  await toLetter(page);
  await page.waitForTimeout(1800);
  const again = page.getByRole('button', { name: 'Watch again' });
  await again.scrollIntoViewIfNeeded();
  const box = await again.boundingBox();
  assert.ok(box.y >= 0 && box.y + box.height <= PHONE.height, JSON.stringify(box));
  await again.click();
  await reach(page, 'bloom', 1000);
  await page.close();
});

test('works when index.html is opened from disk', async () => {
  const { page, problems } = await open({ address: `file://${ROOT}/index.html` });
  await page.waitForTimeout(1000);
  await toLetter(page);
  assert.deepStrictEqual(problems, []);
  await page.close();
});

test('a tap before the fonts arrive is remembered', async () => {
  const { page, problems } = await open({ slowFonts: true });
  await page.mouse.click(100, 100);
  assert.strictEqual(await page.evaluate(() => document.body.dataset.scene), 'bloom');
  await reach(page, 'card', 3000);
  assert.deepStrictEqual(problems, []);
  await page.close();
});

const medium = withLetter({ to: 'Alexandra Catherine Santos', closing: 'Merry Christmas to you, with love,',
  message: [130, 80, 105, 45].map((n) => 'words and more '.repeat(9).slice(0, n)).join('\n\n') });
const letterBox = (page) => page.evaluate(() => {
  const l = document.getElementById('letter');
  return { extra: l.scrollHeight - l.clientHeight, sideways: l.scrollWidth - l.clientWidth,
    size: parseFloat(getComputedStyle(document.querySelector('#letter-body p')).fontSize) };
});

for (const [width, height] of [[390, 664], [390, 844], [412, 780], [1440, 900]])
  test(`a medium letter fits without scrolling at ${width}x${height}`, async () => {
    const { page } = await open({ viewport: { width, height }, letter: medium });
    await toLetter(page);
    await page.waitForTimeout(1800);
    const box = await letterBox(page);
    assert.ok(box.extra <= 0 && box.sideways <= 0 && box.size >= 15, JSON.stringify(box));
    await page.close();
  });

test('touch: tap to skip, tap to open, swipe the letter, watch again', async () => {
  const message = Array.from({ length: 40 }, (_, i) => `Paragraph ${i + 1}`).join('\n\n');
  const { page, problems } = await open({ viewport: { width: 390, height: 664 }, touch: true, letter: withLetter({ message }) });
  await page.touchscreen.tap(195, 300);
  await reach(page, 'card', 1500);
  await page.tap('#cover');
  await reach(page, 'letter', 3000);
  await page.waitForTimeout(1800);
  const cdp = await page.context().newCDPSession(page);
  const finger = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 195, y }] : [] });
  await finger('touchStart', 450);
  for (let y = 440; y >= 150; y -= 10) await finger('touchMove', y);
  await finger('touchEnd');
  await page.waitForTimeout(300);
  assert.ok(await page.evaluate(() => document.getElementById('letter').scrollTop) > 200);
  assert.strictEqual(await page.evaluate(() => scrollY), 0);
  const again = page.getByRole('button', { name: 'Watch again' });
  await again.scrollIntoViewIfNeeded();
  assert.ok((await again.boundingBox()).height >= 44);
  await again.tap();
  await reach(page, 'bloom', 1000);
  assert.deepStrictEqual(problems, []);
  await page.close();
});

test('touch: rotating with the letter open keeps it on screen and reachable', async () => {
  const { page } = await open({ viewport: { width: 390, height: 664 }, touch: true, letter: medium });
  await page.touchscreen.tap(195, 300);
  await reach(page, 'card', 1500);
  await page.tap('#cover');
  await page.waitForTimeout(1800);
  await page.setViewportSize({ width: 844, height: 340 });
  await page.waitForTimeout(1800);
  const card = await page.locator('#letter').boundingBox();
  assert.ok(card.x >= 0 && card.y >= 0 && card.x + card.width <= 844 && card.y + card.height <= 340, JSON.stringify(card));
  const again = page.getByRole('button', { name: 'Watch again' });
  await again.scrollIntoViewIfNeeded();
  await again.tap();
  await reach(page, 'bloom', 1000);
  await page.close();
});
});
