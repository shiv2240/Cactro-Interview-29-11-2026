export const typeDefs = `#graphql
  enum ReleaseStatus {
    PLANNED
    ONGOING
    DONE
  }

  type ChecklistStep {
    id: ID!
    title: String!
    order: Int!
  }

  type Release {
    id: ID!
    name: String!
    dueDate: String!
    status: ReleaseStatus!
    additionalInfo: String
    completedSteps: [String!]!
    completedCount: Int!
    totalSteps: Int!
    createdAt: String!
    updatedAt: String!
  }

  input CreateReleaseInput {
    name: String!
    dueDate: String!
    additionalInfo: String
  }

  type Query {
    checklistSteps: [ChecklistStep!]!
    releases: [Release!]!
    release(id: ID!): Release
  }

  type Mutation {
    createRelease(input: CreateReleaseInput!): Release!
    updateReleaseAdditionalInfo(id: ID!, additionalInfo: String): Release!
    setReleaseStepCompletion(
      releaseId: ID!
      stepId: ID!
      completed: Boolean!
    ): Release!
    deleteRelease(id: ID!): Boolean!
  }
`;
