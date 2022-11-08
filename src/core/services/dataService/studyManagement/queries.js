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
