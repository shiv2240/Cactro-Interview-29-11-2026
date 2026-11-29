/**
 * Canonical 8-step release checklist maintained in backend source code.
 * Step IDs are stable; titles may be refined without database migrations.
 */
export const CHECKLIST_STEPS = Object.freeze([
  Object.freeze({
    id: 'prs-merged',
    title: 'All relevant PRs have been merged.',
    order: 1
  }),
  Object.freeze({
    id: 'changelog-updated',
    title: 'CHANGELOG.md has been updated.',
    order: 2
  }),
  Object.freeze({
    id: 'tests-passing',
    title: 'All tests are passing.',
    order: 3
  }),
  Object.freeze({
    id: 'release-notes-prepared',
    title: 'Release notes have been prepared.',
    order: 4
  }),
  Object.freeze({
    id: 'release-scheduled',
    title: 'Release is scheduled.',
    order: 5
  }),
  Object.freeze({
    id: 'deployed-staging',
    title: 'Deployed to staging.',
    order: 6
  }),
  Object.freeze({
    id: 'smoke-tests-passed',
    title: 'Smoke tests have passed.',
    order: 7
  }),
  Object.freeze({
    id: 'deployed-production',
    title: 'Deployed to production.',
    order: 8
  })
]);

export const TOTAL_CHECKLIST_STEPS = CHECKLIST_STEPS.length;

const VALID_STEP_IDS = new Set(CHECKLIST_STEPS.map((step) => step.id));
const STEP_ORDER_MAP = new Map(CHECKLIST_STEPS.map((step) => [step.id, step.order]));

export const RELEASE_STATUS = Object.freeze({
  PLANNED: 'PLANNED',
  ONGOING: 'ONGOING',
  DONE: 'DONE'
});

/**
 * Checks whether a stepId belongs to the canonical checklist.
 * @param {unknown} stepId
 * @returns {boolean}
 */
export function isValidStepId(stepId) {
  return typeof stepId === 'string' && VALID_STEP_IDS.has(stepId);
}

/**
 * Normalizes stored completed step IDs to a deduplicated array in canonical order,
 * ignoring any unrecognized or non-string entries.
 * @param {unknown} rawSteps
 * @returns {string[]}
 */
export function normalizeCompletedSteps(rawSteps) {
  if (!Array.isArray(rawSteps)) {
    return [];
  }

  const seen = new Set();
  for (const item of rawSteps) {
    if (isValidStepId(item)) {
      seen.add(item);
    }
  }

  return Array.from(seen).sort(
    (a, b) => STEP_ORDER_MAP.get(a) - STEP_ORDER_MAP.get(b)
  );
}

/**
 * Derives release status strictly from completed canonical steps.
 * @param {string[]} completedSteps
 * @returns {'PLANNED' | 'ONGOING' | 'DONE'}
 */
export function calculateReleaseStatus(completedSteps) {
  const normalized = normalizeCompletedSteps(completedSteps);
  if (normalized.length === 0) {
    return RELEASE_STATUS.PLANNED;
  }
  if (normalized.length >= TOTAL_CHECKLIST_STEPS) {
    return RELEASE_STATUS.DONE;
  }
  return RELEASE_STATUS.ONGOING;
}
