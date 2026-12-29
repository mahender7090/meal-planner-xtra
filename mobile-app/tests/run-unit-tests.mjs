// Runs the unit tests and writes the results to tests/results/ (kept apart from the test code).
//   node tests/run-unit-tests.mjs
import { run } from 'node:test';
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const unitDir = path.join(here, 'unit');
const outDir = path.join(here, 'results');
mkdirSync(outDir, { recursive: true });

const files = readdirSync(unitDir).filter((f) => f.endsWith('.test.js')).sort().map((f) => path.join(unitDir, f));
const rows = [];
const started = Date.now();

const stream = run({ files, concurrency: false });
stream.on('test:pass', (e) => { if (e.nesting === 0 || e.details?.type !== 'suite') rows.push({ file: path.basename(e.file ?? ''), name: e.name, ok: true, ms: e.details.duration_ms }); });
stream.on('test:fail', (e) => rows.push({ file: path.basename(e.file ?? ''), name: e.name, ok: false, ms: e.details.duration_ms, error: String(e.details.error?.message ?? e.details.error).split('\n')[0] }));
stream.resume();
await new Promise((resolve) => stream.on('end', resolve));

const tests = rows.filter((r) => r.name && !r.name.endsWith('.test.js'));
const failed = tests.filter((t) => !t.ok);
const when = new Date().toISOString();
const byFile = Object.groupBy(tests, (t) => t.file);

const lines = [
  '# Unit test results: Plan my week (story 1)',
  '',
  `Run: ${when} · Node ${process.version} · ${Date.now() - started} ms`,
  `Command: \`node tests/run-unit-tests.mjs\` (tests in \`tests/unit/\`, run by Node's built-in test runner)`,
  '',
  `**Result: ${tests.length - failed.length} passed, ${failed.length} failed, ${tests.length} total.**`,
  '',
];
for (const [file, list] of Object.entries(byFile)) {
  lines.push(`## ${file}`, '', '| Result | Test |', '| --- | --- |');
  for (const t of list) lines.push(`| ${t.ok ? 'PASS' : 'FAIL'} | ${t.name.replace(/\|/g, '\\|')}${t.ok ? '' : ` (${t.error})`} |`);
  lines.push('');
}
writeFileSync(path.join(outDir, 'unit-test-results.md'), lines.join('\n'));
console.log(lines.slice(0, 7).join('\n'));
process.exit(failed.length ? 1 : 0);
