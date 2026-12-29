// Runs the end-to-end journeys and writes a readable result to tests/results/ (kept apart from the tests).
//   node tests/run-journeys.mjs
import { run } from 'node:test';
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(here, 'e2e', 'journeys');
const out = path.join(here, 'results');
mkdirSync(out, { recursive: true });

const files = readdirSync(dir).filter((f) => f.endsWith('.test.mjs')).map((f) => path.join(dir, f));
const rows = [];
const started = Date.now();
const stream = run({ files, concurrency: false, timeout: 600000 });
stream.on('test:pass', (e) => rows.push({ name: e.name, ok: true, todo: e.todo ?? null, ms: Math.round(e.details.duration_ms) }));
stream.on('test:fail', (e) => rows.push({ name: e.name, ok: false, todo: e.todo ?? null, ms: Math.round(e.details.duration_ms), error: String(e.details.error?.cause?.message ?? e.details.error?.message ?? e.details.error).split('\n')[0] }));
stream.resume();
await new Promise((r) => stream.on('end', r));

const tests = rows.filter((r) => /^J\d+/.test(r.name));
const failed = tests.filter((t) => !t.ok && !t.todo);
const xfail = tests.filter((t) => !t.ok && t.todo);
const xpass = tests.filter((t) => t.ok && t.todo);
const lines = [
  '# End-to-end journey results: Plan my week',
  '',
  `Run: ${new Date().toISOString()} · Node ${process.version} · Chrome headless · ${Math.round((Date.now() - started) / 1000)} s`,
  'Command: `node tests/run-journeys.mjs` (journeys in `tests/e2e/journeys/`, one fresh server, catalogue copy and Chrome profile each, no retries)',
  '',
  `**Result: ${tests.filter((t) => t.ok && !t.todo).length} passed, ${failed.length} failed, ${xfail.length} expected failure (known app bug), ${tests.length} journeys.**`,
  '',
  '| Result | Journey | Time |', '| --- | --- | --- |',
  ...tests.map((t) => `| ${t.ok ? (t.todo ? 'XPASS (bug fixed: remove todo)' : 'PASS') : (t.todo ? 'XFAIL (known bug)' : 'FAIL')} | ${t.name.replace(/\|/g, '\\|')}${t.ok ? '' : `<br>${t.error}`} | ${(t.ms / 1000).toFixed(1)} s |`),
  '',
];
writeFileSync(path.join(out, 'e2e-journeys-results.md'), lines.join('\n'));
console.log(lines.slice(0, 7).join('\n'));
for (const f of failed) console.log(`FAIL ${f.name}\n  ${f.error}`);
process.exit(failed.length ? 1 : 0);
