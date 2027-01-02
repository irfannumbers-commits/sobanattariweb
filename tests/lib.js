// Shared by the browser tests: a small copy of the live server, a visitor who has already seen the book popup, and the counting.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4', xml: 'text/xml', txt: 'text/plain' };

function serve() {   // an address given on the command line (the live website, for example) is used instead
  if (process.argv[2]) return Promise.resolve({ base: process.argv[2].replace(/\/$/, ''), stop() {} });
  const server = http.createServer(function (q, r) {
    let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    const size = fs.statSync(f).size, head = { 'Content-Type': TYPES[path.extname(f).slice(1).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
    const part = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
    if (!part) { r.writeHead(200, Object.assign(head, { 'Content-Length': size })); return fs.createReadStream(f).pipe(r); }
    const from = +part[1], to = part[2] ? +part[2] : size - 1;
    r.writeHead(206, Object.assign(head, { 'Content-Range': 'bytes ' + from + '-' + to + '/' + size, 'Content-Length': to - from + 1 }));
    fs.createReadStream(f, { start: from, end: to }).pipe(r);
  });
  return new Promise(function (ok) {
    server.listen(0, '127.0.0.1', function () { ok({ base: 'http://localhost:' + server.address().port, stop() { server.closeAllConnections(); server.close(); } }); });
  });
}

const size = (w, h) => ({ viewport: { width: w, height: h }, screen: { width: w, height: h }, isMobile: w < 1000, hasTouch: w < 1000 });
const bookSeen = () => {   // runs in the page
  try {
    localStorage.setItem('sa-book-ask', Date.now());
    localStorage.setItem('sa-book-visit', JSON.stringify({ start: Date.now(), last: Date.now(), asked: 1, card: 1 }));
  } catch (e) { /* no storage */ }
};
const OUTSIDE = /clarity\.ms|googletagmanager|google-analytics|google\.com\/maps/;
const pages = () => require('child_process').execFileSync('git', ['-C', ROOT, 'ls-files', '*index.html', '404.html'], { encoding: 'utf8' })
  .trim().split('\n').map((f) => '/' + f.replace(/index\.html$/, ''));

// run('name', async ({ browser, base, check }) => [job, job, ...], atOnce): the jobs run a few at a time
async function run(name, make, atOnce) {
  const site = await serve(), browser = await chromium.launch();
  let ok = 0, bad = 0;
  const check = (good, what) => { if (good) ok++; else { bad++; console.log('  FAILED ' + name + ': ' + what); } };
  const jobs = await make({ browser, base: site.base, check });
  await Promise.all(Array.from({ length: atOnce || 3 }, async () => {
    while (jobs.length) await jobs.shift()().catch((e) => check(false, e.message.split('\n')[0]));
  }));
  await browser.close();
  site.stop();
  console.log(name + ': ' + ok + ' fine, ' + bad + ' failed');
  process.exitCode = bad ? 1 : 0;
}
module.exports = { run, size, bookSeen, OUTSIDE, pages, ROOT };
