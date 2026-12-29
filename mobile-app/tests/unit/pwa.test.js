import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (f) => readFileSync(path.join(root, f), 'utf8');
const manifest = JSON.parse(read('manifest.webmanifest'));

function pngSize(file) {
  const b = readFileSync(path.join(root, file));
  assert.equal(b.subarray(1, 4).toString(), 'PNG', `${file} is a PNG`);
  return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`;
}

test('manifest: installable basics', () => {
  assert.equal(manifest.name, 'Xtra Meal Planner');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.match(manifest.theme_color, /^#[0-9A-F]{6}$/i);
  assert.match(manifest.background_color, /^#[0-9A-F]{6}$/i);
});

test('manifest: every icon exists and has the size it claims; a maskable one is present', () => {
  for (const icon of manifest.icons) assert.equal(pngSize(icon.src), icon.sizes, icon.src);
  assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'));
  assert.ok(manifest.icons.some((i) => i.sizes === '192x192') && manifest.icons.some((i) => i.sizes === '512x512'));
  assert.equal(pngSize('icons/apple-touch-icon.png'), '180x180');
});

test('index.html links the manifest, theme colour and iOS icon, and the app registers the service worker', () => {
  const html = read('index.html');
  assert.match(html, /<link rel="manifest" href="manifest\.webmanifest">/);
  assert.match(html, /<meta name="theme-color" content="#F26B21">/);
  assert.match(html, /rel="apple-touch-icon"/);
  assert.match(html, /viewport-fit=cover/);
  assert.match(read('src/main.js'), /serviceWorker\.register\('\.\/sw\.js'\)/);
});

test('service worker: every precached file exists, and every source module is precached', () => {
  const sw = read('sw.js');
  const shell = [...sw.split('const SHELL = [')[1].split('];')[0].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  for (const f of shell.filter((f) => f !== './')) assert.ok(existsSync(path.join(root, f)), `${f} exists`);
  for (const f of readdirSync(path.join(root, 'src'))) assert.ok(shell.includes(`src/${f}`), `src/${f} is precached`);
});

test('build.py: dist is self-contained, with a catalogue index that matches the recipes', () => {
  const tmp = mkdtempSync(path.join(tmpdir(), 'mp-build-'));
  try {
    const dist = path.join(tmp, 'dist');
    execFileSync('python3', ['-c', `import sys, pathlib; sys.path.insert(0, ${JSON.stringify(root)}); import build; build.build(pathlib.Path(${JSON.stringify(dist)}))`]);
    for (const f of ['index.html', 'styles.css', 'manifest.webmanifest', 'sw.js', 'src/main.js', 'icons/icon-512.png', 'catalogue/index.json']) assert.ok(existsSync(path.join(dist, f)), f);
    const index = JSON.parse(readFileSync(path.join(dist, 'catalogue/index.json'), 'utf8'));
    assert.ok(index.length >= 11);
    for (const f of index) assert.ok(existsSync(path.join(dist, 'catalogue', f)), f);
    assert.ok(!readdirSync(dist).includes('tests'), 'no tests in the build');
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});
