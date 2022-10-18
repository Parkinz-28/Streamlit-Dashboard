import gql from "graphql-tag";

export const GET_ALL_STUDY = gql`
query GetAllStudies {
    study {
      study_id
      name
      short_name
      description
      tags {
        name
        value
      }
      study_resource_groups {
        name
        study_resource_group_id
        description
      }
    }
  }`;

  