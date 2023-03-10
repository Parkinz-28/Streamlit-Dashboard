import gql from "graphql-tag"

export const GET_ALL_STATE = gql`
query GetListOfProjectStatus {
    project_status(distinct_on:project_status){
      project_status,
      description
    }
  }
    `

export const GET_TAG_LIST = gql`
query GetListsOfProjectsTags {
    view_project_tags {
      name
      values
    }
  } 
`

export const GET_STUDIES_TAG_LIST = gql`
query SearchStudyResourcesTag ($object:search_study_resources_tag_args! ) {
    search_study_resources_tag(args:$object ) {
      name
      values
    }
  }
`

export const GET_ALL_USERS = gql`
query SearchUsers($objects: search_users_for_assigned_roles_args!) {
  search_users_for_assigned_roles(args: $objects, distinct_on: user_id) {
    name
    user_id
  }
}
`