'use strict';

// Bug report validation for .github/workflows/bug-report-validation.yml.
//
// The decision logic is pure (planActions) so it can be unit-tested with
// `node --test .github/scripts/bug-report-validation.test.cjs`. run() does the GitHub I/O.
//
// Rules:
// - Epic / tracking issues are not bug reports. They are never validated,
//   never get a feedback or thank-you comment, and never get the waiting
//   label added, even when they also carry the `bug` label (#792).
// - The validator may ADD awaiting-response to an incomplete bug report, but
//   it never REMOVES it. GitHub cannot tell us who added a label: every
//   workflow that uses GITHUB_TOKEN appears as github-actions[bot], issue
//   events carry no workflow or run id, and addLabels succeeds silently when
//   the label is already there. Timing correlation with our own comment is
//   not proof. So every existing waiting label, legacy ones included, is
//   treated as possibly manual and is left for a maintainer to remove.

const WAITING_LABEL = 'awaiting-response';
const BOT_LOGIN = 'github-actions[bot]';
const BUG_LABEL = 'bug';
const TRACKING_LABELS = ['epic', 'tracking'];

const FEEDBACK_MARKER = '## 🔍 Bug Report Validation';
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

// Pure decision function. Returns what the validator should do.
//   comment: 'feedback' | 'thanks' | null
// There is deliberately no "remove waiting label" action (see header).
function planActions({ labels, body }) {
  const names = labelNames(labels);
  const hasWaiting = names.includes(WAITING_LABEL);
  const plan = {
    kind: 'skip',
    addWaiting: false,
    comment: null,
    validation: null
  };

  if (isTrackingIssue(labels)) {
    // An epic is not a bug report: no validation, comment or label change.
    plan.kind = 'tracking';
    return plan;
  }

  if (!names.includes(BUG_LABEL)) {
    return plan;
  }

  const validation = validateBody(body);
  plan.validation = validation;
  if (validation.isComplete) {
    plan.kind = 'complete-bug';
    plan.comment = 'thanks';
  } else {
    plan.kind = 'incomplete-bug';
    plan.addWaiting = !hasWaiting;
    plan.comment = 'feedback';
  }
  return plan;
}

function createFeedbackComment(issuesList, warningsList, isIncomplete) {
  let comment = FEEDBACK_MARKER + '\n\n';

  if (isIncomplete) {
    comment += '**Status**: ⏳ Missing Information\n\n';
    comment += 'Thank you for reporting this bug! To help us investigate effectively, we need a bit more information:\n\n';
    if (issuesList.length > 0) {
      comment += '### Required Information\n\n';
      issuesList.forEach(issue => { comment += '- ' + issue + '\n'; });
      comment += '\n';
    }
  } else {
    comment += '**Status**: ℹ️ Suggestions\n\n';
    comment += 'Your bug report looks good! Here are some optional suggestions to make investigation easier:\n\n';
  }

  if (warningsList.length > 0) {
    comment += '### Suggestions\n\n';
    warningsList.forEach(warning => { comment += '- ' + warning + '\n'; });
    comment += '\n';
  }

  if (isIncomplete) {
    comment += '### How to Update\n\n';
    comment += '1. Click "Edit" on your original issue description\n';
    comment += '2. Fill in the missing information\n';
    comment += '3. Click "Update comment"\n\n';
    comment += 'A maintainer will remove the `awaiting-response` label once all required information is provided.\n\n';
  }

  comment += '### Need Help?\n\n';
  comment += 'If you\'re unsure about any of these fields:\n';
  comment += '- Check our [QA Process Guide](https://github.com/wildcard/caro/blob/main/docs/QA_PROCESS.md)\n';
  comment += '- Ask in [GitHub Discussions](https://github.com/wildcard/caro/discussions)\n';
  comment += '- See [example bug reports](https://github.com/wildcard/caro/issues?q=is%3Aissue+label%3Abug+is%3Aclosed)\n\n';
  comment += '*This is an automated check to ensure we have the information needed for effective QA investigation. Thank you for helping improve caro! 🙏*';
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

async function run({ github, context }) {
  const issue = context.payload.issue;
  const { owner, repo } = context.repo;
  const issue_number = issue.number;
  const hasWaiting = labelNames(issue.labels).includes(WAITING_LABEL);

  const plan = planActions({ labels: issue.labels, body: issue.body });
  console.log(`#${issue_number}: ${plan.kind}`);

  if (plan.addWaiting) {
    await github.rest.issues.addLabels({ owner, repo, issue_number, labels: [WAITING_LABEL] });
    console.log('Added ' + WAITING_LABEL + ' label');
  }
  if (plan.kind === 'complete-bug' && hasWaiting) {
    console.log(WAITING_LABEL + ' is present; leaving it for a maintainer (provenance unknown)');
  }

  if (!plan.comment) {
    return plan;
  }

  const comments = await github.paginate(github.rest.issues.listComments, {
    owner, repo, issue_number, per_page: 100
  });
  const marker = plan.comment === 'feedback' ? FEEDBACK_MARKER : THANKS_MARKER;
  const alreadyPosted = comments.some(c =>
    c.body && c.body.includes(marker) && c.user && c.user.login === BOT_LOGIN);
  if (alreadyPosted) {
    console.log(plan.comment + ' comment already exists, skipping');
    return plan;
  }

  const body = plan.comment === 'feedback'
    ? createFeedbackComment(plan.validation.issues, plan.validation.warnings, true)
    : createThanksComment();
  await github.rest.issues.createComment({ owner, repo, issue_number, body });
  console.log('Posted ' + plan.comment + ' comment');
  return plan;
}

module.exports = {
  WAITING_LABEL,
  BOT_LOGIN,
  TRACKING_LABELS,
  isTrackingIssue,
  extractField,
  validateBody,
  planActions,
  run
};
