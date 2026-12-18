// Run with Node after editing assets/close/*.svg to keep the first dialog paint complete.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const target = path.join(root, 'guest-close.css');
let css = fs.readFileSync(target, 'utf8');
for (const name of ['purple', 'orange', 'pink', 'green', 'blue']) {
  const pattern = new RegExp('/\\* ' + name + ' \\*/ --close-flower:url\\("[^"]*"\\)');
  if (!pattern.test(css)) throw Error('Missing close style for ' + name);
  const bytes = fs.readFileSync(path.join(root, 'assets', 'close', name + '.svg'));
  css = css.replace(pattern, '/* ' + name + ' */ --close-flower:url("data:image/svg+xml;base64,' + bytes.toString('base64') + '")');
}
fs.writeFileSync(target, css);
