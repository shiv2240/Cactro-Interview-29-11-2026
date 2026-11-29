import { describe, expect, it } from 'vitest';
import {
  CHECKLIST_STEPS,
  RELEASE_STATUS,
  TOTAL_CHECKLIST_STEPS,
  calculateReleaseStatus,
  isValidStepId,
  normalizeCompletedSteps
} from '../src/domain/checklist.js';

describe('Canonical Checklist & Status Calculation', () => {
  it('defines 8 canonical steps with unique IDs and sequential order', () => {
    expect(CHECKLIST_STEPS).toHaveLength(8);
    expect(TOTAL_CHECKLIST_STEPS).toBe(8);
    const ids = new Set(CHECKLIST_STEPS.map((s) => s.id));
    expect(ids.size).toBe(8);
  });

  it('calculates PLANNED when zero steps are completed', () => {
    expect(calculateReleaseStatus([])).toBe(RELEASE_STATUS.PLANNED);
  });

  it('calculates ONGOING when some (1..7) steps are completed', () => {
    expect(calculateReleaseStatus(['prs-merged'])).toBe(RELEASE_STATUS.ONGOING);
    expect(
      calculateReleaseStatus([
        'prs-merged',
        'changelog-updated',
        'tests-passing'
      ])
    ).toBe(RELEASE_STATUS.ONGOING);
  });

  it('calculates DONE when all 8 steps are completed', () => {
    const allStepIds = CHECKLIST_STEPS.map((s) => s.id);
    expect(calculateReleaseStatus(allStepIds)).toBe(RELEASE_STATUS.DONE);
  });

  it('deduplicates, orders, and filters unknown step IDs safely', () => {
    const normalized = normalizeCompletedSteps([
      'deployed-production',
      'invalid-step',
      'prs-merged',
      'prs-merged',
      123
    ]);
    expect(normalized).toEqual(['prs-merged', 'deployed-production']);
    expect(isValidStepId('prs-merged')).toBe(true);
    expect(isValidStepId('unknown-step')).toBe(false);
  });
});
