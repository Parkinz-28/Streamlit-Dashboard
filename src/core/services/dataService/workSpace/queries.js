import gql from "graphql-tag";

export const GET_RESOURCE_BY_STUDYID = gql`
query GetGroupTasksByStudyId($study_id: Int!) {
  study_resource_group(where: { study_id: { _eq: $study_id } }) {
    name
    study_resource_group_id
    tasks{
      task_id
      task_name
      description
      task_status
      task_type
    }
  }
}`;