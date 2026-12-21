'use strict';
// Run: node --test .github/scripts/bug-report-validation.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const v = require('./bug-report-validation.cjs');

const BOT = 'github-actions[bot]';

const COMPLETE_BODY = [
  '### caro Version', '1.5.0', '',
  '### Rust Version', 'rustc 1.89.0', '',
  '### Exact Command', 'caro "find large files in home"', '',
  '### Steps to Reproduce', '1. Install caro 1.5.0\n2. Run the command above\n3. See the wrong flag', '',
  '### Expected Behavior', 'A find command with -size', '',
  '### Actual Behavior', 'A du command', '',
  '### Debug Logs', 'x'.repeat(60)
].join('\n');
const INCOMPLETE_BODY = '### Bug Description\nIt broke.\n\n### Exact Command\ncaro\n\n### Steps to Reproduce\n1.\n2.\n3.';
const EPIC_BODY = '## Goal\nClose the credibility gap.\n\n- [ ] #800\n- [ ] #801';

const labeled = (login, at) => ({ event: 'labeled', label: { name: 'awaiting-response' }, actor: { login }, created_at: at });
const feedback = (at) => ({ id: 7, user: { login: BOT }, created_at: at, body: '## 🔍 Bug Report Validation\n…' });

// Fake GitHub client. Records every write. `events` is served if anything
// asks for them (the validator should not need to).
function fakeGithub({ events = [], comments = [] } = {}) {
  const calls = [];
  const rest = {
    issues: {
      listEvents: 'listEvents',
      listComments: 'listComments',
      // Real API: succeeds (200) even when the label is already present.
      addLabels: async (a) => { calls.push(['addLabels', a.labels]); return { data: [] }; },
      removeLabel: async (a) => { calls.push(['removeLabel', a.name]); },
      createComment: async (a) => { calls.push(['createComment', a.body.split('\n')[0]]); },
      updateComment: async () => { calls.push(['updateComment']); }
    }
  };
  const paginate = async (fn) => (fn === 'listEvents' ? events : comments);
  return { github: { rest, paginate }, calls };
}
const ctx = (labels, body) => ({
  repo: { owner: 'wildcard', repo: 'caro' },
  payload: { issue: { number: 792, labels: labels.map(name => ({ name })), body } }
});
const removals = (calls) => calls.filter(c => c[0] === 'removeLabel');

// ---- epic / tracking skip -------------------------------------------------

test('mixed epic+bug issue is classified as tracking, with no actions', () => {
  const plan = v.planActions({ labels: ['bug', 'enhancement', 'epic'], body: EPIC_BODY });
  assert.equal(plan.kind, 'tracking');
  assert.equal(plan.addWaiting, false);
  assert.equal(plan.comment, null);
});

test('epic/tracking label match is case-insensitive and accepts label objects', () => {
  assert.equal(v.isTrackingIssue([{ name: 'bug' }, { name: 'Epic' }]), true);
  assert.equal(v.isTrackingIssue([{ name: 'tracking' }]), true);
  assert.equal(v.isTrackingIssue([{ name: 'bug' }]), false);
});

test('run: epic+bug issue like #792 makes no GitHub writes', async () => {
  const { github, calls } = fakeGithub();
  await v.run({ github, context: ctx(['bug', 'epic', 'enhancement'], EPIC_BODY) });
  assert.deepEqual(calls, []);
});

test('run: epic+bug with a waiting label (legacy bot label, like #661) keeps it', async () => {
  const { github, calls } = fakeGithub({
    events: [labeled(BOT, '2026-01-10T10:00:00Z')], comments: [feedback('2026-01-10T10:00:01Z')]
  });
  await v.run({ github, context: ctx(['bug', 'epic', 'awaiting-response'], EPIC_BODY) });
  assert.deepEqual(calls, []);
});

// ---- bug reports ----------------------------------------------------------

test('incomplete bug gets waiting label and feedback comment', () => {
  const plan = v.planActions({ labels: ['bug'], body: INCOMPLETE_BODY });
  assert.equal(plan.kind, 'incomplete-bug');
  assert.equal(plan.addWaiting, true);
  assert.equal(plan.comment, 'feedback');
  assert.ok(plan.validation.issues.some(i => i.includes('Missing exact command')));
  assert.ok(plan.validation.issues.some(i => i.includes('Missing reproduction steps')));
});

test('incomplete bug that already waits does not add the label again', () => {
  const plan = v.planActions({ labels: ['bug', 'awaiting-response'], body: INCOMPLETE_BODY });
  assert.equal(plan.addWaiting, false);
});

test('complete bug gets thanks and no label change', () => {
  const plan = v.planActions({ labels: ['bug'], body: COMPLETE_BODY });
  assert.equal(plan.kind, 'complete-bug');
  assert.deepEqual(plan.validation.issues, []);
  assert.equal(plan.addWaiting, false);
  assert.equal(plan.comment, 'thanks');
  assert.equal('removeWaiting' in plan, false, 'there is no removal action at all');
});

test('non-bug, non-epic issue is skipped', () => {
  const plan = v.planActions({ labels: ['enhancement'], body: '' });
  assert.equal(plan.kind, 'skip');
  assert.equal(plan.comment, null);
});

test('run: incomplete bug adds label and posts feedback once', async () => {
  const first = fakeGithub();
  await v.run({ github: first.github, context: ctx(['bug'], INCOMPLETE_BODY) });
  assert.deepEqual(first.calls, [['addLabels', ['awaiting-response']], ['createComment', '## 🔍 Bug Report Validation']]);

  const again = fakeGithub({ comments: [feedback('2026-01-10T10:00:01Z')] });
  await v.run({ github: again.github, context: ctx(['bug'], INCOMPLETE_BODY) });
  assert.deepEqual(again.calls, [['addLabels', ['awaiting-response']]]);
});

test('feedback comment no longer promises automatic removal', async () => {
  let body = '';
  const { github } = fakeGithub();
  github.rest.issues.createComment = async (a) => { body = a.body; };
  await v.run({ github, context: ctx(['bug'], INCOMPLETE_BODY) });
  assert.ok(!body.includes('automatically removed'));
  assert.ok(body.includes('A maintainer will remove the `awaiting-response` label'));
});

// ---- ownership is ambiguous: the label is always kept --------------------
// These reproduce the review cases against the earlier proximity design
// (commit ddc5af4), where each of them led to a removal.

const COMPLETE_WITH_WAITING = ['bug', 'awaiting-response'];

test('ambiguous A: validator comment BEFORE another bot label event -> kept', async () => {
  const { github, calls } = fakeGithub({
    events: [labeled(BOT, '2026-11-25T14:01:30Z')], comments: [feedback('2026-11-25T14:00:00Z')]
  });
  await v.run({ github, context: ctx(COMPLETE_WITH_WAITING, COMPLETE_BODY) });
  assert.deepEqual(removals(calls), []);
});

test('ambiguous B: another bot workflow labels 5 s before the validator comments -> kept', async () => {
  const { github, calls } = fakeGithub({
    events: [labeled(BOT, '2026-11-25T14:00:00Z')], comments: [feedback('2026-11-25T14:00:05Z')]
  });
  await v.run({ github, context: ctx(COMPLETE_WITH_WAITING, COMPLETE_BODY) });
  assert.deepEqual(removals(calls), []);
});

test('ambiguous C: label added by someone else before our no-op addLabels -> no ownership claim, later kept', async () => {
  // Payload snapshot has no label; someone adds it; our addLabels succeeds
  // as a no-op. The validator must not record or imply that it owns it.
  const first = fakeGithub();
  await v.run({ github: first.github, context: ctx(['bug'], INCOMPLETE_BODY) });
  assert.ok(!first.calls.some(c => c[0] === 'updateComment'));
  // Later the reporter completes the issue: the label stays.
  const later = fakeGithub({ events: [labeled(BOT, '2026-11-25T14:00:00Z')], comments: [feedback('2026-11-25T14:00:01Z')] });
  await v.run({ github: later.github, context: ctx(COMPLETE_WITH_WAITING, COMPLETE_BODY) });
  assert.deepEqual(removals(later.calls), []);
});

test('ambiguous D: legacy label from the old validator (comment 1 s later) -> kept', async () => {
  const { github, calls } = fakeGithub({
    events: [labeled(BOT, '2026-11-25T14:22:30Z')], comments: [feedback('2026-11-25T14:22:31Z')]
  });
  await v.run({ github, context: ctx(COMPLETE_WITH_WAITING, COMPLETE_BODY) });
  assert.deepEqual(removals(calls), []);
  assert.deepEqual(calls, [['createComment', '## ✅ Bug Report Validated']]);
});

test('manual: maintainer-added waiting label on a complete bug -> kept', async () => {
  const { github, calls } = fakeGithub({ events: [labeled('wildcard', '2026-11-25T14:00:00Z')] });
  await v.run({ github, context: ctx(COMPLETE_WITH_WAITING, COMPLETE_BODY) });
  assert.deepEqual(removals(calls), []);
});

test('validator never reads issue events (no provenance guessing)', async () => {
  let asked = false;
  const { github } = fakeGithub();
  const orig = github.paginate;
  github.paginate = async (fn, a) => { if (fn === 'listEvents') asked = true; return orig(fn, a); };
  for (const labels of [['bug'], COMPLETE_WITH_WAITING, ['bug', 'epic', 'awaiting-response']]) {
    await v.run({ github, context: ctx(labels, COMPLETE_BODY) });
  }
  assert.equal(asked, false);
});
