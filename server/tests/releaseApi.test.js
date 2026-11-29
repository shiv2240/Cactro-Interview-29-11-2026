import 'dotenv/config';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';

let app;
let apolloServer;
const createdIds = [];

async function executeGraphQL(query, variables = {}) {
  const res = await request(app)
    .post('/graphql')
    .send({ query, variables })
    .set('Content-Type', 'application/json');
  return res;
}

describe('ReleaseCheck GraphQL API Integration (PostgreSQL)', () => {
  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    apolloServer = created.apolloServer;
  });

  afterAll(async () => {
    if (createdIds.length > 0) {
      await prisma.release.deleteMany({
        where: { id: { in: createdIds } }
      });
    }
    await apolloServer.stop();
    await prisma.$disconnect();
  });

  it('responds ok on /health with connected database', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', database: 'connected' });
  });

  it('returns canonical 8 checklist steps from checklistSteps query', async () => {
    const res = await executeGraphQL(`
      query {
        checklistSteps {
          id
          title
          order
        }
      }
    `);

    expect(res.status).toBe(200);
    expect(res.body.errors).toBeUndefined();
    expect(res.body.data.checklistSteps).toHaveLength(8);
  });

  it('creates a release with PLANNED status and retrieves it by ID and list', async () => {
    const createRes = await executeGraphQL(
      `
      mutation CreateRelease($input: CreateReleaseInput!) {
        createRelease(input: $input) {
          id
          name
          dueDate
          status
          additionalInfo
          completedSteps
          completedCount
          totalSteps
        }
      }
      `,
      {
        input: {
          name: 'v1.0.0-test',
          dueDate: '2026-12-01T12:00:00.000Z',
          additionalInfo: 'Initial test release'
        }
      }
    );

    expect(createRes.status).toBe(200);
    expect(createRes.body.errors).toBeUndefined();
    const created = createRes.body.data.createRelease;
    createdIds.push(created.id);

    expect(created.name).toBe('v1.0.0-test');
    expect(created.status).toBe('PLANNED');
    expect(created.completedSteps).toEqual([]);
    expect(created.completedCount).toBe(0);
    expect(created.totalSteps).toBe(8);

    const getRes = await executeGraphQL(
      `
      query GetRelease($id: ID!) {
        release(id: $id) {
          id
          name
          status
          additionalInfo
        }
      }
      `,
      { id: created.id }
    );

    expect(getRes.body.errors).toBeUndefined();
    expect(getRes.body.data.release.id).toBe(created.id);
    expect(getRes.body.data.release.status).toBe('PLANNED');

    const listRes = await executeGraphQL(`
      query {
        releases {
          id
          name
        }
      }
    `);
    expect(listRes.body.data.releases.some((r) => r.id === created.id)).toBe(true);
  });

  it('persists step toggling and transitions PLANNED -> ONGOING -> DONE -> ONGOING', async () => {
    const createRes = await executeGraphQL(
      `
      mutation CreateRelease($input: CreateReleaseInput!) {
        createRelease(input: $input) {
          id
        }
      }
      `,
      {
        input: {
          name: 'v1.1.0-lifecycle',
          dueDate: '2026-12-05T10:00:00.000Z'
        }
      }
    );
    const releaseId = createRes.body.data.createRelease.id;
    createdIds.push(releaseId);

    const stepMutation = `
      mutation SetStep($releaseId: ID!, $stepId: ID!, $completed: Boolean!) {
        setReleaseStepCompletion(releaseId: $releaseId, stepId: $stepId, completed: $completed) {
          id
          status
          completedSteps
          completedCount
        }
      }
    `;

    // Check first step -> ONGOING
    const firstStepRes = await executeGraphQL(stepMutation, {
      releaseId,
      stepId: 'prs-merged',
      completed: true
    });
    expect(firstStepRes.body.errors).toBeUndefined();
    expect(firstStepRes.body.data.setReleaseStepCompletion.status).toBe('ONGOING');
    expect(firstStepRes.body.data.setReleaseStepCompletion.completedCount).toBe(1);

    // Check remaining 7 steps -> DONE
    const remainingSteps = [
      'changelog-updated',
      'tests-passing',
      'release-notes-prepared',
      'release-scheduled',
      'deployed-staging',
      'smoke-tests-passed',
      'deployed-production'
    ];

    let latestRes;
    for (const stepId of remainingSteps) {
      latestRes = await executeGraphQL(stepMutation, {
        releaseId,
        stepId,
        completed: true
      });
    }
    expect(latestRes.body.errors).toBeUndefined();
    expect(latestRes.body.data.setReleaseStepCompletion.status).toBe('DONE');
    expect(latestRes.body.data.setReleaseStepCompletion.completedCount).toBe(8);

    // Uncheck one step -> ONGOING
    const uncheckRes = await executeGraphQL(stepMutation, {
      releaseId,
      stepId: 'deployed-production',
      completed: false
    });
    expect(uncheckRes.body.data.setReleaseStepCompletion.status).toBe('ONGOING');
    expect(uncheckRes.body.data.setReleaseStepCompletion.completedCount).toBe(7);

    // Verify persistence via fresh query
    const verifyRes = await executeGraphQL(
      `
      query ($id: ID!) {
        release(id: $id) {
          status
          completedCount
        }
      }
      `,
      { id: releaseId }
    );
    expect(verifyRes.body.data.release.status).toBe('ONGOING');
    expect(verifyRes.body.data.release.completedCount).toBe(7);
  });

  it('updates additionalInfo and deletes a release', async () => {
    const createRes = await executeGraphQL(
      `
      mutation CreateRelease($input: CreateReleaseInput!) {
        createRelease(input: $input) {
          id
        }
      }
      `,
      {
        input: {
          name: 'v1.2.0-delete',
          dueDate: '2026-12-10T10:00:00.000Z'
        }
      }
    );
    const releaseId = createRes.body.data.createRelease.id;
    createdIds.push(releaseId);

    const updateRes = await executeGraphQL(
      `
      mutation UpdateInfo($id: ID!, $additionalInfo: String) {
        updateReleaseAdditionalInfo(id: $id, additionalInfo: $additionalInfo) {
          id
          additionalInfo
        }
      }
      `,
      {
        id: releaseId,
        additionalInfo: 'Updated deployment notes'
      }
    );
    expect(updateRes.body.errors).toBeUndefined();
    expect(updateRes.body.data.updateReleaseAdditionalInfo.additionalInfo).toBe(
      'Updated deployment notes'
    );

    const deleteRes = await executeGraphQL(
      `
      mutation DeleteRelease($id: ID!) {
        deleteRelease(id: $id)
      }
      `,
      { id: releaseId }
    );
    expect(deleteRes.body.errors).toBeUndefined();
    expect(deleteRes.body.data.deleteRelease).toBe(true);

    const afterDeleteRes = await executeGraphQL(
      `
      query ($id: ID!) {
        release(id: $id) {
          id
        }
      }
      `,
      { id: releaseId }
    );
    expect(afterDeleteRes.body.data.release).toBeNull();
  });

  it('rejects invalid stepId, invalid inputs, and missing release IDs cleanly', async () => {
    const createRes = await executeGraphQL(
      `
      mutation CreateRelease($input: CreateReleaseInput!) {
        createRelease(input: $input) {
          id
        }
      }
      `,
      {
        input: {
          name: 'v1.3.0-validation',
          dueDate: '2026-12-12T10:00:00.000Z'
        }
      }
    );
    const releaseId = createRes.body.data.createRelease.id;
    createdIds.push(releaseId);

    // Invalid stepId
    const badStepRes = await executeGraphQL(
      `
      mutation SetStep($releaseId: ID!, $stepId: ID!, $completed: Boolean!) {
        setReleaseStepCompletion(releaseId: $releaseId, stepId: $stepId, completed: $completed) {
          id
        }
      }
      `,
      { releaseId, stepId: 'non-existent-step', completed: true }
    );
    expect(badStepRes.body.errors?.[0]?.extensions?.code).toBe('BAD_USER_INPUT');

    // Empty name
    const emptyNameRes = await executeGraphQL(
      `
      mutation CreateRelease($input: CreateReleaseInput!) {
        createRelease(input: $input) {
          id
        }
      }
      `,
      { input: { name: '   ', dueDate: '2026-12-12T10:00:00.000Z' } }
    );
    expect(emptyNameRes.body.errors?.[0]?.extensions?.code).toBe('BAD_USER_INPUT');

    // Missing release UUID
    const missingIdRes = await executeGraphQL(
      `
      mutation DeleteRelease($id: ID!) {
        deleteRelease(id: $id)
      }
      `,
      { id: '00000000-0000-4000-8000-000000000000' }
    );
    expect(missingIdRes.body.errors?.[0]?.extensions?.code).toBe('NOT_FOUND');
  });
});
