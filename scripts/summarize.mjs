#!/usr/bin/env node
// Turn the JSON report into a short markdown summary: totals per project,
// results per feature (top-level describe block), failed tests with their
// first error line, and the known app issues (tests marked test.fail).
//   node scripts/summarize.mjs results/<run>/report.json > results/<run>/summary.md
import fs from 'node:fs';
import path from 'node:path';

const reportPath = process.argv[2];
if (!reportPath) {
  console.error('Usage: node scripts/summarize.mjs report.json');
  process.exit(1);
}
const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));

const stripAnsi = (s) => String(s || '').replace(/\u001b\[[0-9;]*m/g, '');
const firstLine = (s) => stripAnsi(s).split('\n').map((l) => l.trim()).find(Boolean) || '';
const clip = (s, n = 160) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

const tests = [];
const walk = (suite, file, titles) => {
  const f = suite.file || file;
  const here = suite.title && suite.title !== f ? [...titles, suite.title] : titles;
  for (const spec of suite.specs || []) {
    for (const t of spec.tests || []) {
      const last = t.results?.[t.results.length - 1] || {};
      const knownIssue = (t.annotations || []).find((a) => a.type === 'fail');
      let status = { expected: 'passed', unexpected: 'failed', flaky: 'flaky', skipped: 'skipped' }[t.status] || t.status;
      if (status === 'passed' && knownIssue) status = 'known issue';
      tests.push({
        project: t.projectName,
        file: path.basename(f),
        area: here[0] || path.basename(f),
        title: [...here.slice(1), spec.title].join(' › '),
        status,
        note: knownIssue?.description || '',
        error: clip(firstLine(last.error?.message)),
      });
    }
  }
  for (const child of suite.suites || []) walk(child, f, here);
};
for (const s of report.suites || []) walk(s, s.file, []);

const STATUSES = ['passed', 'failed', 'flaky', 'skipped', 'known issue'];
const count = (list) => Object.fromEntries(STATUSES.map((k) => [k, list.filter((t) => t.status === k).length]));
const groupBy = (list, key) => list.reduce((m, t) => m.set(key(t), [...(m.get(key(t)) || []), t]), new Map());
const row = (cells) => `| ${cells.join(' | ')} |`;

const out = [];
const run = path.basename(path.dirname(path.resolve(reportPath)));
const mins = ((report.stats?.duration || 0) / 60000).toFixed(1);
out.push(`# Results: ${run}`, '', `Playwright ${report.config?.version || ''} · ${tests.length} tests · ${mins} min`, '');

out.push(row(['Project', ...STATUSES.map((s) => s[0].toUpperCase() + s.slice(1))]), row(['---', ...STATUSES.map(() => '---')]));
for (const [project, list] of groupBy(tests, (t) => t.project)) {
  const c = count(list);
  out.push(row([project, ...STATUSES.map((s) => c[s])]));
}
out.push('');

out.push('## By feature', '', row(['Feature', 'File', ...STATUSES.map((s) => s[0].toUpperCase() + s.slice(1))]), row(['---', '---', ...STATUSES.map(() => '---')]));
for (const [area, list] of groupBy(tests, (t) => t.area)) {
  const c = count(list);
  out.push(row([area, `\`${list[0].file}\``, ...STATUSES.map((s) => c[s])]));
}
out.push('');

const failed = tests.filter((t) => t.status === 'failed' || t.status === 'flaky');
out.push('## Failed', '');
if (!failed.length) out.push('None.', '');
for (const t of failed) out.push(`- [${t.project}] ${t.area} › ${t.title}: ${t.error}`);
if (failed.length) out.push('');

const known = tests.filter((t) => t.status === 'known issue');
if (known.length) {
  out.push('## Known app issues (expected to fail)', '');
  for (const t of known) out.push(`- [${t.project}] ${t.title}: ${t.note}`);
  out.push('');
}
process.stdout.write(`${out.join('\n')}\n`);
