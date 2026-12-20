import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const headers = await readFile('src/_headers', 'utf8');
const app = await readFile('src/app.js', 'utf8');
const html = await readFile('src/index.html', 'utf8');
const pkg = JSON.parse(await readFile('package.json', 'utf8'));

for (const policy of ["default-src 'none'", "script-src 'self'", "style-src 'self'",
  "frame-ancestors 'none'", "object-src 'none'", 'X-Content-Type-Options: nosniff',
  'Strict-Transport-Security:', 'Referrer-Policy: no-referrer']) {
  assert.ok(headers.includes(policy), 'Missing security policy: ' + policy);
}
assert.doesNotMatch(headers, /unsafe-inline|unsafe-eval/);
assert.doesNotMatch(html + app, /\bstyle="/);
assert.doesNotMatch(html, /\son\w+="|<script>(?:.|\n)*?<\/script>/i);
assert.doesNotMatch(app, /\beval\s*\(|new\s+Function\s*\(/);
assert.doesNotMatch(html + app, /chatgpt\.com\/space|chatgpt\.site|https?:\/\//i);
assert.equal(Object.keys(pkg.dependencies || {}).length, 0);
const secretPatterns = [/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /gh[pousr]_[A-Za-z0-9_]{30,}/, /github_pat_[A-Za-z0-9_]{30,}/,
  /AKIA[A-Z0-9]{16}/, /sk-[A-Za-z0-9]{32,}/];
async function scan(dir) {
  for (const name of await readdir(dir)) {
    if (['.git', 'dist', 'node_modules', 'security-check.mjs'].includes(name)) continue;
    const path = join(dir, name);
    if ((await stat(path)).isDirectory()) await scan(path);
    else if (!/\.png$/i.test(name)) {
      const content = await readFile(path, 'utf8');
      for (const pattern of secretPatterns) assert.doesNotMatch(content, pattern, 'Possible secret in ' + path);
    }
  }
}
await scan('.');
console.log('CSP, privacy checks, dependency policy and basic secret patterns passed.');
