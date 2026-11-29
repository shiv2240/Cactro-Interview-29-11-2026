import { releaseService } from '../services/releaseService.js';

export function createResolvers(service = releaseService) {
  return {
    Query: {
      checklistSteps: () => service.getChecklistSteps(),
      releases: () => service.listReleases(),
      release: (_, { id }) => service.getReleaseById(id)
    },
    Mutation: {
      createRelease: (_, { input }) => service.createRelease(input),
      updateReleaseAdditionalInfo: (_, { id, additionalInfo }) =>
        service.updateReleaseAdditionalInfo(id, additionalInfo),
      setReleaseStepCompletion: (_, { releaseId, stepId, completed }) =>
        service.setReleaseStepCompletion(releaseId, stepId, completed),
      deleteRelease: (_, { id }) => service.deleteRelease(id)
    }
  };
}

export const resolvers = createResolvers();
