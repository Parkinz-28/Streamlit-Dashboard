import gql from "graphql-tag";

export const GET_ALL_STUDY = gql`
query GetAllStudies {
    study {
      study_id   
      name
      short_name
    }
  }`;
