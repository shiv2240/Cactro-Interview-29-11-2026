import { gql } from '@apollo/client';

export const RELEASE_FIELDS = gql`
  fragment ReleaseFields on Release {
    id
    name
    dueDate
    status
    additionalInfo
    completedSteps
    completedCount
    totalSteps
    createdAt
    updatedAt
  }
`;

export const GET_CHECKLIST_STEPS = gql`
  query GetChecklistSteps {
    checklistSteps {
      id
      title
      order
    }
  }
`;

export const GET_RELEASES = gql`
  ${RELEASE_FIELDS}
  query GetReleases {
    releases {
      ...ReleaseFields
    }
  }
`;

export const GET_RELEASE = gql`
  ${RELEASE_FIELDS}
  query GetRelease($id: ID!) {
    release(id: $id) {
      ...ReleaseFields
    }
  }
`;

export const CREATE_RELEASE = gql`
  ${RELEASE_FIELDS}
  mutation CreateRelease($input: CreateReleaseInput!) {
    createRelease(input: $input) {
      ...ReleaseFields
    }
  }
`;

export const SET_RELEASE_STEP_COMPLETION = gql`
  ${RELEASE_FIELDS}
  mutation SetReleaseStepCompletion(
    $releaseId: ID!
    $stepId: ID!
    $completed: Boolean!
  ) {
    setReleaseStepCompletion(
      releaseId: $releaseId
      stepId: $stepId
      completed: $completed
    ) {
      ...ReleaseFields
    }
  }
`;

export const UPDATE_RELEASE_ADDITIONAL_INFO = gql`
  ${RELEASE_FIELDS}
  mutation UpdateReleaseAdditionalInfo($id: ID!, $additionalInfo: String) {
    updateReleaseAdditionalInfo(id: $id, additionalInfo: $additionalInfo) {
      ...ReleaseFields
    }
  }
`;

export const DELETE_RELEASE = gql`
  mutation DeleteRelease($id: ID!) {
    deleteRelease(id: $id)
  }
`;
