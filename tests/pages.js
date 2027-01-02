// Every page on five screen sizes: nothing wider than the screen, no errors, no missing file.
//   node tests/pages.js [address]
const { run, bookSeen, OUTSIDE, pages } = require('./lib');
run('pages', async ({ browser, base, check }) => {
  const todo = pages();
  return [0, 1, 2, 3].map(() => async () => {
    const c = await browser.newContext();
    await c.route(OUTSIDE, (r) => r.abort());
    await c.route(/VideoHero|ytimg|youtube\.com/, (r) => r.abort());
    await c.addInitScript(bookSeen);
    const p = await c.newPage();
    let errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(base) && !r.url().includes('/api/')) errors.push(r.status() + ' ' + r.url()); });
    while (todo.length) {
      const u = todo.shift();
      errors = [];
      await p.setViewportSize({ width: 320, height: 700 });
      await p.goto(base + u, { waitUntil: 'domcontentloaded' });
      await p.waitForTimeout(u === '/' ? 3500 : 400);
      for (const w of [320, 375, 768, 1280, 1920]) {
        await p.setViewportSize({ width: w, height: 800 });
        await p.waitForTimeout(80);
        const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        check(over <= 1, u + ' at ' + w + ': ' + over + 'px wider than the screen');
      }
      check(!errors.length, u + ': ' + [...new Set(errors)].join(' | '));
    }
    await c.close();
  });
}, 4);
