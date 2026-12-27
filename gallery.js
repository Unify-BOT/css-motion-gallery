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

const explanations = {
  "arrow": "矢印だけが右へ進み、次へ進む操作を伝えます。｜詳細ページや申し込みへのボタン。",
  "hops": "3つの丸が順番に上下します。｜通信中・読込中の表示。",
  "wave": "文字ごとに順番に上下へ動きます。｜短い見出しや挨拶の演出。",
  "aurora": "色の光がゆっくり移動します。｜トップページの背景。",
  "bell": "ベルが左右に揺れます。｜新しいお知らせの合図。",
  "live": "輪が外側へ広がり、薄くなります。｜配信中や通知の表示。",
  "rise": "文字が下から上へ移動しながら現れます。｜見出しや説明の登場。",
  "deck": "影の位置が変わり、紙が重なるように見えます。｜記事一覧や作品カード。",
  "lift": "ボタンが少し持ち上がり、影が深くなります。｜押せる場所の目印。",
  "spinner": "円の一部が一定の速さで回ります。｜終了時刻が分からない読み込み。",
  "type": "文字を一文字ずつ表示します。｜短いコピーやタイトル。",
  "stripes": "斜めの帯が流れ続けます。｜控えめな装飾背景。",
  "heart": "ハートが2回ずつ大きくなります。｜お気に入りの反応や演出。",
  "shake": "要素が左右に短く揺れます。｜入力エラーなどの合図。",
  "slide": "要素が左側から移動して現れます。｜通知やメニューの登場。",
  "tilt": "カードが奥行きのある角度に傾きます。｜作品や商品のカード。",
  "push": "押すとボタンが下がり、影が縮まります。｜押した感覚を伝える操作。",
  "equalizer": "棒が順番に伸び縮みします。｜音声や読み込み中の演出。",
  "ink": "文字の下線が中央から左右へ広がります。｜リンクへの誘導。",
  "dot-grid": "水玉の模様が一定方向へ流れます。｜装飾用の背景。",
  "chevron": "下向き矢印が上下に動きます。｜下へスクロールする案内。",
  "float": "要素がゆっくり上下します。｜小さな注目アイコン。",
  "pop": "要素が一瞬大きくなってから落ち着きます。｜新着や登場の演出。",
  "flip": "カードを回転させ、裏面を表示します。｜補足情報や表裏のあるカード。",
  "wipe": "ボタンの背景が左から右へ塗り替わります。｜押せるボタンの強調。",
  "progress": "帯が横へ繰り返し流れます。｜正確な進捗率が不明な処理中の表示。",
  "spectrum": "色が文字の中を流れます。｜短い装飾見出し。",
  "sunset": "背景色がなめらかに移り変わります。｜大きな見出し領域の背景。",
  "success": "チェックマークが順に現れます。｜処理完了の合図。",
  "jelly": "縦横に伸び縮みして元の形へ戻ります。｜軽い反応の演出。",
  "turn": "奥から手前へめくれるように現れます。｜カードや見出しの登場。",
  "zoom": "カードの中の図だけが拡大されます。｜写真や作品の一覧。",
  "shine": "細い光がボタンの上を横切ります。｜注目したいボタン。",
  "skeleton": "灰色の見本に光が流れます。｜読み込み後の内容配置を先に示す表示。",
  "tracking": "文字の間隔が広がります。｜短いリンクやラベル。",
  "checker": "市松模様が連続して移動します。｜パターン背景。",
  "gear": "歯車が回転します。｜設定や処理中の補助演出。",
  "sway": "要素が上を支点に左右へ傾きます。｜値札や吊り下げ風ラベル。",
  "mask": "見える範囲が横へ広がります。｜見出しや画像の登場。",
  "cut": "カードの角の折り目が変化します。｜紙のような作品カード。",
  "round": "ボタンの角が丸く変化します。｜状態を示すボタン。",
  "orbits": "二重の輪が逆方向に回ります。｜読み込み中の表示。",
  "highlighter": "文字の下をマーカーのように塗ります。｜重要な短い言葉の強調。",
  "stars": "複数の星が異なる速さで動きます。｜奥行きを感じる背景。",
  "mouse": "マウスの中の点が下へ動きます。｜ページ下方向への案内。",
  "glow": "光の強さがじんわり変化します。｜重要な状態の小さな目印。",
  "iris": "円形の窓が広がり、要素が現れます。｜画像や区画の登場。",
  "caption": "カード下部から説明が出てきます。｜補足情報の表示。",
  "ring": "ボタンの外枠が広がります。｜操作可能な箇所の強調。",
  "brick": "四角が転がるように上下へ動きます。｜読み込み中の表示。",
  "shadow": "文字の影が異なる方向へずれます。｜短い装飾見出し。",
  "tide": "背景の波がゆっくり変化します。｜柔らかい印象の背景。",
  "twinkle": "大きさの異なる星が交互に光ります。｜小さな装飾アイコン。",
  "jump": "要素が跳び、着地後に少し跳ね返ります。｜軽い注目演出。",
  "drop": "上から落ち、着地して落ち着きます。｜お知らせなどの登場。",
  "frame": "枠線が順番に伸びて完成します。｜選択中のカードや強調。",
  "swap": "ボタンのラベルが上下に入れ替わります。｜同じ意味の短いラベル。",
  "ripples": "2つの輪が時間差で広がります。｜待機中や通信中の演出。",
  "blur": "ぼやけた文字がくっきりします。｜短い見出しの装飾。",
  "paper": "方眼模様が斜めに流れます。｜紙や設計図をイメージした背景。",
  "plane": "紙飛行機が弧を描いて移動します。｜送信などの補助演出。",
  "squint": "ラベルが小さな角度で傾きます。｜短い告知ラベルの強調。",
  "roll": "要素が回転しながら現れます。｜小さな見出しの登場。",
  "tilt-paper": "斜めの写真カードが正面へ戻ります。｜作品の写真やポートフォリオ。"
};

const glossary = {
  "animation": "動きを自動で再生する設定",
  "transition": "色や大きさなどをなめらかに変える設定",
  "transform": "位置・向き・大きさを変える設定",
  "@keyframes": "動きの開始・途中・終了を指定",
  "animation-delay": "再生を始めるまでの待ち時間",
  "opacity": "透明度（0 は透明、1 は不透明）",
  "box-shadow": "要素の影",
  "background-position": "背景の表示位置",
  "clip-path": "要素の見える範囲",
  "prefers-reduced-motion": "端末の「動きを減らす」設定"
};
const readableModes = {"自動":"自動再生","ホバー":"重ねる・タップ","クリック":"押す","登場時":"登場時"};
const readableCategories = {"ローディング":"読み込み待ち"};
const createText = (tag, value, className) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.textContent = value;
  return el;
};

const cards = qs('.tile').map(node => {
  const {key, cat, mode, tags, tip} = node.dataset;
  const title = node.querySelector('h3').textContent;
  const example = node.querySelector('.sample');
  const html = example.innerHTML.trim();
  const css = cssById.get(key);
  const [description, usage] = explanations[key].split('｜');
  const haystack = normal([title, key, cat, mode, tags, css, tip, html, description, usage, readableModes[mode], readableCategories[cat]].join(' '));
  return {node, key, cat, mode, tip, title, example, html, css, haystack, description, usage};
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
  $('count').textContent = savedOnly ? 'お気に入り' : (readableCategories[category] || category || (mode || terms.length ? '検索結果' : 'すべての動き'));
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

for (const option of $('trigger').options) {
  const originalValue = option.value;
  option.value = originalValue;
  option.textContent = readableModes[originalValue] || option.textContent;
}
for (const button of qs('#categories button')) {
  button.textContent = readableCategories[button.dataset.cat] || button.textContent;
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
  card.node.querySelector('.kind').textContent = readableModes[card.mode] || card.mode;
  card.node.querySelector('.open').lastChild.textContent = '説明・コード';
  card.node.querySelector('.open').setAttribute('aria-label', card.title + 'の説明とコードを見る');
  card.node.append(createText('p', card.description, 'motion-summary'));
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
  const advice = $('advice');
  advice.replaceChildren(
    createText('strong','どんな動き？'), createText('span',card.description),
    createText('strong','おすすめの使いどころ'), createText('span',card.usage),
    createText('strong','調整のヒント'), createText('span',card.tip)
  );
  const relevant = Object.entries(glossary).filter(([word]) => card.css.includes(word)).slice(0,4);
  if (relevant.length) {
    advice.append(createText('strong','コードの用語'));
    for (const [word, meaning] of relevant) advice.append(createText('span',word + '：' + meaning));
  }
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

// 初めての方にもコードを持ち帰りやすいように、使い方へ用語と貼り付け方法を追加。
const instructions = $('instructions');
const help = createText('section','', 'beginner-help');
help.append(createText('h3','HTMLとCSSは何が違う？'),
  createText('p','HTMLはボタンや文字などの形を作るコード。CSSは色や配置、動きを指定するコードです。両方をコピーすると、同じ見本をHTMLファイルに貼り付けて試せます。'),
  createText('h3','使うコードを少し変えるには？'));
const words = document.createElement('dl');
for (const [word, meaning] of Object.entries(glossary)) {
  words.append(createText('dt',word),createText('dd',meaning));
}
help.append(words,createText('p','速度は 0.3s や 1.2s などの秒数で調整します。重要な情報を動きだけで伝えず、動きを減らす端末の設定を尊重してください。'));
instructions.append(help);
const license = document.querySelector('.foot span');
if (license) license.textContent = 'MITライセンス · Unify-BOT';

function fromHash() {
  const found = cards.find(card => card.key === location.hash.slice(1));
  if (found) show(found);
}
window.addEventListener('hashchange', fromHash);
setPaused(paused);
filter();
document.documentElement.classList.add('ready');
fromHash();
