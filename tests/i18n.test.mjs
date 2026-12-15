import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  LANGS,
  STRINGS,
  EN_GUIDE_CHARS_PER_SEC,
  pickLang,
  t,
  typeLabel,
  groupLabel,
  confLabel,
  sourceLabel,
  nodeText,
  edgeBasis,
  localizeStories,
} from '../i18n.js';
import { START_YEAR, formatYear, timeLabelText } from '../epoch.js';
import { EDGE_STYLES } from '../map_style.js';
import { STORIES, validateStories } from '../stories.js';
import { stepDuration } from '../guide.js';

const data = JSON.parse(fs.readFileSync(new URL('../data.json', import.meta.url), 'utf8'));
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const appJs = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');

const JP_RE = /[\u3040-\u30ff\u3400-\u9fff]/;

function decodeEntities(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

test('pickLang: 保存値優先・不正値無視・ブラウザ言語判定', () => {
  assert.equal(pickLang({ saved: 'ja', browser: 'en-US' }), 'ja');
  assert.equal(pickLang({ saved: 'en', browser: 'ja-JP' }), 'en');
  assert.equal(pickLang({ saved: 'fr', browser: 'en-US' }), 'en');
  assert.equal(pickLang({ saved: '', browser: 'ja' }), 'ja');
  assert.equal(pickLang({ saved: null, browser: 'en' }), 'en');
  assert.equal(pickLang({ saved: undefined, browser: 'en-US' }), 'en');
  assert.equal(pickLang({ saved: undefined, browser: 'EN-gb' }), 'en');
  assert.equal(pickLang({ saved: undefined, browser: 'ja' }), 'ja');
  assert.equal(pickLang({ saved: undefined, browser: 'fr-FR' }), 'ja');
  assert.equal(pickLang({ saved: undefined, browser: 'enm' }), 'ja');
  assert.equal(pickLang({ saved: undefined, browser: undefined }), 'ja');
  assert.equal(pickLang(), 'ja');
});

test('STRINGS: ja と en のキー集合・値型が一致し、en にかな・漢字が無く、未知キーで throw する', () => {
  assert.deepEqual(LANGS, ['ja', 'en']);
  const jaKeys = Object.keys(STRINGS.ja).sort();
  const enKeys = Object.keys(STRINGS.en).sort();
  assert.deepEqual(enKeys, jaKeys);

  for (const k of jaKeys) {
    assert.equal(typeof STRINGS.en[k], typeof STRINGS.ja[k], `type mismatch for key ${k}`);
    if (typeof STRINGS.en[k] === 'string' && k !== 'langSwitchAria') {
      assert.equal(JP_RE.test(STRINGS.en[k]), false, `Japanese chars found in STRINGS.en.${k}: ${STRINGS.en[k]}`);
    }
  }

  assert.throws(() => t('ja', '__nonexistent_key__'), /Unknown i18n key/);
  assert.throws(() => t('en', '__nonexistent_key__'), /Unknown i18n key/);
  assert.throws(() => t('fr', 'guideBtn'), /Unknown language/);
});

test('data.json の種別・group・年確度に両言語の表示名がある', () => {
  const types = new Set(data.edges.map(e => e.type));
  const groups = new Set(data.nodes.map(n => n.group));
  const confs = new Set([
    ...data.nodes.map(n => n.yearConf).filter(Boolean),
    ...data.edges.map(e => e.yearConf).filter(Boolean),
  ]);

  for (const v of types) {
    assert.ok(typeLabel('ja', v));
    assert.equal(JP_RE.test(typeLabel('en', v)), false, `JP in typeLabel en: ${v}`);
  }
  for (const v of groups) {
    assert.ok(groupLabel('ja', v));
    assert.equal(JP_RE.test(groupLabel('en', v)), false, `JP in groupLabel en: ${v}`);
  }
  for (const v of confs) {
    assert.ok(confLabel('ja', v));
    assert.equal(JP_RE.test(confLabel('en', v)), false, `JP in confLabel en: ${v}`);
  }
});

test('data.json 全ノード・全エッジに英訳があり、片側欠損やかな・漢字混入がない', () => {
  for (const n of data.nodes) {
    for (const field of ['name_en', 'desc_en', 'field_en']) {
      assert.ok(typeof n[field] === 'string' && n[field].trim() !== '', `missing ${field} on ${n.id}`);
      assert.equal(JP_RE.test(n[field]), false, `JP in ${field} of ${n.id}: ${n[field]}`);
    }
    assert.equal(Boolean(n.epoch), Boolean(n.epoch_en), `epoch/epoch_en mismatch on ${n.id}`);
    if (n.epoch_en) {
      assert.equal(JP_RE.test(n.epoch_en), false, `JP in epoch_en of ${n.id}`);
    }
    assert.equal(Boolean(n.nobel), Boolean(n.nobel_en), `nobel/nobel_en mismatch on ${n.id}`);
    if (n.nobel_en) {
      assert.equal(JP_RE.test(n.nobel_en), false, `JP in nobel_en of ${n.id}`);
    }
    if (n.wiki_en) {
      assert.equal(JP_RE.test(n.wiki_en), false, `JP in wiki_en of ${n.id}`);
    }
    const nt = nodeText('en', n);
    assert.equal(nt.name, n.name_en);
    assert.equal(nt.wiki, n.wiki_en ?? null);
  }

  for (const e of data.edges) {
    assert.ok(typeof e.basis_en === 'string' && e.basis_en.trim() !== '', `missing basis_en on ${e.s}->${e.t}`);
    assert.equal(JP_RE.test(e.basis_en), false, `JP in basis_en of ${e.s}->${e.t}`);
    assert.equal(edgeBasis('en', e), e.basis_en);
    assert.equal(edgeBasis('ja', e), e.basis);
  }
});

test('index.html の data-i18n* キーが STRINGS.ja と一致し、#typeSel の value が EDGE_STYLES と一致する', () => {
  // data-i18n="key">text</tag> (要素を含まないテキスト要素)
  const textMatches = [...html.matchAll(/<([a-z0-9]+)[^>]*\sdata-i18n="([^"]+)"[^>]*>([^<]*)<\/\1>/gi)];
  assert.ok(textMatches.length >= 25, `expected >= 25 data-i18n elements, got ${textMatches.length}`);
  for (const [, , key, rawText] of textMatches) {
    assert.equal(decodeEntities(rawText), t('ja', key), `HTML text mismatch for data-i18n="${key}"`);
  }

  // data-i18n-html
  const htmlMatches = [...html.matchAll(/<([a-z0-9]+)[^>]*\sdata-i18n-html="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/gi)];
  assert.equal(htmlMatches.length, 1);
  for (const [, , key, inner] of htmlMatches) {
    assert.equal(inner, t('ja', key), `HTML innerHTML mismatch for data-i18n-html="${key}"`);
  }

  // data-i18n-aria-label
  const ariaMatches = [...html.matchAll(/<[^>]*\saria-label="([^"]*)"[^>]*\sdata-i18n-aria-label="([^"]+)"|<[^>]*\sdata-i18n-aria-label="([^"]+)"[^>]*\saria-label="([^"]*)"/gi)];
  assert.ok(ariaMatches.length >= 6);
  for (const m of ariaMatches) {
    const val = m[1] ?? m[4];
    const key = m[2] ?? m[3];
    assert.equal(decodeEntities(val), t('ja', key), `aria-label mismatch for "${key}"`);
  }

  // data-i18n-placeholder
  const phMatches = [...html.matchAll(/<[^>]*\splaceholder="([^"]*)"[^>]*\sdata-i18n-placeholder="([^"]+)"/gi)];
  assert.equal(phMatches.length, 1);
  for (const [, val, key] of phMatches) {
    assert.equal(decodeEntities(val), t('ja', key));
  }

  // #typeSel options match EDGE_STYLES keys
  const typeSelMatch = html.match(/<select id="typeSel">([\s\S]*?)<\/select>/);
  assert.ok(typeSelMatch);
  const optValues = [...typeSelMatch[1].matchAll(/<option\s+value="([^"]*)"/g)].map(m => m[1]);
  assert.equal(optValues[0], '');
  assert.deepEqual(new Set(optValues.slice(1)), new Set(Object.keys(EDGE_STYLES)));
});

test('app.js の文字列リテラルに内部キー以外の日本語が残っていない', () => {
  const allowed = new Set(['導出', '数字の一致のみ']);
  const stripped = appJs
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
  for (const [idx, line] of stripped.split('\n').entries()) {
    if (!JP_RE.test(line)) continue;
    const withoutAllowed = line.replace(/'導出'|'数字の一致のみ'/g, '');
    assert.equal(
      JP_RE.test(withoutAllowed),
      false,
      `Unexpected Japanese text in app.js line ${idx + 1}: ${line.trim()}`,
    );
  }
});

test('app.js の onLangChange 登録は1回のみで modeSel ハンドラにネストしていない', () => {
  const stripped = appJs
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
  const calls = stripped.match(/\bonLangChange\s*\(/g) ?? [];
  assert.equal(calls.length, 1, `expected exactly 1 onLangChange call in app.js, got ${calls.length}`);
  assert.match(stripped, /modeSel\.addEventListener\(\s*'change'\s*,\s*\(\)\s*=>\s*\{\s*dismissIntro\(\)\s*;\s*setupSlider\(\)\s*;\s*\}\s*\)\s*;/);
});

test('sourceLabel: 全ノード・全エッジの出所が EN でかな・漢字を含まず、JA と W 番号は不変', () => {
  for (const n of data.nodes) {
    assert.equal(sourceLabel('ja', n.source), n.source);
    const enSrc = sourceLabel('en', n.source);
    assert.equal(JP_RE.test(enSrc), false, `JP in sourceLabel en for ${n.id}: ${enSrc}`);
    if (/^W-/.test(n.source)) assert.equal(enSrc, n.source);
  }
  assert.equal(sourceLabel('en', '2026-12-14補遺'), '2026-12-14 addendum');
  assert.equal(sourceLabel('en', '2026-12-15補遺'), '2026-12-15 addendum');
});

test('localizeStories と stepDuration: 構造不変・EN は 16 文字/秒', () => {
  assert.deepEqual(validateStories(STORIES, data), []);
  const jaStories = localizeStories(STORIES, 'ja');
  const enStories = localizeStories(STORIES, 'en');

  assert.equal(jaStories.length, STORIES.length);
  assert.equal(enStories.length, STORIES.length);

  for (let i = 0; i < STORIES.length; i++) {
    const orig = STORIES[i];
    const ja = jaStories[i];
    const en = enStories[i];
    assert.equal(ja.id, orig.id);
    assert.equal(ja.title, orig.title);
    assert.deepEqual(ja.text, orig.text);
    assert.deepEqual(ja.nodeIds, orig.nodeIds);
    assert.deepEqual(ja.edgeTypes, orig.edgeTypes);
    assert.deepEqual(ja.focus, orig.focus);

    assert.equal(en.id, orig.id);
    assert.deepEqual(en.nodeIds, orig.nodeIds);
    assert.deepEqual(en.edgeTypes, orig.edgeTypes);
    assert.deepEqual(en.focus, orig.focus);
    assert.equal(en.charsPerSec, EN_GUIDE_CHARS_PER_SEC);
    assert.equal(JP_RE.test(en.title), false);
    for (const s of en.text) assert.equal(JP_RE.test(s), false);

    // stepDuration: JA は現行どおり (7文字/秒)、EN は 16文字/秒
    for (let step = 0; step < orig.focus.length; step++) {
      const jaDur = stepDuration(ja, step);
      const enDur = stepDuration(en, step);
      const enChars = en.focus[step].reduce((acc, idx) => acc + en.text[idx].length, 0);
      assert.equal(jaDur, stepDuration(orig, step));
      assert.equal(enDur, Math.max(8, enChars / 16));
    }
  }
});

test('formatYear / timeLabelText の EN 表記', () => {
  assert.equal(formatYear(null, 'en'), '—');
  assert.equal(formatYear(-2000, 'en'), '2000 BCE');
  assert.equal(formatYear(628, 'en'), '628');

  assert.equal(timeLabelText(START_YEAR, 'en'), 'Beginnings');
  assert.equal(timeLabelText(-2000, 'en'), '2000 BCE');
  assert.equal(timeLabelText(628, 'en'), 'Up to 628');
});
