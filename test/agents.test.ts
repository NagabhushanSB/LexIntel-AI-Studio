import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AGENTS, AGENT_MAP, isValidAgentId } from '../src/shared/agents.ts';

const CATEGORIES = new Set([
  'Analysis & Research',
  'Strategy & Operations',
  'Communication & Growth',
  'Technical & Automation',
]);

describe('agent catalogue integrity', () => {
  it('has unique, non-empty ids', () => {
    const ids = AGENTS.map((a) => a.id);
    assert.ok(ids.every((id) => id.trim().length > 0));
    assert.equal(new Set(ids).size, ids.length, 'duplicate agent id');
  });

  it('every agent has non-empty display and safety fields', () => {
    for (const a of AGENTS) {
      for (const field of ['name', 'shortTitle', 'summary', 'description', 'safetyBoundary', 'outputFormatHint', 'systemPrompt'] as const) {
        assert.ok(a[field].trim().length > 0, `${a.id}: ${field} empty`);
      }
      assert.ok(CATEGORIES.has(a.category), `${a.id}: unknown category ${a.category}`);
      assert.equal(typeof a.supportsDocumentContext, 'boolean');
    }
  });

  it('every agent has non-empty capabilities, instructions and suggested prompts', () => {
    for (const a of AGENTS) {
      for (const field of ['capabilities', 'instructions', 'suggestedPrompts'] as const) {
        assert.ok(a[field].length > 0, `${a.id}: ${field} empty`);
        assert.ok(a[field].every((s) => s.trim().length > 0), `${a.id}: blank entry in ${field}`);
      }
    }
  });

  it('AGENT_MAP covers exactly the catalogue and isValidAgentId agrees', () => {
    assert.deepEqual(Object.keys(AGENT_MAP).sort(), AGENTS.map((a) => a.id).sort());
    for (const a of AGENTS) {
      assert.equal(AGENT_MAP[a.id], a);
      assert.ok(isValidAgentId(a.id));
    }
    assert.equal(isValidAgentId('not-an-agent'), false);
    assert.equal(isValidAgentId(''), false);
    assert.equal(isValidAgentId(undefined), false);
  });
});
