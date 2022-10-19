import gql from "graphql-tag";

export const CREATE_PROJECT = gql`
  mutation CreateProject($objects: project_insert_input!) {
    insert_project_one(object: $objects) {
      project_name
      project_id
    }
  }`;
