// The contact form (Home and /contact/): what it refuses, what it says when an email app opens and when none does.
//   node tests/contact.js [address]
const { run, size, bookSeen, OUTSIDE } = require('./lib');
run('contact', async ({ browser, base, check }) => [['/contact/', 390], ['/contact/', 1280], ['/', 390], ['/', 320]].map(([path, w]) => async () => {
  const n = path + ' at ' + w + ': ';
  const c = await browser.newContext(Object.assign(size(w, 844), { permissions: ['clipboard-read', 'clipboard-write'] }));
  await c.route(OUTSIDE, (r) => r.abort());
  await c.addInitScript(bookSeen);
  const p = await c.newPage(), errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(base + path);
  await p.waitForTimeout(path === '/' ? 3500 : 500);
  const error = () => p.textContent('#cnt-error'), answer = () => p.textContent('#cnt-ok'), send = () => p.click('.cnt-submit');
  await send();
  check(await p.isVisible('#cnt-error'), n + 'an empty form must be stopped');
  await p.fill('#cnt-email', 'visitor@example.com');
  await p.fill('#cnt-msg', 'Hello & two');
  for (const fake of ['1111111', '12345678', '12345']) {
    await p.fill('#cnt-phone', fake);
    await send();
    check(/phone/i.test(await error()), n + 'the phone number ' + fake + ' must be refused');
  }
  await p.fill('#cnt-phone', '03001234567');
  await send();
  await p.waitForTimeout(2600);   // no email app here
  check(/Thank you!/.test(await answer()) && /not sent yet/.test(await answer()), n + 'no email app: ' + await answer());
  check(/^https:\/\/mail\.google\.com\/mail\/.*to=team@sobanattari\.com.*body=Hello%20%26%20two/.test(await p.getAttribute('#cnt-ok a', 'href')), n + 'the Gmail link');
  await p.click('#cnt-ok button');
  await p.waitForTimeout(200);
  check((await p.evaluate(() => navigator.clipboard.readText())).includes('Hello & two'), n + 'Copy Message');
  check(await p.inputValue('#cnt-msg') === 'Hello & two', n + 'the words stay in the form');
  await send();
  await p.evaluate(() => window.dispatchEvent(new Event('blur')));   // an email app comes to the front
  await p.waitForTimeout(2600);
  check(/press Send in your email app/.test(await answer()), n + 'email app opened: ' + await answer());
  const gmail = c.waitForEvent('page', { timeout: 4000 }).catch(() => null);
  await p.click('#cnt-ok a');
  check(await gmail, n + 'Gmail opens straight away, without another popup');
  check(!errors.length, n + errors);
  await c.close();
}), 4);
