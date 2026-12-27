// Keep the offline copy identical to the CSS that developers can import separately.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const css = readFileSync(new URL('motions.css', import.meta.url), 'utf8').trim();
const page = new URL('index.html', import.meta.url);
const html = readFileSync(page, 'utf8');
const keys = [...html.matchAll(/<article class="tile" data-key="([a-z0-9-]+)"/g)].map(m => m[1]);
const blocks = css.split(/\/\* @motion ([a-z0-9-]+) \*\//).slice(1);
const ids = blocks.filter((_, i) => i % 2 === 0);

assert.equal(keys.length, 64, '64種類の見本を維持');
const script = readFileSync(new URL('gallery.js', import.meta.url), 'utf8');
const explanationSource = script.match(/const explanations = (\{[\s\S]*?\});/);
assert.ok(explanationSource, '日本語の説明データが存在すること');
const explanations = JSON.parse(explanationSource[1]);
assert.deepEqual(Object.keys(explanations).sort(), [...keys].sort(), '全64種類に説明を設定');
for (const key of keys) {
  const [description, use] = explanations[key].split('｜');
  assert.ok(description && use && /[ぁ-んァ-ヶ一-龠]/.test(description+use), '日本語の説明と用途が必要: ' + key);
}
assert.ok(keys.length);
assert.equal(keys.length, new Set(keys).size, 'Duplicate gallery key');
assert.deepEqual(ids, keys, 'Match CSS blocks to gallery items in the same order');
assert.doesNotMatch(css, /<\/style/i);
for (let i = 0; i < blocks.length; i += 2) {
  const key = blocks[i];
  const code = blocks[i + 1];
  assert.ok(code.includes('.ug-' + key), 'Missing root selector ' + key);
  assert.ok(code.includes('prefers-reduced-motion: reduce'), 'Missing reduced motion ' + key);
  assert.match(code, /(?:animation|transition):\s*(?!\s*none)[^;]+;/, 'Missing motion ' + key);
  assert.doesNotMatch(code, /@import|url\(/, 'Examples must be self-contained');
  const tile = html.split('data-key="' + key + '"')[1].split('</article>')[0];
  assert.ok(tile.includes('class="ug-' + key + '"'), 'Missing demo ' + key);
}
const marker = /<style id="snippets">[\s\S]*?<\/style>/;
assert.match(html, marker);
const next = html.replace(marker, () => '<style id="snippets">\n' + css + '\n  </style>');
if (process.argv.includes('--check')) {
  assert.ok(html === next, 'Run node sync.mjs to refresh index.html');
} else if (html !== next) {
  writeFileSync(page, next);
}
console.log(keys.length + ' examples checked');
