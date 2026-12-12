// Keep the site build separate from the private development tree.
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { approvedSlice } from '../lib/profile.mjs';
const slice = approvedSlice(JSON.parse(await readFile('profile.json', 'utf8')));
await mkdir('public/ask', { recursive: true });
await writeFile('public/profile.json', JSON.stringify(slice));
await cp('assets/fonts', 'public/assets/fonts', { recursive: true });
await cp('assets/logos', 'public/assets/logos', { recursive: true });
for (const name of ['index.html', 'ask.css', 'ask.js']) await cp('ask/' + name, 'public/ask/' + name);
await cp('scripts/matcher.mjs', 'public/ask/matcher.mjs');

await cp(
  'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2',
  'public/assets/fonts/serif.woff2',
);
await cp(
  'node_modules/@fontsource/instrument-serif/LICENSE',
  'public/assets/fonts/LICENSE-Instrument.txt',
);
