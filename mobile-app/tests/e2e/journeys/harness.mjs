// Black-box harness: starts the app server and a real headless Chrome per test, drives the page through
// what a person sees (roles, labels, text, keys). Nothing here imports app code.
import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import net from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const APP_DIR = path.resolve(here, '../../..');
export const REAL_CATALOGUE = path.resolve(APP_DIR, '../initiative-store/exercise/data/recipes');
export const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const DEMO_DAY = '2027-01-06'; // Wednesday of 2027-W01; fixed so results never depend on the real date
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
    s.on('error', reject);
  });
}

/** One isolated environment: its own server, its own (optionally edited) catalogue copy and its own Chrome profile. */
export async function createEnv({ editableCatalogue = false, staticDir = null } = {}) {
  const cleanups = [];
  const env = { serverPort: await freePort(), debugPort: await freePort(), profile: mkdtempSync(path.join(tmpdir(), 'mp-profile-')) };
  cleanups.push(() => rmSync(env.profile, { recursive: true, force: true }));

  env.catalogue = REAL_CATALOGUE;
  if (editableCatalogue) {
    env.catalogue = mkdtempSync(path.join(tmpdir(), 'mp-catalogue-'));
    cpSync(REAL_CATALOGUE, env.catalogue, { recursive: true });
    cleanups.push(() => rmSync(env.catalogue, { recursive: true, force: true }));
  }

  // staticDir: serve a built folder (dist/) with a plain static server, the way a real host would.
  const server = staticDir
    ? spawn('python3', ['-m', 'http.server', String(env.serverPort), '--bind', '127.0.0.1', '--directory', staticDir], { stdio: 'ignore' })
    : spawn('python3', [path.join(APP_DIR, 'serve.py'), String(env.serverPort)], { stdio: 'ignore', env: { ...process.env, MEALPLANNER_CATALOGUE: env.catalogue } });
  cleanups.push(() => server.kill());
  /** Takes the server away, as losing the connection does. */
  env.stopServer = async () => { const gone = new Promise((r) => server.once('exit', r)); server.kill(); await gone; };
  await waitForHttp(`http://127.0.0.1:${env.serverPort}/`);

  env.url = (query = `today=${DEMO_DAY}`) => `http://localhost:${env.serverPort}/${query ? `?${query}` : ''}`;
  env.chrome = null;
  env.launch = async ({ incognito = false, width = 420, height = 1000, mobile = false } = {}) => {
    const args = ['--headless=new', '--no-first-run', '--disable-gpu', `--remote-debugging-port=${env.debugPort}`, `--user-data-dir=${env.profile}`, `--window-size=${width},${height}`];
    if (incognito) args.push('--incognito');
    env.chrome = spawn(CHROME, [...args, 'about:blank'], { stdio: 'ignore' });
    await waitForHttp(`http://127.0.0.1:${env.debugPort}/json/version`);
    const page = await connect(env.debugPort);
    if (mobile) await page.setViewport(width, height);
    return page;
  };
  /** Quits Chrome the way a person does (all windows closed), so storage is flushed to disk. */
  env.quit = async () => {
    if (!env.chrome) return;
    const v = await (await fetch(`http://127.0.0.1:${env.debugPort}/json/version`)).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));
    const exited = new Promise((r) => env.chrome.once('exit', r));
    ws.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
    await exited;
    env.chrome = null;
  };
  env.cleanup = async () => {
    if (env.chrome) { try { await env.quit(); } catch { env.chrome.kill(); } }
    for (const fn of cleanups.reverse()) fn();
    await sleep(100);
  };
  return env;
}

async function waitForHttp(url, ms = 10000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { try { if ((await fetch(url)).ok) return; } catch {} await sleep(100); }
  throw new Error(`Nothing answered at ${url}`);
}

const KEYS = {
  Tab: { key: 'Tab', code: 'Tab', vk: 9 },
  Enter: { key: 'Enter', code: 'Enter', vk: 13, text: '\r' },
  Escape: { key: 'Escape', code: 'Escape', vk: 27 },
  Space: { key: ' ', code: 'Space', vk: 32, text: ' ' },
};

async function connect(debugPort) {
  const target = (await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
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

  page.send = send;
  page.goto = async (url) => { await send('Page.navigate', { url }); await sleep(250); };
  page.setViewport = (width, height) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
  page.eval = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'eval failed');
    return r.result.result.value;
  };
  page.waitFor = async (expression, what, ms = 5000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) { try { if (await page.eval(expression)) return; } catch {} await sleep(40); }
    throw new Error(`Timed out waiting for ${what ?? expression}`);
  };

  // ---- locators: role + accessible name (aria-label, else visible text), optionally inside a labelled region ----
  const finder = `(function(){
    const norm = (s) => s.replace(/\\s+/g, ' ').trim();
    const nameOf = (e) => e.getAttribute('aria-label') || norm(e.innerText || e.textContent || '');
    const roleSel = { button: 'button,[role=button]', radio: '[role=radio]', dialog: '[role=dialog]', region: 'section[aria-label]', status: '[role=status]', alert: '[role=alert]', heading: 'h1,h2,h3', group: '[role=group]', radiogroup: '[role=radiogroup]', list: 'ul,ol', listitem: 'li' };
    const match = (n, m) => m == null ? true : (m.re ? new RegExp(m.re, m.flags).test(n) : n === m.text);
    return (q) => {
      let scope = document;
      if (q.within) { scope = [...document.querySelectorAll(roleSel.region)].find((e) => e.getAttribute('aria-label') === q.within); if (!scope) return []; }
      return [...scope.querySelectorAll(roleSel[q.role])].filter((e) => match(nameOf(e), q.name) && !e.closest('[inert]') && e.getClientRects().length > 0);
    };
  })()`;
  const enc = (q) => JSON.stringify({ ...q, name: q.name instanceof RegExp ? { re: q.name.source, flags: q.name.flags } : q.name == null ? null : { text: q.name } });
  const find = (q) => `(${finder})(${enc(q)})`;
  page.count = (q) => page.eval(`${find(q)}.length`);
  page.names = (q) => page.eval(`${find(q)}.map((e) => e.getAttribute('aria-label') || e.innerText.replace(/\\s+/g,' ').trim())`);
  page.text = (q) => page.eval(`${find(q)}.map((e) => e.innerText.replace(/\\s+/g,' ').trim()).join(' | ')`);
  page.waitForCount = (q, n, what) => page.waitFor(`${find(q)}.length === ${n}`, what ?? `${n} x ${JSON.stringify(q.role)} ${q.name}`);
  page.waitForVisible = (q) => page.waitFor(`${find(q)}.length > 0`, `${q.role} ${q.name} to show`);
  page.click = async (q, index = 0) => {
    await page.waitForVisible(q);
    // A real click: move focus first, as a person's click does, then press.
    await page.eval(`(() => { const e = ${find(q)}[${index}]; e.focus(); e.click(); return true; })()`);
  };
  page.isDisabled = (q) => page.eval(`${find(q)}[0].disabled === true`);
  page.focused = () => page.eval(`(() => { const e = document.activeElement; return e && e !== document.body ? (e.getAttribute('aria-label') || e.innerText.replace(/\\s+/g,' ').trim()) : '' })()`);
  page.press = async (name) => {
    const k = KEYS[name];
    await send('Input.dispatchKeyEvent', { type: k.text ? 'keyDown' : 'rawKeyDown', key: k.key, code: k.code, windowsVirtualKeyCode: k.vk, text: k.text });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k.key, code: k.code, windowsVirtualKeyCode: k.vk });
    await sleep(60);
  };
  page.bodyText = () => page.eval('document.body.innerText.replace(/\\s+/g," ")');
  page.stored = (key = 'xtra-meal-planner.v1') => page.eval(`localStorage.getItem(${JSON.stringify(key)})`);
  page.close = () => ws.close();
  return page;
}

// ---- app actions written the way a person does them ----
export const addButton = (dayLabel) => ({ role: 'button', name: `Add a meal on ${dayLabel}` });
export const mealsIn = (dayLabel) => ({ role: 'button', name: /›$/, within: dayLabel });
export const recipeRow = (title) => ({ role: 'radio', name: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) });

export async function openPlanner(page, env, query) {
  await page.goto(env.url(query));
  await page.waitForCount({ role: 'region' }, 7, 'seven day cards');
}

export async function planMeal(page, dayLabel, recipeTitle) {
  const before = await page.count(mealsIn(dayLabel));
  await page.click(addButton(dayLabel));
  await page.waitForVisible({ role: 'dialog', name: 'Add a meal' });
  await page.click(recipeRow(recipeTitle));
  await page.click({ role: 'button', name: new RegExp(`^Add to ${dayLabel}$`) });
  await page.waitForCount({ role: 'dialog' }, 0, 'the add sheet to close');
  await page.waitForCount(mealsIn(dayLabel), before + 1);
}
