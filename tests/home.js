// Home: the opening screen on 14 screen sizes, slow lines, late files, the film and the changing headline.
//   node tests/home.js [address]
const { run, size, OUTSIDE } = require('./lib');
run('home', async ({ browser: b, base: B, check: T }) => {
  const live = /sobanattari/.test(B), J = [];
  const ctx = async (w, h, o = {}) => {
    const c = await b.newContext({ ...size(w, h), ...(o.rm ? { reducedMotion: 'reduce' } : {}) });
    await c.addInitScript(
      (o) => {
        try {
          localStorage.setItem('sa-book-ask', Date.now());
          localStorage.setItem('sa-book-visit', JSON.stringify({ start: Date.now(), last: Date.now(), asked: 1, card: 1 }));
        } catch (e) {}
        if (o.net) Object.defineProperty(navigator, 'connection', { value: Object.assign(new EventTarget(), o.net) });
        const S = (window.__S = {});
        document.addEventListener('sa:go', () => (S.go = performance.now()));
        document.addEventListener('sa:opened', () => (S.open = performance.now()));
      },
      { net: o.net || null },
    );
    const p = await c.newPage();
    p.E = [];
    p.on('pageerror', (e) => p.E.push(e.message));
    p.on('console', (m) => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && p.E.push(m.text()));
    await p.route(OUTSIDE, (r) => r.abort());
    return [c, p];
  };
  const opened = (p, t = 12000) =>
    p
      .waitForFunction(() => window.__S && __S.open, null, { timeout: t })
      .then(
        () => 1,
        () => 0,
      );
  for (const [w, h] of [
    [280, 653],
    [320, 568],
    [360, 640],
    [360, 800],
    [390, 844],
    [430, 932],
    [600, 960],
    [740, 360],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1280, 720],
    [1440, 900],
    [1920, 1080],
  ])
    J.push(async () => {
      const [c, p] = await ctx(w, h);
      const n = w + 'x' + h;
      await p.addInitScript(() => {
        new MutationObserver(() => {
          if (document.documentElement.classList.contains('film-go') && !window.__L) {
            window.__L = 1;
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                const R = (e) => {
                    const r = document.createRange();
                    r.selectNodeContents(e);
                    return r.getBoundingClientRect();
                  },
                  b = document.querySelectorAll('.film-name b');
                const A = document.getAnimations().filter((a) => a.effect.target && a.effect.target.closest && a.effect.target.closest('.film-intro')),
                  was = A.map((a) => a.currentTime);
                A.forEach((a) => (a.currentTime = 5500));
                const x = R(b[0]),
                  y = R(b[1]),
                  u = R(document.querySelector('#navbar .logo-line-1')),
                  v = R(document.querySelector('#navbar .logo-line-2'));
                window.__L = { dx: x.left - u.left, dr: y.right - v.right, dy: (x.top + x.bottom) / 2 - (u.top + u.bottom) / 2 };
                A.forEach((a, i) => (a.currentTime = was[i]));
              }),
            );
          }
        }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
      });
      await p.goto(B + '/', { waitUntil: 'commit' });
      await p.mouse.move(w / 2, h / 2);
      if (w >= 1000) await p.mouse.wheel(0, 600);
      T(await opened(p), n + ' opens');
      const r = await p.evaluate(() => {
        const o = (s) => {
          const e = document.querySelector(s);
          return e ? +getComputedStyle(e).opacity : null;
        };
        return {
          intro: !!document.querySelector('.film-intro'),
          hold: document.documentElement.classList.contains('film-hold'),
          L: window.__L,
          nav: o('#navbar'),
          h1: o('.hero-headline'),
          sub: o('.hero-subtext'),
          lab: o('.hero-label'),
          y: scrollY,
          over: Math.max(document.documentElement.scrollWidth, innerWidth) - screen.width,
          em: !!document.querySelector('#hero-cycle-text em'),
          an: document
            .getAnimations()
            .filter((a) => a.effect.target && a.effect.target.closest && a.effect.target.closest('#navbar') && a.effect.getTiming().duration > 6000).length,
          go: __S.go,
          open: __S.open,
        };
      });
      T(!r.intro && !r.hold, n + ' screen gone');
      T(r.nav === 1 && r.h1 === 1 && r.sub > 0.5 && r.lab > 0.5, n + ' top visible ' + JSON.stringify(r));
      T(r.y === 0, n + ' at the top ' + r.y);
      T(r.over <= 0, n + ' no overflow ' + r.over);
      T(r.em, n + ' gold word');
      T(!r.an, n + ' moves let go');
      T(r.L && Math.abs(r.L.dx) < 1.5 && Math.abs(r.L.dr) < 1.5 && Math.abs(r.L.dy) < 1.5, n + ' lands on the logo ' + JSON.stringify(r.L));
      await p.waitForTimeout(1500);
      const q = await p.evaluate(() => {
        const v = document.querySelector('.hero-video');
        return {
          play: !v.paused && v.currentTime > 0,
          main: !!window.SITE_UPDATES,
          n: document.querySelectorAll('script[src="/main.js"]').length,
          secs: [...document.querySelectorAll('section,footer')].filter((e) => e.offsetHeight < 40 && getComputedStyle(e).display !== 'none').map((e) => e.id),
          pre: !!document.querySelector('script[type=speculationrules]'),
        };
      });
      T(q.play, n + ' video plays');
      T(q.main && q.n === 1, n + ' main.js once ' + q.n);
      T(!q.secs.length, n + ' sections there ' + q.secs);
      T(q.pre, n + ' ahead of the tap');
      await p.evaluate(() => scrollTo({ top: 1500, behavior: 'instant' }));
      T((await p.evaluate(() => scrollY)) > 1000, n + ' scrolls');
      T(!p.E.length, n + ' errors ' + p.E);
      await c.close();
    });
  J.push(async () => {
    const [c, p] = await ctx(390, 844);
    await p.route('**/main.js*', (r) => r.abort());
    await p.goto(B + '/', { waitUntil: 'commit' });
    T(await opened(p), 'without main.js it still opens');
    T(
      await p.evaluate(() => !document.querySelector('.film-intro') && +getComputedStyle(document.querySelector('.hero-headline')).opacity === 1),
      'without main.js the top is there',
    );
    await c.close();
  });
  if (!live) {
    J.push(async () => {
      const [c, p] = await ctx(390, 844);
      await p.route('**/styles.css*', async (r) => {
        await new Promise((f) => setTimeout(f, 9000));
        r.continue();
      });
      await p.goto(B + '/', { waitUntil: 'commit' });
      await p.waitForTimeout(8000);
      const a = await p.evaluate(() => {
        const i = document.querySelector('.film-intro');
        return !!i && !document.documentElement.classList.contains('film-go') && document.querySelector('.film-in').getBoundingClientRect().width > 0;
      });
      T(a, 'styles 9s late: the name stays, no empty blue');
      T(await opened(p, 6000), 'styles 9s late: then it opens');
      await c.close();
    });
    J.push(async () => {
      const [c, p] = await ctx(390, 844);
      await p.route(/hero-poster/, async (r) => {
        await new Promise((f) => setTimeout(f, 6000));
        r.continue();
      });
      await p.goto(B + '/', { waitUntil: 'commit' });
      T(await opened(p, 5000), 'picture late: opens anyway');
      await c.close();
    });
  }
  J.push(async () => {
    const [c, p] = await ctx(390, 844, { rm: 1 });
    await p.goto(B + '/');
    await p.waitForTimeout(700);
    T(
      await p.evaluate(() => !document.querySelector('.film-intro') && !!window.SITE_UPDATES && !document.documentElement.classList.contains('film')),
      'less motion: no loading screen',
    );
    T(!p.E.length, 'less motion errors ' + p.E);
    await c.close();
  });
  for (const [nm, net, plays] of [
    ['3g', { effectiveType: '3g', saveData: false }, 1],
    ['2g', { effectiveType: '2g', saveData: false }, 0],
    ['save', { effectiveType: '4g', saveData: true }, 0],
  ])
    J.push(async () => {
      const [c, p] = await ctx(390, 844, { net });
      let vid = 0,
        at = 0;
      p.on('request', (r) => {
        if (/VideoHero/.test(r.url())) {
          vid++;
          at = at || Date.now();
        }
      });
      await p.goto(B + '/', { waitUntil: 'commit' });
      T(await opened(p), nm + ' opens');
      const t = Date.now();
      await p.waitForTimeout(plays ? 6500 : 3500);
      // on 3G the film waits for the opening (on 4G it is asked for about 1600 ms before it); a slow computer notices the opening a little late
      T(plays ? vid > 0 && at > t - 700 : vid === 0, nm + ' video ' + vid + ' ' + (at - t));
      T(await p.evaluate(() => /hero-poster/.test(document.querySelector('.hero-video').poster)), nm + ' picture');
      T(!p.E.length, nm + ' errors ' + p.E);
      await c.close();
    });
  // the doors (the book and the events): one open at a time, its text above its button, everything inside the door
  for (const [w, h] of [[280, 653], [320, 568], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 800], [1920, 1080]])
    J.push(async () => {
      const [c, p] = await ctx(w, h);
      await p.goto(B + '/');
      await p.waitForFunction(() => document.querySelector('.fd.is-open') && !document.querySelector('.film-intro'), null, { timeout: 15000 });
      await p.evaluate(() => (document.documentElement.style.scrollBehavior = 'auto'));
      const many = await p.locator('.fd').count();
      T(many >= 1 && many <= 4 && (await p.locator('.fd.is-open .fd-book').count()) === 1, 'doors ' + w + ': ' + many + ', the book first');
      for (let i = 0; i < many; i++) {
        if (i) {
          await p.locator('.fd-tab').nth(i).evaluate((e) => e.scrollIntoView({ block: 'center' }));
          await p.locator('.fd-tab').nth(i).click();
        }
        await p.waitForTimeout(1100);
        const bad = await p.evaluate((i) => {
          const li = document.querySelectorAll('.fd')[i], box = (s) => li.querySelector(s).getBoundingClientRect(), d = li.getBoundingClientRect(), cta = box('.fd-cta'), tx = box('.fd-tx');
          return [
            document.querySelectorAll('.fd.is-open').length !== 1 || !li.classList.contains('is-open') ? 'not the only open one' : '',
            tx.bottom > cta.top + 1 || cta.bottom > d.bottom - 6 || tx.top < d.top + 6 ? 'text or button does not fit' : '',
            tx.right > d.right - 5 || cta.right > d.right - 5 ? 'too wide' : '',
            document.elementFromPoint(cta.left + cta.width / 2, cta.top + cta.height / 2)?.closest('.fd-cta') || cta.top > innerHeight - 60 ? '' : 'the button is covered',
            document.documentElement.scrollWidth > innerWidth ? 'sideways' : '',
          ].filter(Boolean).join(', ');
        }, i);
        T(!bad, 'door ' + i + ' at ' + w + ': ' + bad);
      }
      T(!p.E.length, 'doors errors ' + p.E);
      await c.close();
    });
  J.push(async () => {   // with the keyboard, and the popup before the registration form
    const [c, p] = await ctx(1280, 800);
    await p.goto(B + '/');
    await p.waitForFunction(() => document.querySelector('.fd.is-open') && !document.querySelector('.film-intro'), null, { timeout: 15000 });
    await p.locator('.fd .fd-cta').first().click();
    await p.waitForTimeout(700);
    T(await p.evaluate(() => !!document.querySelector('.lv-wrap:not([hidden])')), 'doors: the popup before the book form');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(500);
    if ((await p.locator('.fd').count()) > 1) {
      await p.locator('.fd-tab').nth(1).focus();
      await p.keyboard.press('Enter');
      const on = await p.waitForFunction(() => document.activeElement === document.querySelectorAll('.fd')[1].querySelector('.fd-cta'), null, { timeout: 4000 }).catch(() => 0);
      T(on, 'doors: the keyboard goes on to the button');
    }
    await c.close();
  });
  for (const h of ['books', 'about', 'social-platforms'])
    J.push(async () => {
      const [c, p] = await ctx(390, 844);
      await p.goto(B + '/#' + h);
      await p.waitForTimeout(1800);
      const y = await p.evaluate((h) => document.getElementById(h).getBoundingClientRect().top, h);
      T(Math.abs(y) < 160, '#' + h + ' ' + y);
      T(await p.evaluate(() => !document.querySelector('.film-intro')), '#' + h + ' no screen');
      await c.close();
    });
  J.push(async () => {
    const [c, p] = await ctx(390, 844);
    await p.goto(B + '/updates/');
    await p.waitForTimeout(500);
    await p.tap('.sa-tab a[href="/"]');
    await p.waitForURL(B + '/');
    await p.waitForTimeout(1500);
    T(
      await p.evaluate(() => !document.querySelector('.film-intro') && !document.documentElement.classList.contains('film') && !!window.SITE_UPDATES),
      'from another page: no screen',
    );
    const t1 = await p.textContent('#hero-cycle-text');
    await p.waitForTimeout(3600);
    T((await p.textContent('#hero-cycle-text')) !== t1, 'headline changes');
    T(await p.evaluate(() => !!document.querySelector('#hero-cycle-text em')), 'gold word after a change');
    T(!p.E.length, 'errors ' + p.E);
    await c.close();
  });
  return J;
}, 3);
