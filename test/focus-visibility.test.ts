import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// Keyboard-focus visibility check (issue #5): every interactive element on
// the Marketplace and Workspace pages must be Tab-reachable in DOM order
// (no positive tabIndex) and carry an explicit, clearly visible focus
// style — a 2px focus/focus-visible ring, not a weak ring-1 or a bare
// border-colour change. MarkdownView is included because its links and
// copy button render inside the Workspace conversation. A global
// :focus-visible baseline in index.css backs this up for any element
// added later without focus utilities.

const PAGES = [
  'src/pages/MarketplacePage.tsx',
  'src/pages/WorkspacePage.tsx',
  'src/components/MarkdownView.tsx',
];
const INTERACTIVE = /<(button|input|textarea|select|a)(?=[\s>])/g;

function readRepoFile(rel: string): string {
  return readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
}

/** Return the full opening-tag text starting at `start`, honouring
 *  quotes, template literals and {...} expressions (arrow functions
 *  contain `>` characters that must not end the tag early). */
function openingTag(source: string, start: number): string {
  let depth = 0;
  let quote: string | null = null;
  for (let i = start; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
    } else if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
    } else if (ch === '>' && depth === 0) {
      return source.slice(start, i + 1);
    }
  }
  return source.slice(start);
}

function interactiveTags(source: string): string[] {
  const tags: string[] = [];
  for (const match of source.matchAll(INTERACTIVE)) {
    tags.push(openingTag(source, match.index));
  }
  return tags;
}

test('global :focus-visible baseline ring exists in index.css', () => {
  const css = readRepoFile('src/index.css');
  assert.match(css, /:focus-visible\s*\{[^}]*outline:\s*2px solid/);
});

for (const page of PAGES) {
  test(`every interactive element in ${page} has a visible 2px focus ring`, () => {
    const tags = interactiveTags(readRepoFile(page));
    assert.ok(tags.length > 0, `no interactive elements found in ${page}`);
    for (const tag of tags) {
      // display:none file inputs are not Tab-reachable; their visible
      // trigger button is checked instead.
      if (/type="hidden"/.test(tag) || /className="hidden"/.test(tag)) continue;
      assert.match(
        tag,
        /(?:focus-visible|focus):ring-2\b/,
        `missing/weak focus ring on: ${tag.replace(/\s+/g, ' ').slice(0, 160)}`,
      );
      assert.doesNotMatch(tag, /ring-1\b/, `weak ring-1 focus style on: ${tag.slice(0, 160)}`);
    }
  });

  test(`no positive tabIndex disturbs Tab order in ${page}`, () => {
    const source = readRepoFile(page);
    for (const match of source.matchAll(/tabIndex=\{?\s*(-?\d+)/g)) {
      assert.ok(Number(match[1]) <= 0, `positive tabIndex=${match[1]} in ${page}`);
    }
  });
}
