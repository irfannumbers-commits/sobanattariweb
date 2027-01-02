// Things that can go wrong, made to go wrong on purpose: the pages must still show their words and their menu.
//   node tests/faults.js [address]
const { run, size, bookSeen, OUTSIDE } = require('./lib');
const PAGES = ['/', '/updates/', '/videos/', '/programs/youth-talks/', '/contact/', '/soban-attari-biography/'];
const broken = (body) => (r) => r.fulfill({ status: 200, contentType: 'application/json', body });
const FAULTS = {
  'nothing wrong': {},
  'main.js does not arrive': { route: [/\/main\.js/, (r) => r.abort()], less: 1 },
  'JavaScript is off': { context: { javaScriptEnabled: false }, less: 1 },
  'no fonts': { route: [/fonts\.g/, (r) => r.abort()] },
  'no pictures': { route: [/\.(webp|jpe?g|png|mp4)(\?|$)/, (r) => r.abort()] },
  'browser storage is closed': { init: () => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new DOMException('closed', 'SecurityError'); } }); } },
  'YouTube is down': { route: [/\/api\//, (r) => r.abort()] },
  'YouTube answers nonsense': { route: [/\/api\//, broken('<html>')] },
  'YouTube answers nothing': { route: [/\/api\//, broken('{}')] },
};
// how many letters can be read, and how many are on the page but invisible
function readable() {
  let shown = 0, hidden = 0;
  const seen = new Map(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const opacity = (e) => {
    if (!e) return 1;
    if (!seen.has(e)) { const s = getComputedStyle(e); seen.set(e, s.visibility === 'hidden' ? 0 : s.opacity * opacity(e.parentElement)); }
    return seen.get(e);
  };
  while (walk.nextNode()) {
    const e = walk.currentNode.parentElement, text = walk.currentNode.data.trim();
    if (!text || e.closest('script, style, noscript, template, [aria-hidden="true"], #navbar, #hero-cycle-text, .fd:not(.is-open) .fd-in, .fd.is-open .fd-tab') || !e.getClientRects().length) continue;
    if (opacity(e) > 0.15) shown += text.length; else hidden += text.length;
  }
  return { shown, hidden, menu: !!document.querySelector('#navbar a'), loading: !!document.querySelector('.film-intro') };
}
run('faults', async ({ browser, base, check }) => {
  const open = async (path, f) => {
    const c = await browser.newContext(Object.assign(size(390, 844), f.context));
    await c.route(OUTSIDE, (r) => r.abort());
    if (f.route) await c.route(...f.route);
    await c.addInitScript(bookSeen);
    if (f.init) await c.addInitScript(f.init);
    const p = await c.newPage();
    p.errors = [];
    p.on('pageerror', (e) => p.errors.push(e.message));
    await p.goto(base + path, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(path === '/' ? 4300 : 1500);
    return p;
  };
  const jobs = [];
  for (const path of PAGES) {
    for (const name of Object.keys(FAULTS)) {
      jobs.push(async () => {
        const f = FAULTS[name], p = await open(path, f);
        const down = () => p.evaluate(async () => {   // down the page, so that everything comes in
          document.documentElement.style.scrollBehavior = 'auto';
          for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 16000); y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 35)); }
        });
        if (!f.context) { await down(); await p.waitForTimeout(900); }
        let r = await p.evaluate(readable);
        for (let i = 0; i < 8 && r.hidden >= 60; i++) {   // on a slow computer the page is still growing during the first scroll, and fading in takes longer
          if (i && !f.context) await down();
          await p.waitForTimeout(700);
          r = await p.evaluate(readable);
        }
        const n = path + ' (' + name + '): ';
        check(r.menu, n + 'no menu');
        check(f.context || !r.loading, n + 'the loading screen stays');
        check(r.shown > (f.less || path === '/videos/' ? 150 : 850), n + 'only ' + r.shown + ' letters to read');
        check(r.hidden < 60, n + r.hidden + ' letters are there but invisible');
        check(!p.errors.length, n + [...new Set(p.errors)].join(' | '));
        await p.context().close();
      });
    }
  }
  // A mistake in one event hides that event only (the first coming one gets a wrong date)
  const js = await (await fetch(base + '/main.js')).text();
  const coming = [...js.matchAll(/start: '([^']+)', end: '([^']+)'/g)].filter((m) => Date.parse(m[2]) > Date.now());
  if (coming.length) {
    const wrong = js.replace(coming[0][0], "start: '2027-13-45T21:00:00+05:00', end: '" + coming[0][2] + "'");
    for (const path of ['/updates/', '/']) {
      jobs.push(async () => {
        const count = () => [document.querySelectorAll('.ued-ev').length + document.querySelectorAll('.fds .fd').length, document.querySelectorAll('#mobile-menu a').length];
        const good = await open(path, {}), bad = await open(path, { route: [/\/main\.js/, (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: wrong })] });
        const a = await good.evaluate(count), b = await bad.evaluate(count);
        check(b[0] >= a[0] - 2 && b[0] > 0, path + ' (wrong date in one event): cards ' + a[0] + ' -> ' + b[0]);
        check(a[1] === b[1], path + ' (wrong date in one event): menu links ' + a[1] + ' -> ' + b[1]);
        check(!bad.errors.length, path + ' (wrong date in one event): ' + bad.errors);
        await good.context().close(); await bad.context().close();
      });
    }
  }
  return jobs;
}, 4);
