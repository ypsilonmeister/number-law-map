import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const ogPath = new URL('../og.png', import.meta.url);

function getMetaContent(attr, key) {
  const re = new RegExp(`<meta\\s+[^>]*${attr}=["']${key}["'][^>]*>`, 'i');
  const m = html.match(re);
  if (!m) return null;
  const cm = m[0].match(/content=["']([^"']*)["']/i);
  return cm ? cm[1] : null;
}

test('index.html に必須の OGP / Twitter メタタグが揃い、画像 URL が絶対 URL', () => {
  const requiredOg = [
    'og:title',
    'og:description',
    'og:type',
    'og:url',
    'og:site_name',
    'og:locale',
    'og:image',
    'og:image:width',
    'og:image:height',
    'og:image:type',
    'og:image:alt',
  ];
  for (const key of requiredOg) {
    const val = getMetaContent('property', key);
    assert.ok(val && val.trim().length > 0, `missing meta property="${key}"`);
  }

  const requiredTwitter = [
    'twitter:card',
    'twitter:title',
    'twitter:description',
    'twitter:image',
    'twitter:image:alt',
  ];
  for (const key of requiredTwitter) {
    const val = getMetaContent('name', key);
    assert.ok(val && val.trim().length > 0, `missing meta name="${key}"`);
  }

  assert.equal(getMetaContent('property', 'og:locale'), 'ja_JP');
  assert.equal(getMetaContent('property', 'og:image:width'), '1200');
  assert.equal(getMetaContent('property', 'og:image:height'), '630');
  assert.equal(getMetaContent('property', 'og:image:type'), 'image/png');
  assert.equal(getMetaContent('name', 'twitter:card'), 'summary_large_image');

  const ogImg = getMetaContent('property', 'og:image');
  const twImg = getMetaContent('name', 'twitter:image');
  assert.match(ogImg, /^https:\/\/.+\/og\.png$/);
  assert.equal(twImg, ogImg);
});

test('og.png が 1200x630 の PNG で 1MB 未満', () => {
  const stat = statSync(ogPath);
  assert.ok(stat.size > 0, 'og.png is empty');
  assert.ok(stat.size < 1024 * 1024, `og.png too large: ${stat.size} bytes`);

  const buf = readFileSync(ogPath);
  // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
  assert.deepEqual([...buf.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  // IHDR chunk width (bytes 16..19) & height (bytes 20..23) big-endian
  assert.equal(buf.toString('ascii', 12, 16), 'IHDR');
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  assert.equal(width, 1200);
  assert.equal(height, 630);
});
