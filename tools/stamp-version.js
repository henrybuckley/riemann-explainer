// Puts the version number on the addresses of the page's own scripts and style sheet
// (src/app.js becomes src/app.js?v=80), in the copy that goes on GitHub Pages. GitHub lets
// browsers keep each file for ten minutes, so without this a returning reader could get the
// new page with the old scripts.
//   node tools/stamp-version.js 80 ../riemann-explainer/index.html
const fs = require('node:fs');

const ASSET = /((?:src|href)=")(src\/[\w-]+\.js|style\.css)(?:\?v=\d+)?(")/g;
const stamp = (html, version) => html.replace(ASSET, `$1$2?v=${version}$3`);

if (require.main === module) {
  const [version, file] = process.argv.slice(2);
  if (!/^\d+$/.test(version || '') || !file) {
    console.error('Usage: node tools/stamp-version.js <version number> <index.html to change>');
    process.exit(1);
  }
  const html = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, stamp(html, version));
  console.log(`${html.match(ASSET)?.length ?? 0} addresses now end in ?v=${version}`);
}

module.exports = { stamp };
