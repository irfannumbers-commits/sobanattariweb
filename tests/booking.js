// Every "Book a Session" button of every page opens the picture popup, and its button opens the form in a new tab.
//   node tests/booking.js [address]
const fs = require('fs'), path = require('path');
const { run, ROOT } = require('./lib');
const map = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const L = [...new Set([...map.matchAll(/<loc>https:\/\/www\.sobanattari\.com([^<]*)</g)].map((m) => m[1] || '/'))];
const init = () => {
  try {
    localStorage.setItem('sa-book-ask', Date.now());
    localStorage.setItem('sa-book-visit', JSON.stringify({ start: Date.now(), last: Date.now(), asked: 1, card: 1 }));
  } catch (e) {}
  window.open = (u, t, f) => {
    window.OPENED = [u, t];
  };
};
run('booking', async ({ browser: b, base: B, check: T }) => {
  let i = 0;
  const one = async () => {
    while (i < L.length) {
      const k = i++,
        u = L[k],
        ph = k % 3 !== 0,
        [w, h] = ph
          ? [
              [360, 688],
              [320, 568],
            ][k % 2]
          : [1280, 800];
      const c = await b.newContext({ viewport: { width: w, height: h }, screen: { width: w, height: h }, isMobile: ph, hasTouch: ph, reducedMotion: 'reduce' });
      await c.addInitScript(init);
      await c.route(/\.(mp4|jpg|png|jpeg)(\?|$)/i, (r) => r.abort());
      const p = await c.newPage();
      const m = u + ' ' + w;
      p.on('pageerror', (e) => T(0, m + ' ' + e.message));
      try {
        await p.goto(B + u, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await p.waitForTimeout(500);
        const n = await p.evaluate(() => document.querySelectorAll('a[href*="book-session"], .card-cta, [data-book-trigger]').length);
        T(n > 0, m + ' has a Book button');
        const r = await p.evaluate(async () => {
          const o = [];
          for (const e of document.querySelectorAll('a[href*="book-session"], .card-cta, [data-book-trigger]')) {
            e.click();
            await new Promise((r) => setTimeout(r, 30));
            const c = document.querySelector('.lv-wrap:not([hidden]) .lv-card');
            const q = c && c.getBoundingClientRect();
            o.push(
              !!c &&
                !document.querySelector('#booking-modal') &&
                c.querySelector('.lv-title').textContent === 'Invite Soban Attari' &&
                c.querySelectorAll('.lv-kinds li').length === 5 &&
                /One-to-One Session.*video call.*Coming soon/.test(c.querySelector('.lv-soon').textContent) &&
                !!c.querySelector('.lv-pic img') &&
                q.right <= innerWidth &&
                q.left >= 0 &&
                q.height <= innerHeight,
            );
            c && c.querySelector('.lv-stay').click();
            await new Promise((r) => setTimeout(r, 10));
          }
          return o;
        });
        T(r.every(Boolean), m + ' every button opens it ' + r.join());
        if (ph) {
          await p.tap('.sa-tab [data-nav-dock=more]');
          await p.waitForTimeout(450);
          await p.tap('.sd-book');
          await p.waitForTimeout(400);
          T(
            await p.evaluate(() => {
              const q = document.querySelector('.lv-go');
              if (!q) return 0;
              const z = q.getBoundingClientRect();
              return document.elementFromPoint(z.left + 20, z.top + 20) === q;
            }),
            m + ' from the side menu, in front',
          );
          await p.tap('.lv-go');
        } else {
          await p.click('.nav-cta');
          await p.waitForTimeout(300);
          await p.keyboard.press('Escape');
          await p.waitForTimeout(100);
          T(await p.evaluate(() => document.querySelector('.lv-wrap').hidden && document.activeElement.matches('.nav-cta')), m + ' Escape closes, focus returns');
          await p.click('.nav-cta');
          await p.waitForTimeout(300);
          await p.click('.lv-go');
        }
        await p.waitForTimeout(150);
        T(
          await p.evaluate(
            () =>
              window.OPENED && window.OPENED[0] === 'https://forms.gle/5jdV6iNP5XoudCB8A' && window.OPENED[1] === '_blank' && document.querySelector('.lv-wrap').hidden,
          ),
          m + ' opens the form',
        );
      } catch (e) {
        T(0, m + ' ' + e.message.split('\n')[0]);
      }
      await c.close();
    }
  };
  const shared = async () => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await c.addInitScript(init);
    const p = await c.newPage();
    await p.goto(B + '/#book-session', { waitUntil: 'load' });
    await p.waitForTimeout(900);
    T(await p.evaluate(() => !!document.querySelector('.lv-wrap:not([hidden]) .lv-kinds li')), 'shared link opens it');
    await p.evaluate(() => {
      document.querySelector('.lv-stay').click();
      window.SA_LEAVE('https://wa.me/?text=a');
    });
    await p.waitForTimeout(200);
    T(
      await p.evaluate(
        () =>
          document.querySelector('.lv-kinds').hidden &&
          document.querySelector('.lv-soon').hidden &&
          document.querySelector('.lv-note').hidden &&
          getComputedStyle(document.querySelector('.lv-soon')).display === 'none',
      ),
      'other links: nothing extra',
    );
    await c.close();
  };
  return [one, one, one, one, shared];
}, 4);
