// Quick check without a browser (about a second): the events, the links, the pictures and the rules of CLAUDE.md.
//   node tests/check.js
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const files = cp.execFileSync('git', ['-C', ROOT, 'ls-files', '-co', '--exclude-standard'], { encoding: 'utf8' }).trim().split('\n').filter((f) => fs.existsSync(path.join(ROOT, f)));
const html = files.filter((f) => f.endsWith('.html') && !f.startsWith('tools/'));
const { sync } = require('../tools/sync');
const problems = [];
const check = (good, what) => { if (!good) problems.push(what); };
const there = (url) => {   // is there a file (or a redirect) for this address of the website?
  const p = decodeURIComponent(url.split(/[?#]/)[0]);
  const f = path.join(ROOT, p);
  return fs.existsSync(f) && (fs.statSync(f).isFile() || fs.existsSync(path.join(f, 'index.html'))) || p.startsWith('/api/') || redirects.has(p.replace(/\/$/, ''));
};
const vercel = JSON.parse(read('vercel.json'));
const redirects = new Set(vercel.redirects.map((r) => r.source.replace(/\/$/, '')));
vercel.redirects.forEach((r) => check(!r.destination.startsWith('/') || there(r.destination), 'vercel.json: ' + r.source + ' leads to a missing page ' + r.destination));

// 1. The scripts can be read by a browser (one missing comma stops all of main.js)
for (const f of files.filter((x) => x === 'main.js' || x.startsWith('api/'))) {
  try { new vm.Script(read(f), { filename: f }); } catch (e) { check(false, f + ': ' + e.stack.split('\n').slice(0, 3).join(' ')); }
}

// 2. The lists in main.js
const js = read('main.js');
function list(name) {   // the value of `const NAME = {...};` or `[...]`
  const at = js.search(new RegExp('const ' + name + ' = [\\[{]'));
  if (at < 0) { check(false, 'main.js: ' + name + ' is missing'); return null; }
  const from = js.indexOf('= ', at) + 2, indent = /[ ]*$/.exec(js.slice(0, at))[0];
  const close = '\n' + indent + (js[from] === '[' ? ']' : '}') + ';';
  try { return vm.runInNewContext('(' + js.slice(from, js.indexOf(close, from) + close.length - 1) + ')'); } catch (e) { check(false, 'main.js: ' + name + ': ' + e.message); return null; }
}
const DATE = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+05:00$/;
const date = (d) => DATE.test(d || '') && !isNaN(Date.parse(d)) && new Date(Date.parse(d) + 5 * 36e5).toISOString().slice(0, 10) === d.slice(0, 10);
const UPDATES = list('UPDATES');
if (UPDATES) {
  const seen = new Set();
  UPDATES.events.forEach((e) => {
    const n = 'event "' + (e.title || e.href) + '": ';
    check(e.title && e.image, n + 'needs a title and an image');
    check(date(e.start) && date(e.end), n + 'start and end must be real dates like 2027-01-08T21:00:00+05:00 (now ' + e.start + ' / ' + e.end + ')');
    check(Date.parse(e.end) > Date.parse(e.start), n + 'ends before it starts');
    check(e.mode === 'Online' || e.mode === 'Onsite', n + "mode must be 'Online' or 'Onsite'");
    check(e.mode === 'Online' || e.city, n + 'an onsite event needs a city');
    check(!e.colour || (Array.isArray(e.colour) && e.colour.length === 2), n + 'colour needs two colours');
    check(!e.href || !seen.has(e.href), n + 'is in the list twice');
    seen.add(e.href);
    // the event's own page must end at the same moment as the list says
    const page = e.href && e.href.startsWith('/events/') && e.href.slice(1) + 'index.html';
    if (page && fs.existsSync(path.join(ROOT, page))) {
      const ends = /"endDate"\s*:\s*"([^"]+)"/.exec(read(page));
      check(!ends || Date.parse(ends[1]) === Date.parse(e.end), n + 'its page says it ends ' + (ends && ends[1]) + ', the list says ' + e.end);
    }
  });
  [].concat(UPDATES.events, UPDATES.open, UPDATES.soon).forEach((e) => {
    for (const k of ['image', 'poster', 'href']) check(!e[k] || !e[k].startsWith('/') || there(e[k]), '"' + e.title + '": ' + k + ' is missing: ' + e[k]);
    for (const k of ['register', 'maps']) check(!e[k] || /^https:\/\//.test(e[k]), '"' + e.title + '": ' + k + ' must start with https://');
  });
}
Object.entries(list('EVENT_ENDS') || {}).forEach(([k, d]) => check(date(d), 'EVENT_ENDS ' + k + ': wrong date ' + d));
for (const m of js.matchAll(/['"(](\/brand_assets\/[\w./-]+\.(?:webp|jpe?g|png|svg|mp4))/gi)) check(there(m[1]), 'main.js: picture is missing: ' + m[1]);

// 3. Every page
const ids = {};
for (const f of html) {
  const h = read(f), body = h.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
  for (const m of body.matchAll(/\s(?:src|href|poster|data-src[\w-]*|data-poster[\w-]*)="(\/[^"/][^"]*|\/)"/g)) check(there(m[1]), f + ': leads to something that is missing: ' + m[1]);
  check(f === 'index.html' || !/<style/.test(body), f + ': a <style> block (styles belong in styles.css)');
  check(!/\sstyle="[^"]*(?:color|font)[^"]*:/.test(body), f + ': colour or font in a style attribute (it belongs in styles.css)');
  const all = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  check(new Set(all).size === all.length, f + ': the same id twice: ' + all.filter((x, i) => all.indexOf(x) !== i));
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { check(false, f + ': the data for Google (JSON-LD) cannot be read: ' + e.message); } }
  check(sync(h) === h, f + ': the menu or footer is not the one in tools/parts (run: node tools/sync.js)');
  ids[f] = h;
}
const map = [...read('sitemap.xml').matchAll(/<loc>https:\/\/www\.sobanattari\.com([^<]*)</g)].map((m) => m[1] || '/');
map.forEach((u) => check(fs.existsSync(path.join(ROOT, u, 'index.html')), 'sitemap.xml: no such page ' + u));
html.filter((f) => f.endsWith('index.html') && !/noindex|http-equiv="refresh"/.test(ids[f])).map((f) => '/' + f.replace(/index\.html$/, ''))
  .forEach((u) => check(map.includes(u) || redirects.has(u.replace(/\/$/, '')), 'sitemap.xml: this page is not in it: ' + u));

// 4. styles.css
const css = read('styles.css').replace(/\/\*[\s\S]*?\*\//g, '');
check(css.split('{').length === css.split('}').length, 'styles.css: a { or } is missing');
check(!/transition:\s*all/.test(css), 'styles.css: "transition: all" is not allowed');
for (const m of css.matchAll(/url\(["']?(\/[^"')]+)/g)) check(there(m[1]), 'styles.css: picture is missing: ' + m[1]);
const everything = css + js + html.map((f) => ids[f]).join('');
new Set([...css.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1])).forEach((v) => check(new RegExp(v + "(?:\\s*:|['\"])").test(everything), 'styles.css: ' + v + ' is used but has no value'));

// 5. No private key anywhere
files.filter((f) => /\.(js|mjs|html|css|json|md|yml)$/.test(f)).forEach((f) => check(!/AIza[\w-]{30,}|sk_live_\w{10,}|re_[A-Za-z0-9]{20,}/.test(read(f)), f + ': a secret key is in the code'));

problems.forEach((p) => console.log('  FAILED ' + p));
console.log('check: ' + html.length + ' pages, ' + (UPDATES ? UPDATES.events.length : 0) + ' events, ' + problems.length + ' problems');
process.exitCode = problems.length ? 1 : 0;
