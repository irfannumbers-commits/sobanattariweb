// The parts that every page shares (menu, footer, phone menu bar, small page script) live once, in tools/parts/.
// Change them there, then run this: it writes them into every page, between <!-- shared:NAME ... --> and <!-- /shared:NAME -->.
//   node tools/sync.js
// In a part: {{name}} is a value from the page's marker; {{if name}}...{{/if}} and {{if name=value}}...{{/if}} keep a piece only for some pages.
// tests/check.js reports a page that was forgotten.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const part = (name) => fs.readFileSync(path.join(__dirname, 'parts', name + '.html'), 'utf8').trim();
function build(name, attributes) {
  const v = {};
  for (const m of attributes.matchAll(/(\w+)="([^"]*)"/g)) v[m[1]] = m[2];
  return part(name)
    .replace(/\{\{if (\w+)(?:=(\w+))?\}\}([\s\S]*?)\{\{\/if\}\}/g, (_, k, want, inner) => (want ? v[k] === want : v[k]) ? inner : '')
    .replace(/\{\{(\w+)\}\}/g, (_, k) => v[k] || '')
    .replace(/^[ \t]+\n/gm, '');
}
const sync = (html) => html.replace(/(<!-- shared:(\w+)((?: \w+="[^"]*")*) -->)[\s\S]*?(<!-- \/shared:\2 -->)/g, (_, open, name, attributes, close) => open + '\n' + build(name, attributes) + '\n' + close);
const pages = () => cp.execFileSync('git', ['-C', ROOT, 'ls-files', '-co', '--exclude-standard', '*.html'], { encoding: 'utf8' }).trim().split('\n').filter((f) => !f.startsWith('tools/') && fs.existsSync(path.join(ROOT, f)));
module.exports = { sync };
if (require.main === module) {
  let changed = 0;
  pages().forEach((f) => {
    const file = path.join(ROOT, f), old = fs.readFileSync(file, 'utf8'), now = sync(old);
    if (now !== old) { fs.writeFileSync(file, now); changed++; }
  });
  console.log(changed + ' pages changed');
}
