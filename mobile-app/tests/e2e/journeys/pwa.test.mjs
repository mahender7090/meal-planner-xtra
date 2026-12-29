// "App version" journeys: installable, offline, and a static build. Black-box, same rules as the other journey files.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { APP_DIR, addButton, createEnv, mealsIn, openPlanner, planMeal, sleep } from './harness.mjs';

const RISOTTO = 'Pompoenrisotto met pecorino';

function journey(title, body, options = {}) {
  test(title, { timeout: 120000 }, async () => {
    const env = await createEnv(options);
    try { await body(env); } finally { await env.cleanup(); }
  });
}

async function waitForWorker(page) {
  await page.waitFor(`navigator.serviceWorker.ready.then((r) => !!r.active)`, 'the service worker to be active', 15000);
  await page.waitFor(`caches.keys().then(async (k) => k.length > 0 && (await (await caches.open(k[0])).keys()).length > 20)`, 'the offline copy to be stored', 15000);
}

// J28 --------------------------------------------------------------------------------------------------------
journey('J28 The browser accepts it as an installable app: manifest, icons, no installability errors', async (env) => {
  const page = await env.launch({ mobile: true, width: 390, height: 800 });
  await openPlanner(page, env);
  const manifest = await page.send('Page.getAppManifest');
  assert.deepEqual(manifest.result.errors, [], 'manifest has no errors');
  const m = JSON.parse(manifest.result.data);
  assert.equal(m.name, 'Xtra Meal Planner');
  assert.equal(m.display, 'standalone');
  assert.ok(m.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable'), 'has a maskable icon');
  await waitForWorker(page);
  await page.goto(env.url());
  await page.waitForCount({ role: 'region' }, 7);
  const installability = await page.send('Page.getInstallabilityErrors');
  assert.deepEqual(installability.result.installabilityErrors, [], 'nothing stops the browser offering "Install"');
  assert.equal(await page.eval(`document.querySelector('meta[name=theme-color]').content`), '#F26B21');
  assert.equal(await page.eval(`document.querySelector('link[rel=apple-touch-icon]') !== null`), true);
  assert.deepEqual(page.errors, []);
});

// J29 --------------------------------------------------------------------------------------------------------
journey('J29 Offline: with no connection the app still opens, shows the plan and the recipe', async (env) => {
  const page = await env.launch({ mobile: true, width: 390, height: 900 });
  await openPlanner(page, env);
  await planMeal(page, 'Wednesday 6 Jan', RISOTTO);
  await waitForWorker(page);
  await page.goto(env.url());
  await page.waitForCount({ role: 'region' }, 7);

  await env.stopServer(); // connection lost
  await page.goto(env.url());
  await page.waitForCount({ role: 'region' }, 7, 'the planner to open offline');
  await page.waitForCount(mealsIn('Wednesday 6 Jan'), 1, 'the planned meal to show offline');
  await page.click(mealsIn('Wednesday 6 Jan'));
  await page.waitForVisible({ role: 'heading', name: RISOTTO });
  assert.match(await page.bodyText(), /Ingredients/i);

  // Planning still works offline: the plan lives on the device.
  await page.click({ role: 'button', name: /^Back/ });
  await page.waitForCount({ role: 'dialog' }, 0).catch(() => {});
  await planMeal(page, 'Thursday 7 Jan', 'Rudolfjes');
  assert.equal(await page.count(mealsIn('Thursday 7 Jan')), 1);
});

// J30 --------------------------------------------------------------------------------------------------------
journey('J30 Static build: dist/ works on a plain static host (no app server) and plans and reads a recipe', async (env) => {
  const page = await env.launch({ mobile: true, width: 390, height: 900 });
  await openPlanner(page, env);
  await planMeal(page, 'Wednesday 6 Jan', RISOTTO);
  assert.equal(await page.count(mealsIn('Wednesday 6 Jan')), 1);
  await page.click(mealsIn('Wednesday 6 Jan'));
  await page.waitForVisible({ role: 'heading', name: RISOTTO });
}, { staticDir: buildDist() });

function buildDist() {
  const dir = path.join(mkdtempSync(path.join(tmpdir(), 'mp-dist-')), 'dist');
  execFileSync('python3', ['-c', `import sys; sys.path.insert(0, ${JSON.stringify(APP_DIR)}); import build, pathlib; build.build(pathlib.Path(${JSON.stringify(dir)}))`]);
  test.after(() => rmSync(path.dirname(dir), { recursive: true, force: true }));
  return dir;
}
