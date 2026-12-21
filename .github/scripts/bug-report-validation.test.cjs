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

// Legacy feedback comment, as the old inline script wrote it.
const LEGACY_FEEDBACK = '## 🔍 Bug Report Validation\n\n**Status**: ⏳ Missing Information\n\n' +
  'The `awaiting-response` label will be automatically removed once all required information is provided.\n';

// ---- Fake GitHub ----------------------------------------------------------
// Stateful: reads return the current issue/comments; writes change them.
// listComments is truly paginated, so code that does not use
// github.paginate only sees page one.
// Hooks:
//   beforeRead(n, what) runs before the n-th read (1-based); it may mutate
//   state (to simulate concurrent edits) or throw (read failure).
function fakeGithub({ issue, comments = [], beforeRead } = {}) {
  const state = {
    issue: { number: 792, state: 'open', body: '', labels: [], ...issue },
    comments: comments.map((c, i) => ({ id: 1000 + i, ...c }))
  };
  state.issue.labels = state.issue.labels.map(l => (typeof l === 'string' ? { name: l } : l));
  const writes = [];
  let reads = 0;
  const tick = async (what) => { reads += 1; if (beforeRead) await beforeRead(reads, what, state); };
  const clone = (x) => JSON.parse(JSON.stringify(x));

  const rest = {
    issues: {
      get: async () => { await tick('get'); return { data: clone(state.issue) }; },
      getComment: async ({ comment_id }) => {
        await tick('getComment');
        const c = state.comments.find(x => x.id === comment_id);
        if (!c) throw new Error('404');
        return { data: clone(c) };
      },
      listComments: async ({ per_page = 30, page = 1 }) => {
        await tick('listComments');
        return { data: clone(state.comments.slice((page - 1) * per_page, page * per_page)) };
      },
      addLabels: async ({ labels }) => {
        writes.push(['addLabels', ...labels]);
        for (const name of labels) {
          if (!state.issue.labels.some(l => l.name === name)) state.issue.labels.push({ name });
        }
        return { data: clone(state.issue.labels) };
      },
      removeLabel: async ({ name }) => {
        writes.push(['removeLabel', name]);
        state.issue.labels = state.issue.labels.filter(l => l.name !== name);
      },
      createComment: async ({ body }) => {
        writes.push(['createComment', body.split('\n')[0]]);
        state.comments.push({ id: 5000 + state.comments.length, user: { login: BOT }, body });
      },
      updateComment: async ({ comment_id, body }) => {
        writes.push(['updateComment', comment_id]);
        state.comments.find(c => c.id === comment_id).body = body;
      }
    }
  };
  const paginate = async (fn, args) => {
    const all = [];
    for (let page = 1; ; page += 1) {
      const { data } = await fn({ ...args, page });
      all.push(...data);
      if (data.length < (args.per_page || 30)) return all;
    }
  };
  const notices = [];
  const core = { notice: (m) => notices.push(m) };
  return { github: { rest, paginate }, state, writes, notices, core };
}

// The event payload is deliberately stale in many tests: run() must not
// trust it.
const ctx = (payloadLabels = ['bug'], body = INCOMPLETE_BODY) => ({
  repo: { owner: 'wildcard', repo: 'caro' },
  payload: { issue: { number: 792, labels: payloadLabels.map(name => ({ name })), body } }
});
const go = (f, payload) => v.run({ github: f.github, context: payload || ctx(), core: f.core });
const human = (body) => ({ user: { login: 'reporter' }, body });
const botFeedback = (body = LEGACY_FEEDBACK) => ({ user: { login: BOT }, body });

// ---- pure decisions ------------------------------------------------------

test('plan: mixed epic+bug is tracking, with no actions', () => {
  const plan = v.planActions({ state: 'open', labels: ['bug', 'enhancement', 'epic'], body: EPIC_BODY });
  assert.equal(plan.kind, 'tracking');
  assert.equal(plan.addWaiting, false);
});

test('plan: epic/tracking label match is case-insensitive', () => {
  assert.equal(v.isTrackingIssue([{ name: 'bug' }, { name: 'Epic' }]), true);
  assert.equal(v.isTrackingIssue([{ name: 'tracking' }]), true);
  assert.equal(v.isTrackingIssue([{ name: 'bug' }]), false);
});

test('plan: closed issue and non-bug issue do nothing', () => {
  assert.equal(v.planActions({ state: 'closed', labels: ['bug'], body: INCOMPLETE_BODY }).kind, 'closed');
  assert.equal(v.planActions({ state: 'open', labels: ['enhancement'], body: '' }).kind, 'not-bug');
});

test('plan: there is no removal action; complete+waiting goes to the reviewer queue', () => {
  const plan = v.planActions({ state: 'open', labels: ['bug', 'awaiting-response'], body: COMPLETE_BODY });
  assert.equal(plan.kind, 'complete-bug');
  assert.equal(plan.reviewerQueue, true);
  assert.equal('removeWaiting' in plan, false);
});

test('feedback text never promises automatic removal', () => {
  for (const labels of [['bug'], ['bug', 'awaiting-response']]) {
    for (const body of [INCOMPLETE_BODY, COMPLETE_BODY]) {
      const text = v.createFeedbackComment(v.planActions({ state: 'open', labels, body }));
      assert.ok(!/automatically removed/i.test(text), text);
      assert.ok(text.includes(v.FEEDBACK_ID));
    }
  }
});

// ---- first contact ---------------------------------------------------------

test('new incomplete bug: adds label, posts one feedback comment', async () => {
  const f = fakeGithub({ issue: { labels: ['bug'], body: INCOMPLETE_BODY } });
  await go(f);
  assert.deepEqual(f.writes, [['addLabels', 'awaiting-response'], ['createComment', '## 🔍 Bug Report Validation']]);
});

test('new complete bug: posts one thank-you, no label change', async () => {
  const f = fakeGithub({ issue: { labels: ['bug'], body: COMPLETE_BODY } });
  await go(f, ctx(['bug'], COMPLETE_BODY));
  assert.deepEqual(f.writes, [['createComment', '## ✅ Bug Report Validated']]);
});

// ---- event is a trigger, not truth ---------------------------------------

test('delayed incomplete->complete edit: stale payload, latest body complete -> reconcile, no removal', async () => {
  // Payload still shows the old incomplete body; the reporter has since
  // fixed it. The legacy bot comment promised automatic removal.
  const f = fakeGithub({
    issue: { labels: ['bug', 'awaiting-response'], body: COMPLETE_BODY },
    comments: [botFeedback()]
  });
  const r = await go(f, ctx(['bug'], INCOMPLETE_BODY));
  assert.deepEqual(f.writes, [['updateComment', 1000]]);
  const body = f.state.comments[0].body;
  assert.ok(body.includes('✅ Required information provided'));
  assert.ok(body.includes('A maintainer will review it and remove the `awaiting-response` label.'));
  assert.ok(!/automatically removed/i.test(body));
  assert.ok(f.state.issue.labels.some(l => l.name === 'awaiting-response'), 'label kept');
  assert.equal(r.reviewerQueue, true);
  assert.equal(f.notices.length, 1);
});

test('newly added epic label: payload says bug only, latest has epic -> no writes', async () => {
  const f = fakeGithub({
    issue: { labels: ['bug', 'epic'], body: INCOMPLETE_BODY },
    comments: [botFeedback()]
  });
  const r = await go(f, ctx(['bug'], INCOMPLETE_BODY));
  assert.equal(r.kind, 'tracking');
  assert.deepEqual(f.writes, []);
});

test('bug label removed or issue closed since the event -> no writes', async () => {
  const a = fakeGithub({ issue: { labels: ['enhancement'], body: INCOMPLETE_BODY } });
  await go(a);
  const b = fakeGithub({ issue: { state: 'closed', labels: ['bug'], body: INCOMPLETE_BODY } });
  await go(b);
  assert.deepEqual([...a.writes, ...b.writes], []);
});

test('payload without bug but latest has bug -> validated from latest', async () => {
  const f = fakeGithub({ issue: { labels: ['bug'], body: INCOMPLETE_BODY } });
  await go(f, ctx(['needs-triage'], INCOMPLETE_BODY));
  assert.deepEqual(f.writes[0], ['addLabels', 'awaiting-response']);
});

// ---- human-owned state is never touched ----------------------------------

test('human-owned waiting label on a complete bug: kept, reviewer queue, no removal', async () => {
  const f = fakeGithub({ issue: { labels: ['bug', 'awaiting-response'], body: COMPLETE_BODY } });
  const r = await go(f, ctx(['bug', 'awaiting-response'], COMPLETE_BODY));
  assert.ok(!f.writes.some(w => w[0] === 'removeLabel'));
  assert.ok(f.state.issue.labels.some(l => l.name === 'awaiting-response'));
  assert.equal(r.reviewerQueue, true);
});

test('human-owned waiting label on an incomplete bug: not re-added, kept', async () => {
  const f = fakeGithub({ issue: { labels: ['bug', 'awaiting-response'], body: INCOMPLETE_BODY } });
  await go(f);
  assert.deepEqual(f.writes, [['createComment', '## 🔍 Bug Report Validation']]);
});

test('human comment that copies the feedback heading is never edited', async () => {
  const f = fakeGithub({
    issue: { labels: ['bug', 'awaiting-response'], body: INCOMPLETE_BODY },
    comments: [human(LEGACY_FEEDBACK)]
  });
  await go(f);
  assert.equal(f.state.comments[0].body, LEGACY_FEEDBACK);
  assert.ok(!f.writes.some(w => w[0] === 'updateComment'));
  assert.deepEqual(f.writes, [['createComment', '## 🔍 Bug Report Validation']]);
});

// ---- pagination ----------------------------------------------------------

test('old bot feedback beyond page one is found and reconciled, no duplicate', async () => {
  const filler = Array.from({ length: 150 }, (_, i) => human('comment ' + i));
  const f = fakeGithub({
    issue: { labels: ['bug', 'awaiting-response'], body: INCOMPLETE_BODY },
    comments: [...filler, botFeedback(), ...filler.slice(0, 20)]
  });
  await go(f);
  assert.deepEqual(f.writes, [['updateComment', 1150]]);
  assert.ok(f.state.comments[150].body.includes(v.FEEDBACK_ID));
  assert.equal(f.state.comments.filter(c => c.user.login === BOT).length, 1);
});

// ---- repeated delivery ---------------------------------------------------

test('repeated delivery of the same event: second run writes nothing', async () => {
  const f = fakeGithub({ issue: { labels: ['bug'], body: INCOMPLETE_BODY } });
  await go(f);
  const firstWrites = f.writes.length;
  await go(f);
  await go(f);
  assert.equal(f.writes.length, firstWrites);
  assert.equal(f.state.comments.length, 1);
});

test('repeated delivery after completion: one reconcile, then nothing', async () => {
  const f = fakeGithub({ issue: { labels: ['bug', 'awaiting-response'], body: COMPLETE_BODY }, comments: [botFeedback()] });
  await go(f);
  await go(f);
  assert.deepEqual(f.writes, [['updateComment', 1000]]);
});

test('complete bug that already got a thank-you: no second thank-you', async () => {
  const f = fakeGithub({ issue: { labels: ['bug'], body: COMPLETE_BODY } });
  await go(f);
  await go(f);
  assert.deepEqual(f.writes, [['createComment', '## ✅ Bug Report Validated']]);
});

// ---- read failures --------------------------------------------------------

for (const [label, failAt] of [['initial issue read', 1], ['comment listing', 2], ['recheck before addLabels', 3]]) {
  test(`read failure (${label}) -> no writes`, async () => {
    const f = fakeGithub({
      issue: { labels: ['bug'], body: INCOMPLETE_BODY },
      beforeRead: (n) => { if (n === failAt) throw new Error('502 Bad Gateway'); }
    });
    const r = await go(f);
    assert.deepEqual(f.writes, []);
    assert.match(r.skipped, /read failed/);
  });
}

test('read failure after the label add -> comment skipped, nothing else', async () => {
  // Reads: 1 get, 2 listComments, 3 recheck(addLabels), 4 recheck(createComment)
  const f = fakeGithub({
    issue: { labels: ['bug'], body: INCOMPLETE_BODY },
    beforeRead: (n) => { if (n === 4) throw new Error('timeout'); }
  });
  const r = await go(f);
  assert.deepEqual(f.writes, [['addLabels', 'awaiting-response']]);
  assert.match(r.skipped, /read failed/);
});

test('read failure fetching the feedback comment before edit -> no edit', async () => {
  const f = fakeGithub({
    issue: { labels: ['bug', 'awaiting-response'], body: COMPLETE_BODY },
    comments: [botFeedback()],
    beforeRead: (n, what) => { if (what === 'getComment') throw new Error('500'); }
  });
  const r = await go(f);
  assert.deepEqual(f.writes, []);
  assert.match(r.skipped, /read failed \(feedback comment\)/);
});

// ---- drift right before a write ------------------------------------------

test('drift: someone adds the waiting label before our add -> skip (no no-op add)', async () => {
  const f = fakeGithub({
    issue: { labels: ['bug'], body: INCOMPLETE_BODY },
    beforeRead: (n, _w, s) => { if (n === 3) s.issue.labels.push({ name: 'awaiting-response' }); }
  });
  const r = await go(f);
  assert.deepEqual(f.writes, []);
  assert.match(r.skipped, /changed before addLabels/);
});

test('drift: epic label added between decision and comment edit -> skip', async () => {
  const f = fakeGithub({
    issue: { labels: ['bug', 'awaiting-response'], body: COMPLETE_BODY },
    comments: [botFeedback()],
    beforeRead: (n, _w, s) => { if (n === 3) s.issue.labels.push({ name: 'epic' }); }
  });
  const r = await go(f);
  assert.deepEqual(f.writes, []);
  assert.match(r.skipped, /changed before updateComment/);
});

test('drift: body edited before the comment write -> skip', async () => {
  const f = fakeGithub({
    issue: { labels: ['bug', 'awaiting-response'], body: INCOMPLETE_BODY },
    beforeRead: (n, _w, s) => { if (n === 3) s.issue.body = COMPLETE_BODY; }
  });
  const r = await go(f);
  assert.deepEqual(f.writes, []);
  assert.match(r.skipped, /changed before createComment/);
});

test('drift: bot feedback comment edited by someone before our edit -> skip', async () => {
  const f = fakeGithub({
    issue: { labels: ['bug', 'awaiting-response'], body: COMPLETE_BODY },
    comments: [botFeedback()],
    beforeRead: (_n, what, s) => { if (what === 'getComment') s.comments[0].body += '\nedited'; }
  });
  const r = await go(f);
  assert.deepEqual(f.writes, []);
  assert.match(r.skipped, /feedback comment changed/);
});

// ---- no removal anywhere --------------------------------------------------

test('no scenario in this suite ever removes a label', async () => {
  const scenarios = [
    { labels: ['bug', 'awaiting-response'], body: COMPLETE_BODY, comments: [botFeedback()] },
    { labels: ['bug', 'epic', 'awaiting-response'], body: EPIC_BODY, comments: [botFeedback()] },
    { labels: ['bug', 'awaiting-response'], body: INCOMPLETE_BODY, comments: [] }
  ];
  for (const s of scenarios) {
    const f = fakeGithub({ issue: { labels: s.labels, body: s.body }, comments: s.comments });
    await go(f);
    assert.ok(!f.writes.some(w => w[0] === 'removeLabel'));
  }
});
