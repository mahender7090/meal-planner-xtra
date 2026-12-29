// Live check for story 2 (recipe details), against a temporary copy of the catalogue that the test may edit.
// The app's own catalogue is never touched. Run: node tests/e2e/story2.mjs
import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(here, '../..');
const REAL = path.resolve(appDir, '../initiative-store/exercise/data/recipes');
const PORT = 8766;
const DEBUG = 9334;
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL_ = `http://localhost:${PORT}/?today=2027-01-06`;
const KEY = 'xtra-meal-planner.v1';
const RISOTTO = 'urn:xtra:mealplanner:fixture:libelle-lekker-1991';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  -> ${detail}`}`); };

const catalogue = mkdtempSync(path.join(tmpdir(), 'mealplanner-cat-'));
cpSync(REAL, catalogue, { recursive: true });
const profile = mkdtempSync(path.join(tmpdir(), 'mealplanner-s2-'));
const server = spawn('python3', [path.join(appDir, 'serve.py'), String(PORT)], { stdio: 'ignore', env: { ...process.env, MEALPLANNER_CATALOGUE: catalogue } });
let chrome;

async function connect() {
  for (let i = 0; i < 50; i++) { try { if ((await fetch(`http://127.0.0.1:${DEBUG}/json/version`)).ok) break; } catch {} await sleep(200); }
  const target = (await (await fetch(`http://127.0.0.1:${DEBUG}/json`)).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pending = new Map(); const page = { requests: [], errors: [] };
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
  page.eval = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'eval failed'); return r.result.result.value; };
  page.waitFor = async (expression, ms = 4000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await page.eval(expression)) return true; } catch {} await sleep(50); } return false; };
  page.click = (selector) => page.eval(`document.querySelector(${JSON.stringify(selector)}).click(); true`);
  page.ws = ws;
  return page;
}

try {
  await sleep(500);
  chrome = spawn(CHROME, ['--headless=new', '--no-first-run', '--disable-gpu', `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profile}`, '--window-size=420,1000', 'about:blank'], { stdio: 'ignore' });
  const page = await connect();
  await page.goto(URL_);
  await page.waitFor('document.querySelectorAll("section.day").length === 7');

  // Plan every recipe on a different day or the same day, then open each one.
  const names = await page.eval('(async()=>{await new Promise(r=>setTimeout(r,0));document.querySelector("[data-add=\\"2027-01-05\\"]").click();return [...document.querySelectorAll("[data-recipe]")].map(b=>b.dataset.recipe)})()');
  check('the add sheet offers 11 recipes', names.length === 11);
  await page.click('#closesheet');
  for (const rid of names) {
    await page.eval(`document.querySelector('[data-add="2027-01-05"]').click(); document.querySelector('[data-recipe="${rid}"]').click(); document.querySelector('#confirm').click(); true`);
    await page.waitFor(`!document.querySelector('.sheet')`);
  }
  check('11 meals planned on Tuesday', await page.waitFor('document.querySelectorAll("[data-date=\\"2027-01-05\\"] .meal").length === 11'));

  // E01-REQ-11: each planned meal opens its own recipe with every ingredient and step from the file.
  let allMatch = true; let detail = '';
  for (let i = 0; i < names.length; i++) {
    await page.eval(`document.querySelectorAll('[data-date="2027-01-05"] .meal')[${i}].click(); true`);
    await page.waitFor('document.querySelector(".detail")');
    const shown = await page.eval('document.querySelector(".sheet").textContent');
    const files = JSON.parse(await (await fetch(`http://localhost:${PORT}/catalogue/index.json`)).text());
    const li = await page.eval('[...document.querySelectorAll(".detail li")].map(e=>e.textContent)');
    const h2 = await page.eval('document.querySelector(".sheet h2").textContent');
    const src = await (async () => { for (const f of files) { const j = JSON.parse(readFileSync(path.join(catalogue, f), 'utf8')); if (j.name === h2) return j; } return null; })();
    if (!src) { allMatch = false; detail = `no file for ${h2}`; break; }
    const expected = [...src.recipeIngredient, ...src.recipeInstructions.map((s) => s.text)];
    if (JSON.stringify(li) !== JSON.stringify(expected) || !shown.includes(src.recipeCategory) || !shown.includes(src.recipeYield) || !shown.includes('Planned for Tuesday 5 Jan')) { allMatch = false; detail = h2; break; }
    await page.click('#closedetail');
  }
  check('E01-REQ-11 all 11 planned recipes open with name, category, yield, every ingredient and every step exactly as in their files', allMatch, detail);

  // E01-REQ-12 on the risotto.
  await page.eval(`[...document.querySelectorAll('[data-date="2027-01-05"] .meal')].find(e=>e.textContent.startsWith('Pompoenrisotto')).click(); true`);
  await page.waitFor('document.querySelector(".detail")');
  check('E01-REQ-12 source shows as text, is not a link, and no request went to it', (await page.eval('document.querySelector(".src").textContent')).startsWith('https://www.libelle-lekker.be/') && (await page.eval('document.querySelectorAll(".sheet a, .sheet [href]").length')) === 0 && !page.requests.some((u) => u.includes('libelle-lekker')));
  check('Dutch recipe text is marked lang="nl"', (await page.eval('document.querySelectorAll(".sheet [lang=nl]").length')) === 19);
  const stored = await page.eval(`localStorage.getItem(${JSON.stringify(KEY)})`);
  const parsed = JSON.parse(stored);
  check('E01-REQ-13 storage holds only id, date and recipe id for each of the 11 meals', parsed.length === 11 && parsed.every((m) => JSON.stringify(Object.keys(m).sort()) === '["date","id","recipeId"]') && !/arborio|Fruit sjalot|libelle-lekker\.be|Hoofdgerecht|personen/.test(stored));
  await page.click('#closedetail');

  // E01-REQ-11 read at display time: edit the file, reload, reopen; the stored plan stays as it was.
  const file = path.join(catalogue, 'pompoenrisotto-met-pecorino.recipe.jsonld');
  const json = JSON.parse(readFileSync(file, 'utf8'));
  json.recipeIngredient[0] = '300 g GEWIJZIGDE rijst';
  json.recipeYield = '6 personen';
  writeFileSync(file, JSON.stringify(json));
  await page.goto(URL_);
  await page.waitFor('document.querySelectorAll("section.day").length === 7');
  await page.eval(`[...document.querySelectorAll('[data-date="2027-01-05"] .meal')].find(e=>e.textContent.includes('Pompoenrisotto')).click(); true`);
  await page.waitFor('document.querySelector(".detail")');
  const t = await page.eval('document.querySelector(".detail").textContent');
  check('E01-REQ-11 after editing the recipe file and reloading, the opened meal shows the edited ingredient and yield', t.includes('300 g GEWIJZIGDE rijst') && t.includes('6 personen') && !t.includes('arborio'));
  check('E01-REQ-13 the stored plan is byte-for-byte unchanged by the recipe edit', (await page.eval(`localStorage.getItem(${JSON.stringify(KEY)})`)) === stored);
  await page.click('#closedetail');

  // Failure path: a stored meal whose recipe is gone from the catalogue.
  rmSync(path.join(catalogue, 'rudolfjes.recipe.jsonld'));
  await page.goto(URL_);
  await page.waitFor('document.querySelectorAll("section.day").length === 7');
  const orphan = await page.eval(`(() => { const m = JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})); return m.length; })()`);
  await page.eval(`[...document.querySelectorAll('[data-date="2027-01-05"] .meal')].find(e=>e.textContent.includes('Unknown recipe')).click(); true`);
  await page.waitFor('document.querySelector(".sheet .err")');
  check('E01-REQ-11 failure: a meal whose recipe left the catalogue shows "We couldn\'t load this recipe." and the meal stays in the week', (await page.eval('document.querySelector(".sheet .err").textContent')) === "We couldn't load this recipe." && orphan === 11);
  await page.click('#closedetail2');
  check('the Back button returns to the week with the meal still planned', (await page.waitFor('!document.querySelector(".sheet")')) && (await page.eval('document.querySelectorAll("[data-date=\\"2027-01-05\\"] .meal").length')) === 11);
  check('no runtime or console errors', page.errors.length === 0, page.errors.join('; '));
} catch (e) {
  check('run completed without an unexpected error', false, e.stack);
} finally {
  chrome?.kill();
  server.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
  rmSync(catalogue, { recursive: true, force: true });
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
writeFileSync(path.join(here, '..', 'results', 'e2e-story2-output.txt'), results.map((r) => `${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : `  -> ${r.detail}`}`).join('\n') + `\n\n${results.length - failed} passed, ${failed} failed\n`);
process.exit(failed ? 1 : 0);
