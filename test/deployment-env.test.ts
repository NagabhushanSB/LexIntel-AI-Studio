import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// Issue #6: DEPLOYMENT.md must document every variable in .env.example —
// name, required or optional, purpose, and a safe placeholder example.
// This test fails if a variable is added to .env.example without a
// matching table row, so the docs cannot silently drift.

function readRepoFile(rel: string): string {
  return readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
}

test('every .env.example variable is documented in the DEPLOYMENT.md table', () => {
  const envExample = readRepoFile('.env.example');
  const deployment = readRepoFile('DEPLOYMENT.md');

  const variables = [...envExample.matchAll(/^([A-Z][A-Z0-9_]*)=/gm)].map((m) => m[1]);
  assert.ok(variables.length > 0, 'no variables parsed from .env.example');

  const rows = deployment.split('\n').filter((line) => line.startsWith('| `'));
  for (const name of variables) {
    const row = rows.find((line) => line.startsWith(`| \`${name}\` |`));
    assert.ok(row, `${name} has no table row in DEPLOYMENT.md`);
    assert.match(row, /\b(Required|Optional)\b/, `${name} row does not say required/optional`);
    assert.ok(
      row.includes(`${name}=`),
      `${name} row has no placeholder example like ${name}=...`,
    );
    // Placeholder examples only: no long opaque token that looks like a real key.
    assert.doesNotMatch(row, /[A-Za-z0-9_-]{32,}/, `${name} row may contain a real secret`);
  }
});
