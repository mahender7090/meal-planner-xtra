// End-to-end user journeys, automated. Each test is self-cleaning: own server, own Chrome profile, own catalogue copy.
// Run: node --test tests/e2e/journeys/   (or: node tests/run-journeys.mjs, which also writes tests/results/)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createEnv, mealsIn, openPlanner, planMeal, recipeRow, REAL_CATALOGUE, addButton, sleep } from './harness.mjs';

const RISOTTO = 'Pompoenrisotto met pecorino';
const catalogueFiles = () => readdirSync(REAL_CATALOGUE).filter((f) => f.endsWith('.recipe.jsonld')).map((f) => JSON.parse(readFileSync(path.join(REAL_CATALOGUE, f), 'utf8')));

/** Runs a journey in a fresh environment and always cleans up. */
function journey(title, options, body) {
  if (typeof options === 'function') { body = options; options = {}; }
  test(title, { timeout: 90000 }, async () => {
    const env = await createEnv(options);
    try { await body(env); } finally { await env.cleanup(); }
  });
}

// J1 ---------------------------------------------------------------------------------------------------------
journey('J1 First plan: add one recipe on Tuesday and see it there (E01-REQ-01, E01-REQ-04, E01-REQ-05)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  assert.match(await page.text({ role: 'heading', name: 'Plan my week' }), /Plan my week/);
  assert.match(await page.bodyText(), /4 Jan – 10 Jan 2027 Week 1, 2027/);
  assert.match(await page.bodyText(), /Nothing planned yet\./);
  assert.equal(await page.count({ role: 'region', name: 'Wednesday 6 Jan' }), 1);
  assert.match(await page.text({ role: 'region', name: 'Wednesday 6 Jan' }), /Today/);

  await page.click(addButton('Tuesday 5 Jan'));
  await page.waitForVisible({ role: 'dialog', name: 'Add a meal' });
  assert.equal(await page.count({ role: 'radio' }), 11, 'all 11 catalogue recipes are offered');
  assert.equal(await page.isDisabled({ role: 'button', name: 'Choose a recipe' }), true, 'cannot confirm before choosing a recipe');
  await page.click(recipeRow(RISOTTO));
  await page.click({ role: 'button', name: 'Add to Tuesday 5 Jan' });

  await page.waitForCount(mealsIn('Tuesday 5 Jan'), 1);
  assert.match(await page.text(mealsIn('Tuesday 5 Jan')), /^Pompoenrisotto met pecorino Hoofdgerecht · 4 personen/);
  await page.waitFor(`document.getElementById('live').textContent === 'Added to Tuesday 5 Jan.'`, 'the confirmation message');
  assert.match(await page.text({ role: 'status', name: /planned this week/ }), /1 meal planned this week\./);
  assert.deepEqual(page.errors, []);
});

// J2 ---------------------------------------------------------------------------------------------------------
journey('J2 First-use task: three meals on three different days from a fresh start (E01-REQ-05; OKR-1 behavior)', async (env) => {
  const page = await env.launch();
  const started = Date.now();
  await openPlanner(page, env);
  await planMeal(page, 'Monday 4 Jan', 'Camembertkroketjes');
  await planMeal(page, 'Wednesday 6 Jan', RISOTTO);
  await planMeal(page, 'Friday 8 Jan', 'Marmercake met chocoladeglazuur');
  const seconds = (Date.now() - started) / 1000;
  for (const day of ['Monday 4 Jan', 'Wednesday 6 Jan', 'Friday 8 Jan']) assert.equal(await page.count(mealsIn(day)), 1, day);
  for (const day of ['Tuesday 5 Jan', 'Thursday 7 Jan', 'Saturday 9 Jan', 'Sunday 10 Jan']) assert.equal(await page.count(mealsIn(day)), 0, day);
  assert.match(await page.bodyText(), /3 meals planned this week\./);
  assert.ok(seconds < 180, `three meals took ${seconds}s; the brief allows three minutes`); // automation is far faster than a person; this only guards against a stuck flow
});

// J3 ---------------------------------------------------------------------------------------------------------
journey('J3 Come back later: plan, quit the browser fully, reopen, find the meals and read a recipe (E01-REQ-10, E01-REQ-11; OKR-2 behavior)', async (env) => {
  let page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  await planMeal(page, 'Thursday 7 Jan', 'Hindestoofpot met vijgen en chocolade');
  await planMeal(page, 'Sunday 10 Jan', 'Rudolfjes');
  page.close();
  await env.quit(); // every window closed, nothing kept in memory

  page = await env.launch(); // same profile, same address, a normal window
  await openPlanner(page, env);
  assert.match(await page.text(mealsIn('Tuesday 5 Jan')), /^Pompoenrisotto met pecorino/);
  assert.match(await page.text(mealsIn('Thursday 7 Jan')), /^Hindestoofpot met vijgen en chocolade/);
  assert.match(await page.text(mealsIn('Sunday 10 Jan')), /^Rudolfjes/);
  assert.equal(await page.count(mealsIn('Monday 4 Jan')), 0);

  await page.click(mealsIn('Tuesday 5 Jan'));
  await page.waitForVisible({ role: 'dialog', name: 'Recipe details' });
  const details = await page.text({ role: 'dialog', name: 'Recipe details' });
  assert.match(details, /300 g arborio- of carnarolirijst/);
  assert.match(details, /Planned for Tuesday 5 Jan/);
  assert.deepEqual(page.errors, []);
});

// J4 ---------------------------------------------------------------------------------------------------------
journey('J4 Private window: starts empty and keeps nothing after it closes, as the brief states (E01-REQ-10 boundary)', async (env) => {
  let page = await env.launch({ incognito: true });
  await openPlanner(page, env);
  assert.match(await page.bodyText(), /Nothing planned yet\./);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  page.close();
  await env.quit();

  page = await env.launch({ incognito: true });
  await openPlanner(page, env);
  assert.equal(await page.count(mealsIn('Tuesday 5 Jan')), 0, 'a private window discards stored data when it closes');
  assert.match(await page.bodyText(), /Nothing planned yet\./);
});

// J5 ---------------------------------------------------------------------------------------------------------
journey('J5 Busy day: several meals on one day, including the same recipe twice (E01-REQ-06, E01-REQ-07, INV-4)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  await page.click(addButton('Tuesday 5 Jan'));
  await page.waitForVisible({ role: 'dialog', name: 'Add a meal' });
  assert.match(await page.text(recipeRow(RISOTTO)), /already planned this day/);
  await page.click({ role: 'button', name: 'Close without saving' });
  await page.waitForCount({ role: 'dialog' }, 0);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  await planMeal(page, 'Tuesday 5 Jan', 'Camembertkroketjes');

  assert.equal(await page.count(mealsIn('Tuesday 5 Jan')), 3);
  const names = await page.names(mealsIn('Tuesday 5 Jan'));
  assert.equal(names.filter((n) => n.startsWith(RISOTTO)).length, 2, 'the same recipe is two separate entries');
  assert.ok(names[2].startsWith('Camembertkroketjes'), 'entries keep the order they were added');
  const stored = JSON.parse(await page.stored());
  assert.equal(stored.length, 3);
  assert.equal(new Set(stored.map((m) => m.id)).size, 3, 'each planned meal has its own identity');
  assert.match(await page.bodyText(), /3 meals planned this week\./);
});

// J6 ---------------------------------------------------------------------------------------------------------
journey('J6 Week boundaries: 1 to 3 January 2027 belong to week 53 of 2026 (E01-REQ-03, INV-1)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await page.click({ role: 'button', name: 'Previous week' });
  await page.waitFor(`document.body.innerText.includes('Week 53, 2026')`, 'week 53');
  assert.match(await page.bodyText(), /28 Dec – 3 Jan 2027 Week 53, 2026/);
  assert.deepEqual(await page.names({ role: 'region' }), ['Monday 28 Dec', 'Tuesday 29 Dec', 'Wednesday 30 Dec', 'Thursday 31 Dec', 'Friday 1 Jan', 'Saturday 2 Jan', 'Sunday 3 Jan']);
  assert.equal(await page.count({ role: 'button', name: 'Back to this week' }), 1);
  await page.click({ role: 'button', name: 'Back to this week' });
  await page.waitFor(`document.body.innerText.includes('Week 1, 2027')`, 'week 1 again');
  assert.equal(await page.count({ role: 'button', name: 'Back to this week' }), 0);
  await page.click({ role: 'button', name: 'Next week' });
  await page.waitFor(`document.body.innerText.includes('Week 2, 2027')`, 'week 2');
  assert.match(await page.bodyText(), /11 Jan – 17 Jan 2027/);
  assert.match(await page.bodyText(), /Nothing planned yet\./);
});

// J7 ---------------------------------------------------------------------------------------------------------
journey('J7 Plan across weeks: each meal shows only in its own week (E01-REQ-03, E01-REQ-05, INV-1)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await page.click({ role: 'button', name: 'Previous week' });
  await page.waitFor(`document.body.innerText.includes('Week 53, 2026')`, 'week 53');
  await planMeal(page, 'Friday 1 Jan', 'Sneeuwmuffins met witte chocolade en kokos');
  await page.click({ role: 'button', name: 'Next week' });
  await page.waitFor(`document.body.innerText.includes('Week 1, 2027')`, 'week 1');
  assert.equal(await page.count({ role: 'button', name: /Sneeuwmuffins/ }), 0, 'the 1 January meal is not in week 1');
  await planMeal(page, 'Monday 4 Jan', RISOTTO);
  await page.click({ role: 'button', name: 'Previous week' });
  await page.waitFor(`document.body.innerText.includes('Week 53, 2026')`, 'week 53 again');
  assert.equal(await page.count({ role: 'button', name: /Pompoenrisotto/ }), 0, 'the 4 January meal is not in week 53');
  assert.match(await page.text(mealsIn('Friday 1 Jan')), /^Sneeuwmuffins/);
  const stored = JSON.parse(await page.stored());
  assert.deepEqual(stored.map((m) => m.date).sort(), ['2027-01-01', '2027-01-04']);
});

// J8 ---------------------------------------------------------------------------------------------------------
journey('J8 Read the recipe: every planned recipe opens with its catalogue details; the source is text only (E01-REQ-11, E01-REQ-12)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  const recipes = catalogueFiles();
  for (const r of recipes) await planMeal(page, 'Tuesday 5 Jan', r.name);
  assert.equal(await page.count(mealsIn('Tuesday 5 Jan')), 11);

  for (const r of recipes) {
    await page.click({ role: 'button', name: new RegExp(`^${r.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} `), within: 'Tuesday 5 Jan' });
    await page.waitForVisible({ role: 'dialog', name: 'Recipe details' });
    const shown = await page.eval(`(() => { const d = document.querySelector('[role=dialog]'); return { title: d.querySelector('h2').innerText, items: [...d.querySelectorAll('.detail li')].map(e => e.innerText), text: d.innerText.replace(/\\s+/g,' ') } })()`);
    assert.equal(shown.title, r.name);
    assert.deepEqual(shown.items, [...r.recipeIngredient, ...r.recipeInstructions.map((s) => s.text)], r.name);
    assert.ok(shown.text.includes(r.recipeCategory) && shown.text.includes(r.recipeYield) && shown.text.includes(r.isBasedOn), r.name);
    assert.equal(await page.eval(`document.querySelectorAll('[role=dialog] a, [role=dialog] [href]').length`), 0, 'the source is not a link');
    await page.press('Escape');
    await page.waitForCount({ role: 'dialog' }, 0);
  }
  assert.equal(page.requests.filter((u) => u.includes('libelle-lekker.be')).length, 0, 'no request to a recipe source');
  assert.deepEqual(page.errors, []);
});

// J9 ---------------------------------------------------------------------------------------------------------
journey('J9 Recipe edited later: the opened meal shows the new text; the stored plan does not change (E01-REQ-11, E01-REQ-13, INV-7)', { editableCatalogue: true }, async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  const before = await page.stored();
  assert.ok(!/arborio|personen|Hoofdgerecht/.test(before), 'no recipe text in storage');

  const file = path.join(env.catalogue, 'pompoenrisotto-met-pecorino.recipe.jsonld');
  const json = JSON.parse(readFileSync(file, 'utf8'));
  json.recipeIngredient[0] = '300 g GEWIJZIGDE rijst';
  json.recipeYield = '6 personen';
  writeFileSync(file, JSON.stringify(json));

  await openPlanner(page, env);
  await page.click(mealsIn('Tuesday 5 Jan'));
  await page.waitForVisible({ role: 'dialog', name: 'Recipe details' });
  const t = await page.text({ role: 'dialog', name: 'Recipe details' });
  assert.match(t, /300 g GEWIJZIGDE rijst/);
  assert.match(t, /6 personen/);
  assert.doesNotMatch(t, /arborio/);
  assert.equal(await page.stored(), before, 'the stored plan is byte-for-byte unchanged');
});

// J10 --------------------------------------------------------------------------------------------------------
journey('J10 Save fails: clear message, nothing shown as saved, choice kept; pressing again works once storage recovers (E01-REQ-09, INV-5)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Monday 4 Jan', 'Rudolfjes');
  const saved = await page.stored();

  await page.eval(`window.__setItem = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; true`);
  await page.click(addButton('Thursday 7 Jan'));
  await page.waitForVisible({ role: 'dialog', name: 'Add a meal' });
  await page.click(recipeRow('Hindestoofpot'));
  await page.click({ role: 'button', name: 'Add to Thursday 7 Jan' });
  await page.waitForVisible({ role: 'alert', name: "We couldn't save this meal. Your plan has not changed. Try again." });
  assert.equal(await page.count({ role: 'dialog', name: 'Add a meal' }), 1, 'the sheet stays open');
  assert.equal(await page.count({ role: 'button', name: 'Add to Thursday 7 Jan' }), 1, 'the chosen day and recipe are kept');
  assert.equal(await page.count({ role: 'radio', name: /^Hindestoofpot/ }), 1);
  assert.equal(await page.eval(`document.querySelector('[aria-checked=true]').innerText.startsWith('Hindestoofpot')`), true);
  assert.equal(await page.stored(), saved, 'stored plan unchanged');

  await page.eval(`Storage.prototype.setItem = window.__setItem; true`);
  await page.click({ role: 'button', name: 'Add to Thursday 7 Jan' });
  await page.waitForCount({ role: 'dialog' }, 0);
  await page.waitForCount(mealsIn('Thursday 7 Jan'), 1);
  assert.equal(await page.count(mealsIn('Monday 4 Jan')), 1, 'the earlier meal is intact');
  assert.equal(JSON.parse(await page.stored()).length, 2, 'saved once, not twice');
});

// J11 --------------------------------------------------------------------------------------------------------
journey('J11 Recipe gone: a planned meal whose recipe left the catalogue explains itself and the week stays intact (E01-REQ-11 failure path)', { editableCatalogue: true }, async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', 'Rudolfjes');
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  rmSync(path.join(env.catalogue, 'rudolfjes.recipe.jsonld'));

  await openPlanner(page, env);
  assert.equal(await page.count(mealsIn('Tuesday 5 Jan')), 2, 'both meals still on Tuesday');
  await page.click({ role: 'button', name: /^Unknown recipe/, within: 'Tuesday 5 Jan' });
  await page.waitForVisible({ role: 'alert', name: "We couldn't load this recipe." });
  await page.click({ role: 'button', name: 'Back' });
  await page.waitForCount({ role: 'dialog' }, 0);
  assert.equal(await page.count(mealsIn('Tuesday 5 Jan')), 2);
  await page.click({ role: 'button', name: /^Pompoenrisotto/, within: 'Tuesday 5 Jan' });
  await page.waitForVisible({ role: 'dialog', name: 'Recipe details' });
  assert.match(await page.text({ role: 'dialog', name: 'Recipe details' }), /arborio/);
});

// J12 --------------------------------------------------------------------------------------------------------
journey('J12 Keyboard only: plan a meal with Tab, Enter and Escape; focus always returns to where it came from (accessibility floor)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  // Tab from the page start to the Tuesday "+ Add meal" button.
  let guard = 0;
  while ((await page.focused()) !== 'Add a meal on Tuesday 5 Jan' && guard++ < 40) await page.press('Tab');
  assert.equal(await page.focused(), 'Add a meal on Tuesday 5 Jan', 'reached the Tuesday add button by Tab');

  await page.press('Enter');
  await page.waitForVisible({ role: 'dialog', name: 'Add a meal' });
  assert.equal(await page.focused(), 'Close without saving', 'focus moves into the sheet');
  assert.equal(await page.eval(`document.getElementById('week').hasAttribute('inert')`), true, 'the week behind the sheet is inert');

  await page.press('Escape');
  await page.waitForCount({ role: 'dialog' }, 0);
  assert.equal(await page.focused(), 'Add a meal on Tuesday 5 Jan', 'Escape returns focus to the opener');

  await page.press('Enter');
  await page.waitForVisible({ role: 'dialog', name: 'Add a meal' });
  guard = 0;
  while (!(await page.focused()).startsWith('Camembertkroketjes') && guard++ < 40) await page.press('Tab');
  assert.ok((await page.focused()).startsWith('Camembertkroketjes'), 'reached a recipe row by Tab');
  await page.press('Enter');
  assert.ok((await page.focused()).startsWith('Camembertkroketjes'), 'focus stays on the chosen recipe');
  assert.equal(await page.eval(`document.activeElement.getAttribute('aria-checked')`), 'true');
  guard = 0;
  while ((await page.focused()) !== 'Add to Tuesday 5 Jan' && guard++ < 40) await page.press('Tab');
  assert.equal(await page.focused(), 'Add to Tuesday 5 Jan');
  await page.press('Enter');
  await page.waitForCount(mealsIn('Tuesday 5 Jan'), 1);
  assert.equal(await page.focused(), 'Add a meal on Tuesday 5 Jan', 'after saving, focus is back on the day\'s add button');
  assert.deepEqual(page.errors, []);
});

// J13 --------------------------------------------------------------------------------------------------------
journey('J13 Phone size (360 x 640): pick a recipe far down the list; no sideways scroll; the confirm button stays reachable (layout, scroll position)', async (env) => {
  const page = await env.launch({ width: 360, height: 640, mobile: true });
  await openPlanner(page, env);
  const overflow = () => page.eval(`document.documentElement.scrollWidth - document.documentElement.clientWidth`);
  assert.ok((await overflow()) <= 0, 'no sideways scroll on the week');
  await page.click(addButton('Saturday 9 Jan'));
  await page.waitForVisible({ role: 'dialog', name: 'Add a meal' });
  assert.ok((await overflow()) <= 0, 'no sideways scroll in the sheet');
  assert.equal(await page.eval(`[...document.querySelectorAll('.chip')].every(c => c.getBoundingClientRect().right <= innerWidth + 0.5)`), true, 'all seven day chips fit');

  await page.eval(`document.querySelector('.sheetbody').scrollTop = document.querySelector('.sheetbody').scrollHeight; true`);
  const scrolled = await page.eval(`Math.round(document.querySelector('.sheetbody').scrollTop)`);
  assert.ok(scrolled > 100, 'the list is long enough to scroll on a phone');
  await page.click(recipeRow('Sneeuwmuffins'));
  assert.equal(await page.eval(`Math.round(document.querySelector('.sheetbody').scrollTop)`), scrolled, 'choosing a recipe does not jump the list');
  const confirm = await page.eval(`(() => { const r = document.getElementById('confirm').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight }; })()`);
  assert.ok(confirm.top >= 0 && confirm.bottom <= confirm.h, 'the confirm button is inside the screen');
  await page.click({ role: 'button', name: 'Add to Saturday 9 Jan' });
  await page.waitForCount(mealsIn('Saturday 9 Jan'), 1);
  assert.match(await page.text(mealsIn('Saturday 9 Jan')), /^Sneeuwmuffins met witte chocolade en kokos/);
  assert.ok((await overflow()) <= 0);
});

// J15 --------------------------------------------------------------------------------------------------------
// Found as a bug in the first run (day chips were 42 px wide at 360 px, the spec says 48 px) and fixed in epic 2 work.
journey('J15 Phone size (360 x 640): every control is at least 48 px high and wide (accessibility floor)', async (env) => {
  const page = await env.launch({ width: 360, height: 640, mobile: true });
  await openPlanner(page, env);
  await page.click(addButton('Saturday 9 Jan'));
  await page.waitForVisible({ role: 'dialog', name: 'Add a meal' });
  const small = await page.eval(`[...document.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => { const r = b.getBoundingClientRect(); return { name: b.getAttribute('aria-label') || b.innerText.trim().slice(0, 20), w: Math.round(r.width), h: Math.round(r.height) }; }).filter((x) => x.w < 48 || x.h < 48)`);
  assert.deepEqual(small, [], 'controls smaller than 48 px');
});

// J14 --------------------------------------------------------------------------------------------------------
journey('J14 Default date: without any override the planner opens on the real current week in Europe/Brussels (E01-REQ-01)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env, ''); // no ?today=
  // Expected values come from this test's own calendar math, not from the app.
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels' }).format(new Date());
  const [y, m, d] = today.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  const monday = new Date(utc); monday.setUTCDate(utc.getUTCDate() - ((utc.getUTCDay() + 6) % 7));
  const sunday = new Date(monday); sunday.setUTCDate(monday.getUTCDate() + 6);
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const short = (x) => `${x.getUTCDate()} ${mon[x.getUTCMonth()]}`;
  assert.ok((await page.bodyText()).includes(`${short(monday)} – ${short(sunday)} ${sunday.getUTCFullYear()}`), `week range ${short(monday)} – ${short(sunday)}`);
  const todayLabel = `${day[utc.getUTCDay()]} ${short(utc)}`;
  assert.match(await page.text({ role: 'region', name: todayLabel }), /Today/);
  assert.equal(await page.count({ role: 'button', name: 'Back to this week' }), 0, 'already on the current week');
  await sleep(0);
});
