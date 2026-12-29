// Epic 2 end-to-end journeys: move, remove and undo. Same rules as journeys.test.mjs: black-box, self-cleaning, no retries.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { addButton, createEnv, mealsIn, openPlanner, planMeal, REAL_CATALOGUE } from './harness.mjs';

const RISOTTO = 'Pompoenrisotto met pecorino';
const CAMEMBERT = 'Camembertkroketjes';
const RUDOLF = 'Rudolfjes';

function journey(title, body, options = {}) {
  test(title, { timeout: 120000 }, async () => {
    const env = await createEnv(options);
    try { await body(env); } finally { await env.cleanup(); }
  });
}

const changeButton = (recipe, day) => ({ role: 'button', name: `Change ${recipe} on ${day}` });
const chip = (short, date) => ({ role: 'button', name: new RegExp(`^${short} ${date}\\b`), within: undefined });
const live = (page) => page.eval(`document.getElementById('live').innerText.replace(/\\s+/g,' ').trim()`);
const catalogueHash = () => createHash('sha256').update(readdirSync(REAL_CATALOGUE).sort().map((f) => readFileSync(path.join(REAL_CATALOGUE, f), 'utf8')).join('|')).digest('hex');
const stored = async (page) => JSON.parse(await page.stored());

async function openChange(page, recipe, day) {
  await page.click(changeButton(recipe, day));
  await page.waitForVisible({ role: 'dialog', name: 'Change meal' });
}
async function moveMeal(page, recipe, fromDay, short, date, toDay) {
  await openChange(page, recipe, fromDay);
  await page.click({ role: 'button', name: 'Move to another day' });
  await page.waitForVisible({ role: 'dialog', name: 'Move meal' });
  await page.click(chip(short, date));
  await page.click({ role: 'button', name: `Move to ${toDay}` });
  await page.waitForCount({ role: 'dialog' }, 0, 'the move sheet to close');
}
async function removeMeal(page, recipe, day) {
  await openChange(page, recipe, day);
  await page.click({ role: 'button', name: 'Remove from plan' });
  await page.waitForCount({ role: 'dialog' }, 0, 'the change sheet to close');
}

// J16 --------------------------------------------------------------------------------------------------------
journey('J16 Move a meal: Tuesday to Friday; only that meal changes (E02-REQ-01, 02, 03, 08; INV-4, INV-6)', async (env) => {
  const before = catalogueHash();
  const page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  await planMeal(page, 'Wednesday 6 Jan', CAMEMBERT);
  const idBefore = (await stored(page)).find((m) => m.date === '2027-01-05').id;

  await openChange(page, RISOTTO, 'Tuesday 5 Jan');
  assert.match(await page.text({ role: 'dialog', name: 'Change meal' }), /Planned for Tuesday 5 Jan/);
  assert.equal(await page.count({ role: 'button', name: 'Remove from plan' }), 1, 'Remove is offered next to Move');
  await page.click({ role: 'button', name: 'Move to another day' });
  await page.waitForVisible({ role: 'dialog', name: 'Move meal' });
  const names = await page.names({ role: 'button', name: /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+/ });
  assert.equal(names.length, 7, 'exactly the seven days of the meal\'s week');
  assert.deepEqual(names.map((n) => n.split(' ').slice(0, 2).join(' ')), ['Mon 4', 'Tue 5', 'Wed 6', 'Thu 7', 'Fri 8', 'Sat 9', 'Sun 10']);
  assert.match(names[1], /now$/, 'the current day is marked');
  assert.equal(await page.isDisabled({ role: 'button', name: 'Choose another day' }), true, 'nothing to confirm until another day is chosen');
  await page.click(chip('Fri', 8));
  await page.click({ role: 'button', name: 'Move to Friday 8 Jan' });
  await page.waitForCount({ role: 'dialog' }, 0);

  assert.equal(await page.count(mealsIn('Tuesday 5 Jan')), 0);
  assert.match(await page.text(mealsIn('Friday 8 Jan')), /^Pompoenrisotto met pecorino/);
  assert.match(await page.text(mealsIn('Wednesday 6 Jan')), /^Camembertkroketjes/, 'the other meal did not move');
  await page.waitFor(`document.getElementById('live').innerText.trim() === 'Moved to Friday 8 Jan.'`, 'the confirmation');
  const after = await stored(page);
  assert.equal(after.length, 2);
  const moved = after.find((m) => m.id === idBefore);
  assert.deepEqual(Object.keys(moved).sort(), ['date', 'id', 'recipeId']);
  assert.equal(moved.date, '2027-01-08', 'same identity, new date');
  assert.equal(catalogueHash(), before, 'recipe files are untouched');
  assert.deepEqual(page.errors, []);
});

// J17 --------------------------------------------------------------------------------------------------------
journey('J17 Two meals of the same recipe on one day: moving one leaves the other (E02-REQ-08, INV-4)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  await planMeal(page, 'Tuesday 5 Jan', CAMEMBERT);
  const ids = (await stored(page)).map((m) => m.id);

  await moveMeal(page, RISOTTO, 'Tuesday 5 Jan', 'Sat', 9, 'Saturday 9 Jan'); // the first risotto button
  const after = await stored(page);
  assert.equal(after.find((m) => m.id === ids[0]).date, '2027-01-09', 'the chosen one moved');
  assert.equal(after.find((m) => m.id === ids[1]).date, '2027-01-05', 'its twin stayed');
  assert.equal(after.find((m) => m.id === ids[2]).date, '2027-01-05');
  assert.equal(await page.count(mealsIn('Tuesday 5 Jan')), 2);
  assert.equal(await page.count(mealsIn('Saturday 9 Jan')), 1);
});

// J18 --------------------------------------------------------------------------------------------------------
journey('J18 Week edges: Monday to Sunday and back; a meal in week 53 of 2026 stays in that week (E02-REQ-02, 03, 04, INV-1)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Monday 4 Jan', RISOTTO);
  await moveMeal(page, RISOTTO, 'Monday 4 Jan', 'Sun', 10, 'Sunday 10 Jan');
  assert.equal(await page.count(mealsIn('Sunday 10 Jan')), 1);
  await moveMeal(page, RISOTTO, 'Sunday 10 Jan', 'Mon', 4, 'Monday 4 Jan');
  assert.equal(await page.count(mealsIn('Monday 4 Jan')), 1);

  await page.click({ role: 'button', name: 'Previous week' });
  await page.waitFor(`document.body.innerText.includes('Week 53, 2026')`, 'week 53');
  await planMeal(page, 'Saturday 2 Jan', RUDOLF);
  await openChange(page, RUDOLF, 'Saturday 2 Jan');
  await page.click({ role: 'button', name: 'Move to another day' });
  await page.waitForVisible({ role: 'dialog', name: 'Move meal' });
  const days = (await page.names({ role: 'button', name: /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+/ })).map((n) => n.split(' ').slice(0, 2).join(' '));
  assert.deepEqual(days, ['Mon 28', 'Tue 29', 'Wed 30', 'Thu 31', 'Fri 1', 'Sat 2', 'Sun 3'], 'only 28 Dec to 3 Jan, never 4 January');
  await page.click(chip('Mon', 28));
  await page.click({ role: 'button', name: 'Move to Monday 28 Dec' });
  await page.waitForCount({ role: 'dialog' }, 0);
  assert.equal(await page.count(mealsIn('Monday 28 Dec')), 1);
  assert.deepEqual((await stored(page)).map((m) => m.date).sort(), ['2026-12-28', '2027-01-04']);
});

// J19 --------------------------------------------------------------------------------------------------------
journey('J19 Remove at once with Undo: no question first; a lone meal leaves an empty day; Undo brings it back (E02-REQ-05, 06, 07, 09)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', RUDOLF);
  const original = (await stored(page))[0];

  await openChange(page, RUDOLF, 'Tuesday 5 Jan');
  await page.click({ role: 'button', name: 'Remove from plan' });
  await page.waitForCount({ role: 'dialog' }, 0, 'no confirmation question: the sheet closes at once');
  assert.equal(await page.count(mealsIn('Tuesday 5 Jan')), 0);
  assert.match(await page.text({ role: 'region', name: 'Tuesday 5 Jan' }), /No meal yet/, 'the day shows as empty');
  assert.match(await page.bodyText(), /Nothing planned yet\./);
  assert.equal(await live(page), 'Removed Rudolfjes from Tuesday 5 Jan. Undo');
  assert.deepEqual(await stored(page), []);

  await page.click({ role: 'button', name: 'Undo' });
  await page.waitForCount(mealsIn('Tuesday 5 Jan'), 1);
  assert.deepEqual((await stored(page))[0], original, 'same id, date and recipe');
  assert.equal(await live(page), 'Restored Rudolfjes to Tuesday 5 Jan.');
  assert.equal(await page.count({ role: 'button', name: 'Undo' }), 0, 'Undo is used up');
});

// J20 --------------------------------------------------------------------------------------------------------
journey('J20 Remove one of three: only that one goes, and Undo puts it back in its place (E02-REQ-06, 07, 08)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  await planMeal(page, 'Tuesday 5 Jan', CAMEMBERT);
  await planMeal(page, 'Thursday 7 Jan', RUDOLF);
  const start = await stored(page);

  await removeMeal(page, RISOTTO, 'Tuesday 5 Jan'); // the first of the two
  let rest = await stored(page);
  assert.deepEqual(rest.map((m) => m.id), [start[1].id, start[2].id, start[3].id], 'exactly the first meal is gone');
  assert.equal(await page.count(mealsIn('Tuesday 5 Jan')), 2);
  assert.equal(await page.count(mealsIn('Thursday 7 Jan')), 1);

  await page.click({ role: 'button', name: 'Undo' });
  await page.waitForCount(mealsIn('Tuesday 5 Jan'), 3);
  assert.deepEqual(await stored(page), start, 'the stored plan is exactly what it was');
  const order = await page.names(mealsIn('Tuesday 5 Jan'));
  assert.ok(order[0].startsWith(RISOTTO) && order[1].startsWith(RISOTTO) && order[2].startsWith(CAMEMBERT), 'same order on the day');
});

// J21 --------------------------------------------------------------------------------------------------------
journey('J21 Undo lasts a short time and survives leaving the week; afterwards the meal stays removed (E02-REQ-07)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', RUDOLF);
  await planMeal(page, 'Wednesday 6 Jan', CAMEMBERT);

  await removeMeal(page, RUDOLF, 'Tuesday 5 Jan');
  await page.click({ role: 'button', name: 'Next week' }); // leave the week while Undo shows
  await page.waitFor(`document.body.innerText.includes('Week 2, 2027')`, 'week 2');
  assert.equal(await page.count({ role: 'button', name: 'Undo' }), 1, 'Undo is still offered in another week');
  await page.click({ role: 'button', name: 'Undo' });
  assert.equal(await live(page), 'Restored Rudolfjes to Tuesday 5 Jan.');
  await page.click({ role: 'button', name: 'Previous week' });
  await page.waitForCount(mealsIn('Tuesday 5 Jan'), 1);

  await removeMeal(page, CAMEMBERT, 'Wednesday 6 Jan');
  assert.equal(await page.count({ role: 'button', name: 'Undo' }), 1);
  await page.eval(`document.activeElement.blur(); true`); // focus moves away, so the message may run out
  await page.waitFor(`!document.getElementById('undo')`, 'the Undo message to go away', 12000);
  assert.equal(await page.count(mealsIn('Wednesday 6 Jan')), 0, 'removed for good');
  assert.equal((await stored(page)).length, 1);
});

// J22 --------------------------------------------------------------------------------------------------------
journey('J22 Changes survive a full browser quit: move, remove and undo are all kept (E02-REQ-10)', async (env) => {
  let page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  await planMeal(page, 'Wednesday 6 Jan', CAMEMBERT);
  await planMeal(page, 'Thursday 7 Jan', RUDOLF);
  await moveMeal(page, RISOTTO, 'Tuesday 5 Jan', 'Fri', 8, 'Friday 8 Jan'); // moved
  await removeMeal(page, CAMEMBERT, 'Wednesday 6 Jan'); // removed for good
  await page.waitFor(`!!document.getElementById('undo')`, 'the Undo message');
  await removeMeal(page, RUDOLF, 'Thursday 7 Jan'); // removed, then restored
  await page.click({ role: 'button', name: 'Undo' });
  await page.waitForCount(mealsIn('Thursday 7 Jan'), 1);
  page.close();
  await env.quit();

  page = await env.launch();
  await openPlanner(page, env);
  assert.match(await page.text(mealsIn('Friday 8 Jan')), /^Pompoenrisotto/);
  assert.match(await page.text(mealsIn('Thursday 7 Jan')), /^Rudolfjes/);
  for (const day of ['Tuesday 5 Jan', 'Wednesday 6 Jan']) assert.equal(await page.count(mealsIn(day)), 0, day);
  assert.match(await page.bodyText(), /2 meals planned this week\./);
  await page.click(mealsIn('Friday 8 Jan'));
  await page.waitForVisible({ role: 'dialog', name: 'Recipe details' });
  assert.match(await page.text({ role: 'dialog', name: 'Recipe details' }), /Planned for Friday 8 Jan/);
});

// J23 --------------------------------------------------------------------------------------------------------
journey('J23 Failed saves: move, remove and undo each say so and leave the plan as it was (E02-REQ-11, INV-5)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  await planMeal(page, 'Wednesday 6 Jan', CAMEMBERT);
  const saved = await page.stored();
  const failing = () => page.eval(`window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; true`);
  const working = () => page.eval(`Storage.prototype.setItem = window.__set; true`);
  const message = "We couldn't save this change. Your plan has not changed. Try again.";

  // move
  await failing();
  await openChange(page, RISOTTO, 'Tuesday 5 Jan');
  await page.click({ role: 'button', name: 'Move to another day' });
  await page.waitForVisible({ role: 'dialog', name: 'Move meal' });
  await page.click(chip('Fri', 8));
  await page.click({ role: 'button', name: 'Move to Friday 8 Jan' });
  await page.waitForVisible({ role: 'alert', name: message });
  assert.equal(await page.count({ role: 'button', name: 'Move to Friday 8 Jan' }), 1, 'the choice is kept');
  assert.equal(await page.stored(), saved);
  await working();
  await page.click({ role: 'button', name: 'Move to Friday 8 Jan' });
  await page.waitForCount({ role: 'dialog' }, 0);
  assert.equal(await page.count(mealsIn('Friday 8 Jan')), 1, 'works again once storage recovers');

  // remove
  const afterMove = await page.stored();
  await failing();
  await openChange(page, CAMEMBERT, 'Wednesday 6 Jan');
  await page.click({ role: 'button', name: 'Remove from plan' });
  await page.waitForVisible({ role: 'alert', name: message });
  assert.equal(await page.stored(), afterMove);
  await page.click({ role: 'button', name: 'Close without changing' });
  await page.waitForCount({ role: 'dialog' }, 0);
  assert.equal(await page.count(mealsIn('Wednesday 6 Jan')), 1, 'the meal is still there');
  assert.equal(await page.count({ role: 'button', name: 'Undo' }), 0, 'no Undo for something that did not happen');
  await working();

  // undo
  await removeMeal(page, CAMEMBERT, 'Wednesday 6 Jan');
  const afterRemove = await page.stored();
  await failing();
  await page.click({ role: 'button', name: 'Undo' });
  await page.waitFor(`document.getElementById('live').innerText.includes("We couldn't save this change.")`, 'the undo failure message');
  assert.equal(await page.stored(), afterRemove);
  assert.equal(await page.count({ role: 'button', name: 'Undo' }), 1, 'Undo can be tried again');
  await working();
  await page.click({ role: 'button', name: 'Undo' });
  await page.waitForCount(mealsIn('Wednesday 6 Jan'), 1);
  assert.equal((await stored(page)).length, 2);
});

// J24 --------------------------------------------------------------------------------------------------------
journey('J24 Keyboard only: move and remove with Tab, Enter and Escape; focus returns to a sensible place', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  const tabTo = async (label, limit = 60) => {
    let n = 0;
    while (!(await page.focused()).startsWith(label) && n++ < limit) await page.press('Tab');
    assert.ok((await page.focused()).startsWith(label), `reached "${label}" by Tab, got "${await page.focused()}"`);
  };

  await tabTo(`Change ${RISOTTO} on Tuesday 5 Jan`);
  await page.press('Enter');
  await page.waitForVisible({ role: 'dialog', name: 'Change meal' });
  assert.equal(await page.focused(), 'Close without changing', 'focus moves into the sheet');
  assert.equal(await page.eval(`document.getElementById('week').hasAttribute('inert')`), true);
  await page.press('Escape');
  await page.waitForCount({ role: 'dialog' }, 0);
  assert.equal(await page.focused(), `Change ${RISOTTO} on Tuesday 5 Jan`, 'Escape returns focus to the Change button');

  await page.press('Enter');
  await tabTo('Move to another day');
  await page.press('Enter');
  await page.waitForVisible({ role: 'dialog', name: 'Move meal' });
  await tabTo('Fri 8');
  await page.press('Enter');
  await tabTo('Move to Friday 8 Jan');
  await page.press('Enter');
  await page.waitForCount({ role: 'dialog' }, 0);
  assert.equal(await page.focused(), `Change ${RISOTTO} on Friday 8 Jan`, 'after a move, focus is on the meal\'s Change button');

  await page.press('Enter');
  await tabTo('Remove from plan');
  await page.press('Enter');
  await page.waitForCount({ role: 'dialog' }, 0);
  assert.equal(await page.focused(), 'Undo', 'after a removal, focus is on Undo so it can be reached in time');
  await page.press('Enter');
  await page.waitForCount(mealsIn('Friday 8 Jan'), 1);
  assert.equal(await page.focused(), 'Add a meal on Friday 8 Jan', 'after Undo, focus is on the day\'s add button');
  assert.deepEqual(page.errors, []);
});

// J25 --------------------------------------------------------------------------------------------------------
journey('J25 Phone size (360 x 640): change, move and remove fit the screen and work (layout)', async (env) => {
  const page = await env.launch({ width: 360, height: 640, mobile: true });
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  const overflow = () => page.eval(`document.documentElement.scrollWidth - document.documentElement.clientWidth`);
  const small = () => page.eval(`[...document.querySelectorAll('button')].filter((b) => b.getClientRects().length && !b.closest('[inert]')).map((b) => { const r = b.getBoundingClientRect(); return { n: b.getAttribute('aria-label') || b.innerText.trim().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height) }; }).filter((x) => x.w < 48 || x.h < 48)`);
  assert.deepEqual(await small(), [], 'week controls are 48 px or more');
  await openChange(page, RISOTTO, 'Tuesday 5 Jan');
  assert.ok((await overflow()) <= 0);
  assert.deepEqual(await small(), []);
  await page.click({ role: 'button', name: 'Move to another day' });
  await page.waitForVisible({ role: 'dialog', name: 'Move meal' });
  assert.ok((await overflow()) <= 0, 'no sideways scroll in the move sheet');
  assert.deepEqual(await small(), []);
  await page.click(chip('Sat', 9));
  const confirm = await page.eval(`(() => { const r = document.getElementById('confirmmove').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })()`);
  assert.equal(confirm, true, 'the Move button is on screen');
  await page.click({ role: 'button', name: 'Move to Saturday 9 Jan' });
  await page.waitForCount(mealsIn('Saturday 9 Jan'), 1);
  await removeMeal(page, RISOTTO, 'Saturday 9 Jan');
  assert.equal(await page.count({ role: 'button', name: 'Undo' }), 1);
  assert.ok((await overflow()) <= 0);
  assert.deepEqual(await small(), [], 'the Undo message is 48 px or more');
});

// J26 --------------------------------------------------------------------------------------------------------
journey('J26 Whole week story: plan, change your mind, come back later (epics 1 and 2 together)', async (env) => {
  let page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Monday 4 Jan', CAMEMBERT);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  await planMeal(page, 'Tuesday 5 Jan', RISOTTO);
  await planMeal(page, 'Sunday 10 Jan', RUDOLF);
  await moveMeal(page, CAMEMBERT, 'Monday 4 Jan', 'Wed', 6, 'Wednesday 6 Jan');
  await removeMeal(page, RISOTTO, 'Tuesday 5 Jan');
  await moveMeal(page, RUDOLF, 'Sunday 10 Jan', 'Sat', 9, 'Saturday 9 Jan');
  const plan = (await stored(page)).map((m) => `${m.date}`).sort();
  assert.deepEqual(plan, ['2027-01-05', '2027-01-06', '2027-01-09']);
  page.close();
  await env.quit();

  page = await env.launch();
  await openPlanner(page, env);
  assert.match(await page.bodyText(), /3 meals planned this week\./);
  assert.match(await page.text(mealsIn('Wednesday 6 Jan')), /^Camembertkroketjes/);
  assert.match(await page.text(mealsIn('Tuesday 5 Jan')), /^Pompoenrisotto/);
  assert.equal(await page.count(mealsIn('Tuesday 5 Jan')), 1);
  assert.match(await page.text(mealsIn('Saturday 9 Jan')), /^Rudolfjes/);
  assert.deepEqual(page.errors, []);
});

// J27 --------------------------------------------------------------------------------------------------------
journey('J27 Undo waits while it is pointed at or focused, and a meal removed in another tab is handled calmly (E02-REQ-07, E02-REQ-11)', async (env) => {
  const page = await env.launch();
  await openPlanner(page, env);
  await planMeal(page, 'Tuesday 5 Jan', RUDOLF);
  await planMeal(page, 'Wednesday 6 Jan', CAMEMBERT);

  // Undo does not run out while it has focus.
  await removeMeal(page, RUDOLF, 'Tuesday 5 Jan');
  assert.equal(await page.focused(), 'Undo');
  await new Promise((r) => setTimeout(r, 9000)); // longer than the 8 seconds it normally lasts
  assert.equal(await page.count({ role: 'button', name: 'Undo' }), 1, 'Undo is still there while it has focus');
  await page.press('Enter');
  await page.waitForCount(mealsIn('Tuesday 5 Jan'), 1);

  // Another tab removes the Wednesday meal; this tab does not know yet.
  await page.eval(`(() => { const k = 'xtra-meal-planner.v1'; const list = JSON.parse(localStorage.getItem(k)).filter((m) => m.date !== '2027-01-06'); localStorage.setItem(k, JSON.stringify(list)); return true; })()`);
  await openChange(page, CAMEMBERT, 'Wednesday 6 Jan');
  await page.click({ role: 'button', name: 'Remove from plan' });
  await page.waitForCount({ role: 'dialog' }, 0, 'the sheet to close');
  assert.equal(await live(page), 'That meal is no longer in your plan.');
  assert.equal(await page.count(mealsIn('Wednesday 6 Jan')), 0, 'the week now shows what is really saved');
  assert.equal(await page.count(mealsIn('Tuesday 5 Jan')), 1);
  assert.deepEqual(page.errors, []);
});
