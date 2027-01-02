// The book: the big popup once a day, the small card once in a visit, never both.
//   node tests/popups.js [address]
const { run } = require('./lib');
run('popups', async ({ browser: b, base: B, check: T }) => {
  const ctx = async (o = {}) => {
    const ph = !o.desk;
    const c = await b.newContext({
      viewport: ph ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      screen: ph ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      isMobile: ph,
      hasTouch: ph,
      reducedMotion: 'reduce',
    });
    if (!o.fresh)
      await c.addInitScript(() => {
        try {
          localStorage.getItem('sa-book-ask') || localStorage.setItem('sa-book-ask', Date.now());
        } catch (e) {}
      });
    return c;
  };
  const watch = async (p, u, ms, act) => {
    await p.goto(B + u, { waitUntil: 'domcontentloaded', referer: B + '/' });
    let card = 0,
      ask = 0,
      was = false;
    const t = Date.now();
    let at = 0;
    while (Date.now() - t < ms) {
      const r = await p.evaluate(() => [!!document.querySelector('.bkb.is-open'), !!document.querySelector('.bka.is-in')]);
      if (r[0] && !was) {
        card++;
        at = Date.now() - t;
      }
      was = r[0];
      if (r[1]) ask = 1;
      if (r[0] && act === 'quick') break;
      await p.waitForTimeout(100);
    }
    return { card, ask, at };
  };
  const jobs = [
    async () => {
      const c = await ctx(),
        p = await c.newPage();
      const a = await watch(p, '/updates/', 13000);
      T(a.card === 1, 'first page: once ' + JSON.stringify(a));
      T(await p.evaluate(() => !document.querySelector('.bkb.is-open')), 'goes away by itself');
      for (const u of ['/activities/', '/', '/blog/']) {
        const r = await watch(p, u, 7000);
        T(!r.card && !r.ask, u + ' no repeat ' + JSON.stringify(r));
      }
      await p.goto(B + '/', { waitUntil: 'domcontentloaded', referer: B + '/' });
      await p.waitForTimeout(1200);
      await p.tap('.bkb-fab');
      await p.waitForTimeout(800);
      T(await p.evaluate(() => !!document.querySelector('.bkb.is-open')), 'round button still opens it');
      await p.evaluate(() => {
        const v = JSON.parse(localStorage.getItem('sa-book-visit'));
        v.last -= 31 * 6e4;
        v.start -= 31 * 6e4;
        localStorage.setItem('sa-book-visit', JSON.stringify(v));
      });
      const p2 = await c.newPage();
      const n = await watch(p2, '/contact/', 7500);
      T(n.card === 1, 'next visit: once again ' + JSON.stringify(n));
      const p3 = await c.newPage();
      const q = await watch(p3, '/courses/', 6500);
      T(!q.card, 'another tab: no repeat ' + JSON.stringify(q));
      await c.close();
    },
    async () => {
      const c = await ctx(),
        p = await c.newPage();
      await watch(p, '/updates/', 9000, 'quick');
      const q = await watch(p, '/activities/', 9000);
      T(q.card === 1, 'left at once: shown on the next page ' + JSON.stringify(q));
      const r = await watch(p, '/blog/', 6500);
      T(!r.card, 'then no more ' + JSON.stringify(r));
      await c.close();
    },
    async () => {
      const c = await ctx({ fresh: 1 }),
        p = await c.newPage();
      const a = await watch(p, '/updates/', 11000);
      T(a.ask && !a.card, 'new visitor: the big popup, no card ' + JSON.stringify(a));
      for (const u of ['/', '/blog/', '/contact/']) {
        const r = await watch(p, u, 7000);
        T(!r.card && !r.ask, u + ' after the big popup nothing ' + JSON.stringify(r));
      }
      await c.close();
    },
    async () => {
      const c = await ctx({ desk: 1 }),
        p = await c.newPage();
      const a = await watch(p, '/', 12500);
      T(a.card === 1, 'computer Home once ' + JSON.stringify(a));
      const r = await watch(p, '/', 7500);
      T(!r.card, 'computer Home no repeat ' + JSON.stringify(r));
      await c.close();
    },
  ];
  return jobs;
}, 4);
