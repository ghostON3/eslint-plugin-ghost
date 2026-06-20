#!/usr/bin/env node
// End-to-end proof: load the built plugin into the real ESLint engine,
// lint a fixture file full of architecture violations, and assert that the
// plugin actually catches them. Exits non-zero if the plugin fails to fire.
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { ESLint } from 'eslint';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const fixtures = [
  path.join(root, 'fixtures', 'domain', 'scoring.ts'),
  path.join(root, 'fixtures', 'Widget.tsx'),
];

const eslint = new ESLint({
  cwd: root,
  overrideConfigFile: path.join(root, 'fixtures', 'eslint.config.js'),
});

const results = await eslint.lintFiles(fixtures);
const messages = results.flatMap((r) => r.messages);
const ghostMessages = messages.filter((m) => m.ruleId?.startsWith('ghost/'));

console.log(`\nLinted: ${fixtures.map((f) => path.relative(root, f)).join(', ')}`);
console.log(`Ghost rule diagnostics caught: ${ghostMessages.length}\n`);
for (const m of ghostMessages) {
  console.log(`  line ${m.line}: [${m.ruleId}] ${m.message}`);
}

const expected = [
  'ghost/no-process-env-in-method',
  'ghost/no-date-in-domain',
  'ghost/no-platform-branch',
  'ghost/no-catch-rewrap',
];
const caught = new Set(ghostMessages.map((m) => m.ruleId));
const missing = expected.filter((r) => !caught.has(r));

if (missing.length > 0) {
  console.error(`\nFAIL — these rules did not fire: ${missing.join(', ')}`);
  process.exit(1);
}

console.log(`\nPASS — all ${expected.length} expected rules fired against the real file.`);
