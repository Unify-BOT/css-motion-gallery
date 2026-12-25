'use strict';

const $ = id => document.getElementById(id);
const qs = selector => [...document.querySelectorAll(selector)];
const normal = text => text.normalize('NFKC').toLowerCase()
  .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
const glyph = name => '<svg class="sym" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
const stylesheet = $('snippets').textContent;
const blocks = stylesheet.split(/\/\* @motion ([a-z0-9-]+) \*\//).slice(1);
const cssById = new Map();
for (let i = 0; i < blocks.length; i += 2) cssById.set(blocks[i], blocks[i+1].trim());

const cards = qs('.tile').map(node => {
  const {key, cat, mode, tags, tip} = node.dataset;
  const title = node.querySelector('h3').textContent;
  const example = node.querySelector('.sample');
  const html = example.innerHTML.trim();
  const css = cssById.get(key);
  const haystack = normal([title, key, cat, mode, tags, css, tip, html].join(' '));
  return {node, key, cat, mode, tip, title, example, html, css, haystack};
});

const storageKey = 'ugoku-css:favorites:v1';
let favorites = new Set();
try {
  const ids = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(ids)) favorites = new Set(cards.filter(c => ids.includes(c.key)).map(c => c.key));
} catch { /* Browser storage is optional. */ }
let category = '';
let savedOnly = false;
let current = null;
let tab = 'css';
let rawCode = '';
let toastTimer;

function toast(note) {
  clearTimeout(toastTimer);
  $('notice').textContent = note;
  toastTimer = setTimeout(() => { $('notice').textContent = ''; }, 1900);
}

function filter() {
  const terms = normal($('search').value).trim().split(/\s+/).filter(Boolean);
  const mode = $('trigger').value;
  let total = 0;
  for (const card of cards) {
    const saved = favorites.has(card.key);
    const button = card.node.querySelector('.save');
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', card.title + (saved ? 'をお気に入りから外す' : 'をお気に入りに追加'));
    const visible = (!category || category === card.cat) && (!mode || mode === card.mode)
      && (!savedOnly || saved) && terms.every(word => card.haystack.includes(word));
    card.node.hidden = !visible;
    if (visible) total++;
  }
  for (const button of qs('[data-cat].category')) {
    button.setAttribute('aria-pressed', String(category === button.dataset.cat));
  }
  $('saved').setAttribute('aria-pressed', String(savedOnly));
  $('countSaved').textContent = favorites.size;
  $('count').textContent = savedOnly ? 'お気に入り' : (category || (mode || terms.length ? '検索結果' : 'すべての動き'));
  const count = document.createElement('span');
  count.textContent = total + '件';
  $('count').append(count);
  $('empty').hidden = total !== 0;
  $('empty').querySelector('p').textContent = savedOnly && !favorites.size ?
    '見本の右上のしおりを押すと、ここに保存できます。' : '条件に合う動きがありません。';
  $('clear').hidden = !(savedOnly || category || mode || terms.length);
}

function reset() {
  $('search').value = '';
  $('trigger').value = '';
  category = '';
  savedOnly = false;
  filter();
}

for (const button of qs('#categories button')) {
  button.classList.add('category');
  button.addEventListener('click', () => {
    category = button.dataset.cat;
    filter();
  });
}
$('search').addEventListener('input', filter);
$('trigger').addEventListener('change', filter);
$('saved').addEventListener('click', () => {
  savedOnly = !savedOnly;
  filter();
});
$('clear').addEventListener('click', reset);
$('reset').addEventListener('click', reset);
$('guide').addEventListener('click', () => $('instructions').showModal());
for (const button of qs('.close')) button.addEventListener('click', () => button.closest('dialog').close());
document.addEventListener('keydown', event => {
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey &&
      !event.isComposing && event.target !== $('search') && !document.querySelector('dialog[open]')) {
    event.preventDefault();
    $('search').focus();
  }
});

// Leave the user's reduced-motion CSS intact unless they explicitly opt into playback.
const media = window.matchMedia('(prefers-reduced-motion: reduce)');
const normalMotion = stylesheet.replaceAll('@media (prefers-reduced-motion: reduce)', '@media not all');
const touchStyles = document.createElement('style');
// Reuse the demo's CSS selector so touch, pointer and keyboard show the same effect.
const triggers = stylesheet.match(/[^{}]+:is\(:hover, :focus-visible, :active\)[^{}]*\{[^{}]*\}|[^{}]+:active\s*\{[^{}]*\}/g) || [];
touchStyles.textContent = triggers.map(rule => rule
  .replaceAll(':is(:hover, :focus-visible, :active)', '.trying')
  .replaceAll(':active', '.trying')).join('\n');
document.head.append(touchStyles);
let paused = media.matches;
function setPaused(value) {
  paused = value;
  if (media.matches || $('snippets').textContent !== stylesheet) {
    $('snippets').textContent = media.matches && !paused ? normalMotion : stylesheet;
  }
  $('gallery').classList.toggle('stopped', paused);
  $('pause').innerHTML = paused ? glyph('play') + '再生する' : glyph('pause') + '一時停止';
  $('pause').setAttribute('aria-label', paused ? '一覧のアニメーションを再生' : '一覧のアニメーションを一時停止');
}
$('pause').addEventListener('click', () => setPaused(!paused));
media.addEventListener('change', () => { setPaused(media.matches); if (current) preview(); });

const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('away', !entry.isIntersecting);
}, {rootMargin:'40px'});

function replay(container) {
  const shown = container.querySelector('.sample');
  const fresh = shown.cloneNode(true);
  fresh.querySelector('.trying')?.classList.remove('trying');
  shown.replaceWith(fresh);
}

const timers = new WeakMap();
function tryEffect(target, duration) {
  clearTimeout(timers.get(target));
  target.classList.add('trying');
  timers.set(target, setTimeout(() => target.classList.remove('trying'), duration));
}

for (const card of cards) {
  if (observer && ['自動','登場時'].includes(card.mode)) observer.observe(card.node);
  card.node.querySelector('.save').addEventListener('click', () => {
    const remove = favorites.has(card.key);
    if (remove) favorites.delete(card.key);
    else favorites.add(card.key);
    filter();
    try {
      localStorage.setItem(storageKey, JSON.stringify([...favorites]));
      toast(remove ? 'お気に入りから外しました' : 'お気に入りに追加しました');
    } catch {
      toast('このページを開いている間だけ保存します');
    }
  });
  card.node.querySelector('.open').addEventListener('click', () => show(card));
  card.node.querySelector('.again')?.addEventListener('click', () => {
    if (paused) setPaused(false);
    replay(card.node);
  });
  card.node.querySelector('.sample button')?.addEventListener('click', event => {
    tryEffect(event.currentTarget, card.mode === 'クリック' ? 320 : 1050);
  });
}

const hints = {
  '自動':'自動でくり返します',
  'ホバー':'見本に触れるか、カーソルを重ねます',
  'クリック':'ボタンを押してみましょう',
  '登場時':'表示時に一度だけ動きます'
};

function preview() {
  const original = current.node.querySelector('.stage');
  $('viewer').className = 'stage zoom ' + original.classList[1];
  const sample = original.querySelector('.sample').cloneNode(true);
  sample.querySelector('.trying')?.classList.remove('trying');
  $('viewer').replaceChildren(sample);
  sample.querySelector('button')?.addEventListener('click', event =>
    tryEffect(event.currentTarget, current.mode === 'クリック' ? 320 : 1050));
  $('hint').textContent = hints[current.mode];
  $('play').innerHTML = glyph(current.mode === '自動' ? 'pause' : 'replay')
    + (current.mode === '自動' ? '一時停止' : 'もう一度');
  if (media.matches && paused) {
    $('hint').textContent = '端末の設定で動きを抑えています';
    $('play').innerHTML = glyph('play') + '再生';
  }
}
$('play').addEventListener('click', () => {
  if (media.matches && paused) {
    setPaused(false);
    preview();
  }
  else if (current.mode === '自動') {
    const stop = $('viewer').classList.toggle('paused');
    $('play').innerHTML = stop ? glyph('play') + '再生' : glyph('pause') + '一時停止';
  }
  else if (current.mode === '登場時') replay($('viewer'));
  else tryEffect($('viewer').querySelector('.sample button'), current.mode === 'クリック' ? 320 : 1050);
});

function highlight(text) {
  const code = $('source');
  code.replaceChildren();
  for (const [i, line] of text.split('\n').entries()) {
    if (i) code.append('\n');
    const token = document.createElement('span');
    const declaration = line.match(/^(\s+[\w-]+:)(.+;)$/);
    if (declaration) {
      token.className = 'key';
      token.textContent = declaration[1];
      code.append(token, declaration[2]);
    } else {
      token.className = line.trimStart().startsWith('<') ? 'value' : line.includes('{') ? 'selector' : '';
      token.textContent = line;
      code.append(token);
    }
  }
  code.parentNode.scrollTo(0, 0);
}

function switchTab(next) {
  tab = next;
  for (const button of qs('[data-tab]')) button.setAttribute('aria-pressed', String(button.dataset.tab === tab));
  rawCode = {html:current.html, css:current.css, both:'<style>\n' + current.css + '\n</style>\n' + current.html}[tab];
  $('copy').querySelector('span').textContent = {css:'CSS', html:'HTML', both:'両方'}[tab] + 'をコピー';
  $('feedback').textContent = '';
  $('manual').hidden = true;
  highlight(rawCode);
}

function show(card) {
  current = card;
  $('title').textContent = card.title;
  $('advice').textContent = card.tip;
  switchTab('css');
  preview();
  if (!$('details').open) $('details').showModal();
  $('details').scrollTop = 0;
  try { history.replaceState(null, '', '#' + card.key); } catch { /* Local browsing. */ }
}
$('details').addEventListener('close', () => {
  current = null;
  $('viewer').replaceChildren();
  try { history.replaceState(null, '', location.href.split('#')[0]); } catch { /* Local browsing. */ }
});
for (const button of qs('[data-tab]')) button.addEventListener('click', () => switchTab(button.dataset.tab));
$('copy').addEventListener('click', async () => {
  const code = rawCode;
  try {
    await navigator.clipboard.writeText(code);
    if (code === rawCode) $('feedback').textContent = 'コピーしました';
  } catch {
    if (code !== rawCode) return;
    $('feedback').textContent = '下の選択済みコードを手動でコピーしてください。';
    $('manual').hidden = false;
    $('manual').value = code;
    $('manual').select();
  }
});

function fromHash() {
  const found = cards.find(card => card.key === location.hash.slice(1));
  if (found) show(found);
}
window.addEventListener('hashchange', fromHash);
setPaused(paused);
filter();
document.documentElement.classList.add('ready');
fromHash();
