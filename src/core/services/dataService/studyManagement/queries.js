import gql from "graphql-tag";

export const GET_ALL_STUDY = gql`
query GetAllStudies {
    study(order_by: {created_at: asc}){
      study_id
      name
      short_name
      description
      tags {
        name
        value
      }
    }
  }`;
export const GET_STUDY_GROUPS = gql`
query GetStudyResourceGroups($study_id: Int) {
  study_resource_group(where: {study_id: {_eq: $study_id}}, order_by: {created_at: asc}) {
    name
    description
    study_resource_group_id
  }
}`;

export const GET_STUDY_GROUPS_RESOURCES = gql`
query Search_Resources($objects: search_tasks_args!, $studyResourceGroupId: Int!) {
  search_tasks(args: $objects, where: {study_resource_group_id: {_eq: $studyResourceGroupId}}) {
    resource_name
    resource_id
    status
    study_resource_group_id
    tags {
      entity_id
      entity_type
      name
      value
    }
    task_type
    workspace_id
    description
    reference
  }
}`;
