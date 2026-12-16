// Builds dist/ from src/. Run: npm run build
// Order matters: files are combined in the order listed in src/manifest.json.
const fs = require('fs'), path = require('path');
const { minify } = require('terser');
const csso = require('csso');
(async () => {
  const man = JSON.parse(fs.readFileSync('src/manifest.json', 'utf8')).filter(x => x.file);
  let js = '/* Nice Try site code. Built from src/ by build.js. Edit src/, not this file. */\n';
  let css = '/* Nice Try site styles. Built from src/ by build.js. Edit src/, not this file. */\n';
  for (const { file } of man) {
    const body = fs.readFileSync(path.join('src', file), 'utf8');
    if (file.endsWith('.js')) {
      // Each feature runs on its own: if one breaks, the rest keep working (same as separate <script> tags).
      js += `\n/* ==== ${file} ==== */\ntry {\n${body}\n} catch (e) { console.error('[Nice Try] ${file}', e); }\n`;
    } else {
      css += `\n/* ==== ${file} ==== */\n${body}\n`;
    }
  }
  fs.mkdirSync('dist', { recursive: true });
  fs.writeFileSync('dist/nicetry.js', js);
  fs.writeFileSync('dist/nicetry.css', css);
  const mj = await minify(js, { compress: { passes: 2 }, mangle: true, format: { comments: false } });
  fs.writeFileSync('dist/nicetry.min.js', mj.code);
  // restructure:false keeps every rule in its original order, so nothing changes visually.
  fs.writeFileSync('dist/nicetry.min.css', csso.minify(css, { restructure: false }).css);
  for (const f of ['nicetry.js', 'nicetry.min.js', 'nicetry.css', 'nicetry.min.css'])
    console.log(f.padEnd(18), fs.statSync('dist/' + f).size.toLocaleString(), 'bytes');
})();
