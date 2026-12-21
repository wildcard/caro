'use strict';

// Bug report validation for .github/workflows/bug-report-validation.yml.
//
// planActions() and the comment builders are pure, so they can be unit-tested
// with `node --test .github/scripts/bug-report-validation.test.cjs`.
// run() does the GitHub I/O.
//
// Rules:
// - The issue event is only a trigger. run() fetches the latest issue and
//   decides from that: it must be open, labelled `bug`, and not `epic` or
//   `tracking`. Its current body is what gets validated.
// - Epic / tracking issues are not bug reports. They are never validated,
//   commented on or relabelled, even when they also carry `bug` (#792).
// - The validator may ADD awaiting-response to an incomplete bug report, but
//   it never REMOVES it. GitHub cannot tell us who added a label: every
//   GITHUB_TOKEN workflow appears as github-actions[bot], issue events carry
//   no workflow or run id, and addLabels succeeds silently when the label is
//   already there. Every existing waiting label, legacy ones included, is
//   left for a maintainer. Such issues are reported as the reviewer queue.
// - The validator keeps ONE feedback comment per issue: the oldest comment
//   authored by github-actions[bot] that carries the feedback heading (all
//   pages are read). Later runs edit that comment to the current status and
//   wording instead of posting a new one. Comments by anyone else are never
//   edited, even if they contain the heading.
// - Before every write, run() re-reads the state the write depends on. If it
//   changed, or any read fails, the remaining effects are skipped. The
//   workflow also serializes runs per issue. Neither makes the sequence
//   atomic: GitHub has no compare-and-set for labels or comments, so a change
//   made between the last re-read and the write can still be missed.

const WAITING_LABEL = 'awaiting-response';
const BOT_LOGIN = 'github-actions[bot]';
const BUG_LABEL = 'bug';
const TRACKING_LABELS = ['epic', 'tracking'];

const FEEDBACK_MARKER = '## 🔍 Bug Report Validation';
const FEEDBACK_ID = '<!-- caro:bug-report-validation:feedback -->';
const THANKS_MARKER = '✅ Bug Report Validated';

function labelNames(labels) {
  return (labels || []).map(l => (typeof l === 'string' ? l : l.name).toLowerCase());
}

function isTrackingIssue(labels) {
  const names = labelNames(labels);
  return TRACKING_LABELS.some(t => names.includes(t));
}

// Helper function to extract field values from markdown template
function extractField(text, fieldName) {
  const regex = new RegExp(`### ${fieldName}\\s*\\n\\s*([\\s\\S]*?)(?=\\n###|$)`, 'i');
  const match = text.match(regex);
  return match ? match[1].trim() : '';
}

function validateBody(body) {
  body = body || '';
  const fields = {
    caroVersion: extractField(body, 'caro Version'),
    rustVersion: extractField(body, 'Rust Version'),
    exactCommand: extractField(body, 'Exact Command'),
    reproduction: extractField(body, 'Steps to Reproduce'),
    expected: extractField(body, 'Expected Behavior'),
    actual: extractField(body, 'Actual Behavior'),
    logs: extractField(body, 'Debug Logs'),
    config: extractField(body, 'Configuration'),
    additional: extractField(body, 'Additional Context')
  };

  const issues = [];
  const warnings = [];

  // Check required version fields
  if (!fields.caroVersion || fields.caroVersion.match(/^(v\d|0\.|1\.)/)) {
    // Empty or has version-like content - OK
  } else if (fields.caroVersion.toLowerCase().includes('unknown') ||
             fields.caroVersion.toLowerCase().includes('n/a') ||
             fields.caroVersion.includes('v0.1.0')) {
    issues.push('**Missing caro version**: Run `caro --version` to get your version');
  }

  if (!fields.rustVersion || fields.rustVersion.includes('rustc')) {
    // Empty or has rustc in it - OK
  } else if (fields.rustVersion.toLowerCase().includes('unknown') ||
             fields.rustVersion.toLowerCase().includes('n/a') ||
             fields.rustVersion.includes('(2024-01-15)')) {
    issues.push('**Missing Rust version**: Run `rustc --version` to get your version');
  }

  // Check exact command is provided and meaningful
  if (!fields.exactCommand || fields.exactCommand.length < 5) {
    issues.push('**Missing exact command**: Please provide the exact command that triggered the bug');
  } else if (fields.exactCommand.toLowerCase() === 'caro' ||
             fields.exactCommand.toLowerCase() === 'run caro' ||
             fields.exactCommand.includes('"your prompt"') ||
             fields.exactCommand.includes('caro "list files"')) {
    issues.push('**Incomplete command**: Please replace the placeholder with your actual command');
  }

  // Check reproduction steps are meaningful
  if (!fields.reproduction || fields.reproduction.trim() === '1.\n2.\n3.') {
    issues.push('**Missing reproduction steps**: Please fill in the numbered steps with actual actions');
  } else if (fields.reproduction.length < 30) {
    warnings.push('Reproduction steps seem very short - please add more detail if possible');
  }

  // Check expected vs actual are different
  if (fields.expected && fields.actual &&
      fields.expected.toLowerCase().trim() === fields.actual.toLowerCase().trim()) {
    warnings.push('Expected and Actual Behavior are identical - please clarify what the difference is');
  }

  // Check for some evidence (logs, config, or additional context)
  const hasEvidence = (fields.logs && fields.logs.length > 50) ||
                      (fields.config && fields.config.length > 20) ||
                      (fields.additional && fields.additional.length > 50);
  if (!hasEvidence) {
    warnings.push('Consider adding debug logs (`RUST_LOG=debug`), configuration, or additional context to help us investigate');
  }

  return { isComplete: issues.length === 0, issues, warnings };
}

// Pure decision function over the LATEST issue state.
//   kind: 'closed' | 'tracking' | 'not-bug' | 'incomplete-bug' | 'complete-bug'
// There is deliberately no "remove waiting label" action (see header).
function planActions({ state, labels, body }) {
  const names = labelNames(labels);
  const hasWaiting = names.includes(WAITING_LABEL);
  const plan = { kind: 'not-bug', addWaiting: false, hasWaiting, validation: null, reviewerQueue: false };

  if (state && state !== 'open') {
    plan.kind = 'closed';
    return plan;
  }
  if (isTrackingIssue(labels)) {
    plan.kind = 'tracking';
    return plan;
  }
  if (!names.includes(BUG_LABEL)) {
    return plan;
  }

  plan.validation = validateBody(body);
  if (plan.validation.isComplete) {
    plan.kind = 'complete-bug';
    // Complete, but still labelled waiting: only a maintainer may clear it.
    plan.reviewerQueue = hasWaiting;
  } else {
    plan.kind = 'incomplete-bug';
    plan.addWaiting = !hasWaiting;
  }
  return plan;
}

function needHelpSection() {
  return '### Need Help?\n\n' +
    'If you\'re unsure about any of these fields:\n' +
    '- Check our [QA Process Guide](https://github.com/wildcard/caro/blob/main/docs/QA_PROCESS.md)\n' +
    '- Ask in [GitHub Discussions](https://github.com/wildcard/caro/discussions)\n' +
    '- See [example bug reports](https://github.com/wildcard/caro/issues?q=is%3Aissue+label%3Abug+is%3Aclosed)\n\n';
}

// Feedback comment for the current status. The same comment is edited in
// place as the report changes.
function createFeedbackComment(plan) {
  const { issues: issuesList, warnings: warningsList } = plan.validation;
  let comment = FEEDBACK_MARKER + '\n\n';

  if (plan.kind === 'incomplete-bug') {
    comment += '**Status**: ⏳ Missing Information\n\n';
    comment += 'Thank you for reporting this bug! To help us investigate effectively, we need a bit more information:\n\n';
    comment += '### Required Information\n\n';
    issuesList.forEach(issue => { comment += '- ' + issue + '\n'; });
    comment += '\n';
  } else {
    comment += '**Status**: ✅ Required information provided\n\n';
    comment += 'Thank you for updating your report. It now has the information we need to investigate.\n\n';
    comment += plan.hasWaiting
      ? 'A maintainer will review it and remove the `awaiting-response` label.\n\n'
      : 'A maintainer will review it soon.\n\n';
  }

  if (warningsList.length > 0) {
    comment += '### Suggestions\n\n';
    warningsList.forEach(warning => { comment += '- ' + warning + '\n'; });
    comment += '\n';
  }

  if (plan.kind === 'incomplete-bug') {
    comment += '### How to Update\n\n';
    comment += '1. Click "Edit" on your original issue description\n';
    comment += '2. Fill in the missing information\n';
    comment += '3. Click "Update comment"\n\n';
    comment += 'This comment updates when you edit the issue. A maintainer will remove the `awaiting-response` label once all required information is provided.\n\n';
    comment += needHelpSection();
  }

  comment += '*This is an automated check to ensure we have the information needed for effective QA investigation. Thank you for helping improve caro! 🙏*\n';
  comment += FEEDBACK_ID;
  return comment;
}

function createThanksComment() {
  return '## ' + THANKS_MARKER + '\n\n' +
    'Thank you for providing a complete bug report! This includes all the information we need to investigate.\n\n' +
    'A maintainer will review this issue soon. In the meantime:\n' +
    '- Check if this is related to any [open issues](https://github.com/wildcard/caro/issues?q=is%3Aissue+is%3Aopen+label%3Abug)\n' +
    '- Consider if you can provide additional context (config, environment variables, etc.)\n' +
    '- Try the latest `main` branch to see if the issue is already fixed\n\n' +
    '*This is an automated validation. Thank you for helping improve caro! 🙏*';
}

const isBot = (c) => !!(c && c.user && c.user.login === BOT_LOGIN);
const isBotFeedback = (c) => isBot(c) && typeof c.body === 'string' &&
  (c.body.includes(FEEDBACK_ID) || c.body.startsWith(FEEDBACK_MARKER));
const isBotThanks = (c) => isBot(c) && typeof c.body === 'string' && c.body.includes(THANKS_MARKER);

// The parts of the issue that a decision depends on. A write goes ahead only
// if a fresh read still matches.
function issueFingerprint(issue) {
  return JSON.stringify({
    state: issue.state,
    labels: labelNames(issue.labels).sort(),
    body: issue.body || ''
  });
}

class Skip extends Error {}

async function run({ github, context, core }) {
  const { owner, repo } = context.repo;
  const issue_number = context.payload.issue.number;
  const log = (m) => console.log(`#${issue_number}: ${m}`);
  const result = { kind: null, writes: [], skipped: null };

  // Any read failure skips every effect that has not happened yet.
  const read = async (what, fn) => {
    try {
      return await fn();
    } catch (err) {
      throw new Skip(`read failed (${what}): ${err.message}`);
    }
  };
  const getIssue = () => read('issue', async () =>
    (await github.rest.issues.get({ owner, repo, issue_number })).data);

  try {
    // 1. The event is a trigger: decide from the latest issue.
    const issue = await getIssue();
    const fingerprint = issueFingerprint(issue);
    const plan = planActions({ state: issue.state, labels: issue.labels, body: issue.body });
    result.kind = plan.kind;
    log(plan.kind);
    if (plan.kind !== 'incomplete-bug' && plan.kind !== 'complete-bug') {
      return result;
    }

    // 2. All comments, every page.
    const comments = await read('comments', () => github.paginate(github.rest.issues.listComments, {
      owner, repo, issue_number, per_page: 100
    }));
    const feedback = comments.find(isBotFeedback) || null;
    const hasThanks = comments.some(isBotThanks);

    // Re-read the issue right before each write; skip on any drift from
    // the state we decided on (plus our own label add, once it happened).
    let expected = fingerprint;
    const recheckIssue = async (forWrite) => {
      const now = await getIssue();
      if (issueFingerprint(now) !== expected) {
        throw new Skip(`issue changed before ${forWrite}`);
      }
      return now;
    };

    // 3. Label: add only. The recheck also catches the label appearing
    // since the first read (labels are part of the fingerprint).
    if (plan.addWaiting) {
      const now = await recheckIssue('addLabels');
      await github.rest.issues.addLabels({ owner, repo, issue_number, labels: [WAITING_LABEL] });
      expected = issueFingerprint({ ...now, labels: [...now.labels, { name: WAITING_LABEL }] });
      result.writes.push('addLabels');
      log('added ' + WAITING_LABEL);
    }

    // 4. One feedback comment, reconciled in place.
    // After our own add, the label is part of the expected state.
    const statusPlan = plan.addWaiting ? { ...plan, hasWaiting: true } : plan;
    const desired = createFeedbackComment(statusPlan);

    if (feedback) {
      if (feedback.body === desired) {
        log('feedback comment already current');
      } else {
        await recheckIssue('updateComment');
        const current = await read('feedback comment', async () =>
          (await github.rest.issues.getComment({ owner, repo, comment_id: feedback.id })).data);
        if (!isBotFeedback(current) || current.body !== feedback.body) {
          throw new Skip('feedback comment changed before updateComment');
        }
        await github.rest.issues.updateComment({ owner, repo, comment_id: feedback.id, body: desired });
        result.writes.push('updateComment');
        log('reconciled feedback comment ' + feedback.id);
      }
    } else if (plan.kind === 'incomplete-bug') {
      await recheckIssue('createComment');
      await github.rest.issues.createComment({ owner, repo, issue_number, body: desired });
      result.writes.push('createComment:feedback');
      log('posted feedback comment');
    } else if (!hasThanks) {
      // Complete on first sight: the existing one-time thank-you.
      await recheckIssue('createComment');
      await github.rest.issues.createComment({ owner, repo, issue_number, body: createThanksComment() });
      result.writes.push('createComment:thanks');
      log('posted thanks comment');
    }

    // 5. Reviewer queue: complete reports that still carry the waiting label.
    if (plan.reviewerQueue) {
      const msg = `#${issue_number} is complete but still labelled ${WAITING_LABEL}; a maintainer must review and remove it.`;
      result.reviewerQueue = true;
      log('REVIEWER QUEUE: ' + msg);
      if (core && core.notice) core.notice(msg, { title: 'Reviewer queue' });
    }
    return result;
  } catch (err) {
    if (err instanceof Skip) {
      result.skipped = err.message;
      log('skipped remaining effects: ' + err.message);
      return result;
    }
    throw err;
  }
}

module.exports = {
  WAITING_LABEL,
  BOT_LOGIN,
  TRACKING_LABELS,
  FEEDBACK_ID,
  isTrackingIssue,
  extractField,
  validateBody,
  planActions,
  createFeedbackComment,
  run
};
