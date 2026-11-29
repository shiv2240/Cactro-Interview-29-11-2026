import { prisma } from '../db/prisma.js';

function mapRawRow(row) {
  return {
    id: row.id,
    name: row.name,
    dueDate: row.due_date,
    additionalInfo: row.additional_info,
    completedSteps: row.completed_steps,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export const releaseRepository = {
  async findAll() {
    return prisma.release.findMany({
      orderBy: [{ dueDate: 'asc' }, { createdAt: 'desc' }]
    });
  },

  async findById(id) {
    return prisma.release.findUnique({
      where: { id }
    });
  },

  async create({ name, dueDate, additionalInfo }) {
    return prisma.release.create({
      data: {
        name,
        dueDate,
        additionalInfo,
        completedSteps: []
      }
    });
  },

  async updateAdditionalInfo(id, additionalInfo) {
    const rows = await prisma.$queryRaw`
      UPDATE releases
      SET additional_info = ${additionalInfo},
          updated_at = NOW()
      WHERE id = ${id}::uuid
      RETURNING id, name, due_date, additional_info, completed_steps, created_at, updated_at
    `;
    return rows.length > 0 ? mapRawRow(rows[0]) : null;
  },

  async toggleStepAtomic(id, stepId, completed) {
    const rows = completed
      ? await prisma.$queryRaw`
          UPDATE releases
          SET completed_steps = CASE
                WHEN completed_steps @> jsonb_build_array(${stepId}::text) THEN completed_steps
                ELSE completed_steps || jsonb_build_array(${stepId}::text)
              END,
              updated_at = NOW()
          WHERE id = ${id}::uuid
          RETURNING id, name, due_date, additional_info, completed_steps, created_at, updated_at
        `
      : await prisma.$queryRaw`
          UPDATE releases
          SET completed_steps = completed_steps - ${stepId}::text,
              updated_at = NOW()
          WHERE id = ${id}::uuid
          RETURNING id, name, due_date, additional_info, completed_steps, created_at, updated_at
        `;
    return rows.length > 0 ? mapRawRow(rows[0]) : null;
  },

  async deleteById(id) {
    const rows = await prisma.$queryRaw`
      DELETE FROM releases
      WHERE id = ${id}::uuid
      RETURNING id
    `;
    return rows.length > 0;
  }
};
