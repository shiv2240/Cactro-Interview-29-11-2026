import { GraphQLError } from 'graphql';
import {
  CHECKLIST_STEPS,
  TOTAL_CHECKLIST_STEPS,
  calculateReleaseStatus,
  isValidStepId,
  normalizeCompletedSteps
} from '../domain/checklist.js';
import { releaseRepository } from '../repositories/releaseRepository.js';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function badInputError(message, field) {
  return new GraphQLError(message, {
    extensions: {
      code: 'BAD_USER_INPUT',
      ...(field ? { field } : {})
    }
  });
}

function notFoundError(message) {
  return new GraphQLError(message, {
    extensions: {
      code: 'NOT_FOUND'
    }
  });
}

function validateUuid(id, field = 'id') {
  if (typeof id !== 'string' || !UUID_REGEX.test(id.trim())) {
    throw badInputError(`Invalid UUID format for "${field}".`, field);
  }
  return id.trim();
}

function validateReleaseName(name) {
  if (typeof name !== 'string' || name.trim().length === 0) {
    throw badInputError('Release name is required.', 'name');
  }
  const trimmed = name.trim();
  if (trimmed.length > 255) {
    throw badInputError('Release name must be 255 characters or fewer.', 'name');
  }
  return trimmed;
}

function validateDueDate(dueDate) {
  if (typeof dueDate !== 'string' || dueDate.trim().length === 0) {
    throw badInputError('Due date is required.', 'dueDate');
  }
  const parsed = new Date(dueDate);
  if (Number.isNaN(parsed.getTime())) {
    throw badInputError('Due date must be a valid ISO-8601 date/time string.', 'dueDate');
  }
  return parsed;
}

function normalizeAdditionalInfo(additionalInfo) {
  if (additionalInfo === undefined || additionalInfo === null) {
    return null;
  }
  if (typeof additionalInfo !== 'string') {
    throw badInputError('Additional information must be a string.', 'additionalInfo');
  }
  const trimmed = additionalInfo.trim();
  return trimmed.length > 0 ? additionalInfo : null;
}

/**
 * Formats a persisted Prisma Release row into the GraphQL Release shape
 * with server-derived status and step counts.
 */
export function formatRelease(record) {
  const completedSteps = normalizeCompletedSteps(record.completedSteps);
  return {
    id: record.id,
    name: record.name,
    dueDate: record.dueDate.toISOString(),
    status: calculateReleaseStatus(completedSteps),
    additionalInfo: record.additionalInfo ?? null,
    completedSteps,
    completedCount: completedSteps.length,
    totalSteps: TOTAL_CHECKLIST_STEPS,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString()
  };
}

export function createReleaseService(repo = releaseRepository) {
  return {
    getChecklistSteps() {
      return CHECKLIST_STEPS;
    },

    async listReleases() {
      const records = await repo.findAll();
      return records.map(formatRelease);
    },

    async getReleaseById(id) {
      const validId = validateUuid(id, 'id');
      const record = await repo.findById(validId);
      return record ? formatRelease(record) : null;
    },

    async createRelease(input) {
      if (!input || typeof input !== 'object') {
        throw badInputError('Input object is required.');
      }
      const name = validateReleaseName(input.name);
      const dueDate = validateDueDate(input.dueDate);
      const additionalInfo = normalizeAdditionalInfo(input.additionalInfo);

      const created = await repo.create({ name, dueDate, additionalInfo });
      return formatRelease(created);
    },

    async updateReleaseAdditionalInfo(id, additionalInfo) {
      const validId = validateUuid(id, 'id');
      const normalizedInfo = normalizeAdditionalInfo(additionalInfo);

      const existing = await repo.findById(validId);
      if (!existing) {
        throw notFoundError(`Release with id "${validId}" was not found.`);
      }

      const updated = await repo.updateAdditionalInfo(validId, normalizedInfo);
      return formatRelease(updated);
    },

    async setReleaseStepCompletion(releaseId, stepId, completed) {
      const validId = validateUuid(releaseId, 'releaseId');
      if (!isValidStepId(stepId)) {
        throw badInputError(`Unknown checklist stepId "${stepId}".`, 'stepId');
      }
      if (typeof completed !== 'boolean') {
        throw badInputError('Field "completed" must be a boolean.', 'completed');
      }

      const existing = await repo.findById(validId);
      if (!existing) {
        throw notFoundError(`Release with id "${validId}" was not found.`);
      }

      const currentSteps = new Set(normalizeCompletedSteps(existing.completedSteps));
      if (completed) {
        currentSteps.add(stepId);
      } else {
        currentSteps.delete(stepId);
      }

      const nextSteps = normalizeCompletedSteps(Array.from(currentSteps));
      const updated = await repo.updateCompletedSteps(validId, nextSteps);
      return formatRelease(updated);
    },

    async deleteRelease(id) {
      const validId = validateUuid(id, 'id');
      const existing = await repo.findById(validId);
      if (!existing) {
        throw notFoundError(`Release with id "${validId}" was not found.`);
      }

      await repo.deleteById(validId);
      return true;
    }
  };
}

export const releaseService = createReleaseService();
