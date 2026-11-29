import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const SEED_RELEASES = [
  {
    name: 'Version 1.0.1',
    dueDate: new Date('2026-10-20T14:00:00.000Z'),
    additionalInfo: 'Patch release with stability fixes and telemetry cleanup.',
    completedSteps: [
      'prs-merged',
      'changelog-updated',
      'tests-passing',
      'release-notes-prepared',
      'release-scheduled',
      'deployed-staging',
      'smoke-tests-passed',
      'deployed-production'
    ]
  },
  {
    name: 'Version 1.1.0',
    dueDate: new Date('2026-11-10T16:00:00.000Z'),
    additionalInfo: 'Staging verified; awaiting final production rollout window.',
    completedSteps: [
      'prs-merged',
      'changelog-updated',
      'tests-passing',
      'release-notes-prepared',
      'release-scheduled',
      'deployed-staging'
    ]
  },
  {
    name: 'Version 2.0.0 (beta)',
    dueDate: new Date('2026-12-01T17:00:00.000Z'),
    additionalInfo: 'Upcoming major release milestone.',
    completedSteps: []
  }
];

async function main() {
  const existingCount = await prisma.release.count();
  if (existingCount > 0) {
    console.log(`Database already has ${existingCount} release(s); skipping seed.`);
    return;
  }

  for (const release of SEED_RELEASES) {
    await prisma.release.create({ data: release });
  }
  console.log(`Seeded ${SEED_RELEASES.length} sample releases.`);
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
