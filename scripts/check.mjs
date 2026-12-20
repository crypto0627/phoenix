import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';

const html = await readFile('src/index.html', 'utf8');
const manifest = JSON.parse(await readFile('src/manifest.webmanifest', 'utf8'));
assert.match(html, /viewport-fit=cover/);
assert.match(html, /type="module"/);
assert.equal(manifest.display, 'standalone');
assert.equal(manifest.start_url, './');
for (const asset of manifest.icons) {
  await access(resolve('src', asset.src));
}
for (const [, assets] of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)) {
  await access(resolve('src', assets));
}
console.log('Static assets and PWA manifest verified.');
