// Optional double-click preview. Keep the served Astro build untouched.
import { cp, readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
const target = process.argv[2];
if (!target) throw new Error('Specify a new destination directory');
const read = (file) => readFile(join('dist', file), 'utf8');
const write = (file, s) => writeFile(join(target, file), s);
await cp('dist', target, { recursive: true, force: false, errorOnExist: true });
// The cross-origin font preload is blocked on file URLs. Load via the stylesheet.
let home = (await read('index.html')).replace(/<link rel="preload"[^>]+as="font"[^>]*>/g, '');
// file:// cannot load module scripts from sibling files. Inline each self-contained
// Astro entry so motion and interaction work offline with the same module semantics.
for (const [tag, file] of home.matchAll(
  /<script type="module" src="\/(_astro\/[^"]+\.js)"><\/script>/g,
)) {
  const code = await read(file);
  if (/\bimport\s*[{*("']/.test(code)) throw new Error('Bundle shared chunks before packaging ' + file);
  home = home.replace(
    tag,
    () => '<script type="module">' + code.replaceAll('</script', '<\\/script') + '</script>',
  );
}
await write(
  'index.html',
  home.replaceAll('"/_astro/', '"./_astro/').replace('href="./ask/"', 'href="./ask/index.html"'),
);
for (const file of await readdir('dist/_astro')) {
  if (!file.endsWith('.css')) continue;
  const css = await read('_astro/' + file);
  await write(
    '_astro/' + file,
    css.replaceAll('url(/_astro/', 'url(./').replaceAll('url(/assets/', 'url(../assets/'),
  );
}
// Inline local modules because file URLs cannot fetch sibling JSON in most browsers.
const source = await read('ask/ask.js');
const data = (await read('profile.json')).replaceAll('<', '\\u003c');
const js =
  source.slice(0, source.indexOf('const profile =')) +
  'const profile = Promise.resolve(' +
  data +
  ');\n' +
  source
    .slice(source.indexOf('const names ='))
    .replace("const { matchProfile } = await import('./matcher.mjs');", '');
const matcher = await read('ask/matcher.mjs');
const html = await read('ask/index.html');
await write(
  'ask/index.html',
  html
    .replaceAll('href="../"', 'href="../index.html"')
    .replace(
      '<script type="module" src="ask.js"></script>',
      () => '<script type="module">' + matcher + '\n' + js + '</script>',
    ),
);
