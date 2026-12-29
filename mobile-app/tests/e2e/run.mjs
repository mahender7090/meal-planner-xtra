// Live check in a real Chrome (headless), driven over the DevTools protocol. No installs needed.
// Needs Google Chrome and python3. Run: node tests/e2e/run.mjs   (override the browser with CHROME_PATH)
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(here, '../..');
const PORT = 8765;
const DEBUG = 9333;
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL_ = `http://localhost:${PORT}/?today=2027-01-06`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  -> ${detail}`}`);
}

const server = spawn('python3', [path.join(appDir, 'serve.py'), String(PORT)], { stdio: 'ignore' });
const profile = mkdtempSync(path.join(tmpdir(), 'mealplanner-e2e-'));
let chrome = null;

async function launch() {
  chrome = spawn(CHROME, ['--headless=new', '--no-first-run', '--disable-gpu', `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profile}`, '--window-size=420,1000', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(`http://127.0.0.1:${DEBUG}/json/version`); if (r.ok) return; } catch {}
    await sleep(200);
  }
  throw new Error('Chrome did not start');
}

async function quit() {
  const v = await (await fetch(`http://127.0.0.1:${DEBUG}/json/version`)).json();
  const ws = new WebSocket(v.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
  await new Promise((r) => chrome.once('exit', r));
  chrome = null;
}

async function openPage() {
  const targets = await (await fetch(`http://127.0.0.1:${DEBUG}/json`)).json();
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  const page = { requests: [], errors: [] };
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); return; }
    if (msg.method === 'Network.requestWillBeSent') page.requests.push(msg.params.request.url);
    if (msg.method === 'Runtime.exceptionThrown') page.errors.push(msg.params.exceptionDetails.text);
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') page.errors.push('console.error');
  };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
  page.goto = async (url) => { await send('Page.navigate', { url }); await sleep(300); };
  page.eval = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'eval failed');
    return r.result.result.value;
  };
  page.waitFor = async (expression, ms = 4000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) { try { if (await page.eval(expression)) return true; } catch {} await sleep(50); }
    return false;
  };
  page.click = (selector) => page.eval(`document.querySelector(${JSON.stringify(selector)}).click(); true`);
  page.close = () => ws.close();
  return page;
}

const cardMeals = (date) => `[...document.querySelectorAll('[data-date="${date}"] .meal')].map(e => e.textContent.replace(/\\s+/g,' ').trim())`;
const weekReady = 'document.querySelectorAll("section.day").length === 7';

async function addMeal(page, date, recipeName) {
  await page.click(`[data-add="${date}"]`);
  await page.waitFor('!!document.querySelector(".sheet")');
  await page.eval(`[...document.querySelectorAll('[data-recipe]')].find(b => b.textContent.startsWith(${JSON.stringify(recipeName)})).click(); true`);
  await page.click('#confirm');
}

try {
  await sleep(500);
  await launch();
  let page = await openPage();
  await page.goto(URL_);

  check('E01-REQ-01 opens on the week of the device date (4 Jan - 10 Jan 2027, Week 1)', await page.waitFor(weekReady) && (await page.eval('document.querySelector(".weekbar .label").textContent')).includes('4 Jan – 10 Jan 2027') );
  check('E01-REQ-01 today (Wednesday 6 Jan) is tagged', (await page.eval('document.querySelector(".day.today").dataset.date')) === '2027-01-06');
  check('E01-REQ-02 empty week: seven "No meal yet" and "Nothing planned yet."', (await page.eval('document.querySelectorAll(".empty").length')) === 7 && (await page.eval('document.querySelector(".summary").textContent')).includes('Nothing planned yet.'));
  check('E01-REQ-04 add sheet lists 11 recipes, day preselected', await (async () => { await page.click('[data-add="2027-01-05"]'); return (await page.eval('document.querySelectorAll("[data-recipe]").length')) === 11 && (await page.eval('document.querySelector(".chip[aria-pressed=true]").textContent')).includes('Tue'); })());
  check('E01-REQ-04 confirm is disabled until a recipe is chosen', (await page.eval('document.querySelector("#confirm").disabled')) === true);
  check('focus moves into the sheet on open and the week behind it is inert', (await page.eval('document.activeElement.id')) === 'closesheet' && (await page.eval('document.getElementById("week").hasAttribute("inert")')));
  await page.eval('const b = document.querySelector("[data-recipe]"); b.focus(); b.click(); true');
  check('focus stays on the chosen recipe after selecting it', (await page.eval('document.activeElement.hasAttribute("data-recipe") && document.activeElement.getAttribute("aria-checked")')) === 'true');
  await page.eval('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"})); true');
  check('Escape returns focus to the "+ Add meal" button that opened the sheet', (await page.eval('document.activeElement.getAttribute("data-add")')) === '2027-01-05' && (await page.eval('!document.getElementById("week").hasAttribute("inert")')));

  await addMeal(page, '2027-01-05', 'Pompoenrisotto');
  check('E01-REQ-05 meal appears on Tuesday 5 Jan after saving', await page.waitFor(`${cardMeals('2027-01-05')}.length === 1`) && (await page.eval(`${cardMeals('2027-01-05')}[0]`)).startsWith('Pompoenrisotto met pecorino'));
  check('after saving, focus returns to the day\'s add button', (await page.eval('document.activeElement.getAttribute("data-add")')) === '2027-01-05');
  check('E01-REQ-05 toast says "Added to Tuesday 5 Jan."', (await page.eval('document.querySelector("#live").textContent')) === 'Added to Tuesday 5 Jan.');

  await addMeal(page, '2027-01-05', 'Pompoenrisotto');
  await page.waitFor(`${cardMeals('2027-01-05')}.length === 2`);
  await addMeal(page, '2027-01-05', 'Camembert');
  await page.waitFor(`${cardMeals('2027-01-05')}.length === 3`);
  check('E01-REQ-06/07 Tuesday holds three meals, the same recipe twice', (await page.eval(`${cardMeals('2027-01-05')}.filter(t => t.startsWith('Pompoenrisotto')).length`)) === 2);
  check('E01-REQ-05 first and last day: Monday and Sunday accept meals', await (async () => { await addMeal(page, '2027-01-04', 'Rudolfjes'); await addMeal(page, '2027-01-10', 'Marmercake'); return page.waitFor(`${cardMeals('2027-01-04')}.length === 1 && ${cardMeals('2027-01-10')}.length === 1`); })());
  check('summary counts meals (5 meals planned this week.)', await page.waitFor('document.querySelector(".summary").textContent.includes("5 meals planned this week.")'));

  await page.click('#prev');
  check('E01-REQ-03 previous week is 28 Dec - 3 Jan 2027, Week 53, 2026, with no meals', await page.waitFor('document.querySelector(".weekbar .label span").textContent === "Week 53, 2026"') && (await page.eval('document.querySelector(".weekbar .label strong").textContent')).includes('28 Dec – 3 Jan 2027') && (await page.eval('document.querySelectorAll(".meal").length')) === 0);
  check('"Back to this week" shows off the current week and returns to it', await (async () => { const shown = await page.eval('!!document.querySelector("#gotoday")'); await page.click('#gotoday'); return shown && (await page.waitFor('document.querySelector(".weekbar .label span").textContent === "Week 1, 2027"')); })());
  await page.click('#next'); await page.waitFor('document.querySelector(".weekbar .label span").textContent === "Week 2, 2027"');
  check('E01-REQ-03 next week (11 Jan) is empty', (await page.eval('document.querySelectorAll(".meal").length')) === 0);
  await page.click('#prev');

  await page.click('[data-date="2027-01-05"] .meal');
  check('E01-REQ-11 meal opens recipe details with ingredients and steps', await page.waitFor('document.querySelector(".detail")') && (await page.eval('document.querySelector(".detail").textContent')).includes('300 g arborio- of carnarolirijst') && (await page.eval('document.querySelector(".detail").textContent')).includes('Fruit sjalot en rijst'));
  check('E01-REQ-11 details show category, yield and "Planned for Tuesday 5 Jan"', await (async () => { const t = await page.eval('document.querySelector(".detail").textContent'); return t.includes('Hoofdgerecht') && t.includes('4 personen') && t.includes('Planned for Tuesday 5 Jan'); })());
  check('E01-REQ-12 source is plain text and was never requested', (await page.eval('document.querySelector(".src").textContent')).includes('libelle-lekker.be') && (await page.eval('document.querySelectorAll(".detail a").length')) === 0 && !page.requests.some((u) => u.includes('libelle-lekker')));
  check('E01-REQ-13 storage holds no recipe text', !(await page.eval('localStorage.getItem("xtra-meal-planner.v1")')).includes('arborio'));
  await page.eval('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"})); true');
  check('Escape closes the detail sheet', await page.waitFor('!document.querySelector(".sheet")'));

  // Save failure: the browser refuses the write.
  await page.eval('window.__realSet = Storage.prototype.setItem; Storage.prototype.setItem = function(){ throw new Error("QuotaExceededError"); }; true');
  await addMeal(page, '2027-01-07', 'Hindestoofpot');
  check('E01-REQ-09 failed save shows the message and keeps the sheet open', await page.waitFor('document.querySelector(".err")?.textContent.includes("We couldn\'t save this meal. Your plan has not changed. Try again.")'));
  check('E01-REQ-09 failed save adds no meal to Thursday and keeps the choice', (await page.eval(`${cardMeals('2027-01-07')}.length`)) === 0 && (await page.eval('document.querySelector("#confirm").textContent')) === 'Add to Thursday 7 Jan');
  await page.eval('Storage.prototype.setItem = window.__realSet; true');
  await page.click('#confirm');
  check('E01-REQ-09 pressing the button again saves once storage works', await page.waitFor(`${cardMeals('2027-01-07')}.length === 1`));
  await page.close();

  // Full quit and reopen at the same address, in a normal (non-incognito) profile.
  await quit();
  await launch();
  page = await openPage();
  await page.goto(URL_);
  await page.waitFor(weekReady);
  const tue = await page.eval(cardMeals('2027-01-05'));
  check('E01-REQ-10 after a full quit and reopen, Tuesday still holds its three meals', tue.length === 3 && tue[0].startsWith('Pompoenrisotto'), JSON.stringify(tue));
  check('E01-REQ-10 Monday, Thursday and Sunday meals are on their saved days', (await page.eval(`${cardMeals('2027-01-04')}.length + ${cardMeals('2027-01-07')}.length + ${cardMeals('2027-01-10')}.length`)) === 3);
  check('no runtime or console errors', page.errors.length === 0, page.errors.join('; '));
  await page.close();
} catch (e) {
  check('run completed without an unexpected error', false, e.stack);
} finally {
  if (chrome) { try { await quit(); } catch { chrome.kill(); } }
  server.kill();
  rmSync(profile, { recursive: true, force: true });
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
writeFileSync(path.join(here, '..', 'results', 'e2e-output.txt'), results.map((r) => `${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : `  -> ${r.detail}`}`).join('\n') + `\n\n${results.length - failed} passed, ${failed} failed\n`);
process.exit(failed ? 1 : 0);
