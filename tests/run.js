// All tests, two at a time (about two minutes). GitHub runs the same after every push: .github/workflows/check.yml
//   node tests/run.js            this copy of the website
//   node tests/check.js          only the quick check, without a browser
// The browser tests need Playwright (npm install playwright in any folder on NODE_PATH).
const { spawn, spawnSync } = require('child_process'), path = require('path');
const go = (name) => new Promise((done) => spawn(process.execPath, [path.join(__dirname, name + '.js')], { stdio: 'inherit' }).on('close', (code) => done([name, code])));
(async () => {
  if (spawnSync(process.execPath, [path.join(__dirname, 'check.js')], { stdio: 'inherit' }).status) process.exit(1);
  const todo = ['home', 'booking', 'faults', 'popups', 'pages', 'contact'], failed = [];
  await Promise.all([0, 1].map(async () => {
    while (todo.length) { const [name, code] = await go(todo.shift()); if (code) failed.push(name); }
  }));
  console.log(failed.length ? 'FAILED: ' + failed.join(', ') : 'All tests are fine.');
  process.exit(failed.length ? 1 : 0);
})();
