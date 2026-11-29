import { prisma } from '../db/prisma.js';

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
    return prisma.release.update({
      where: { id },
      data: { additionalInfo }
    });
  },

  async updateCompletedSteps(id, completedSteps) {
    return prisma.release.update({
      where: { id },
      data: { completedSteps }
    });
  },

  async deleteById(id) {
    return prisma.release.delete({
      where: { id }
    });
  }
};
