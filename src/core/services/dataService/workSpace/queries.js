import gql from "graphql-tag"

export const GET_ALL_PROJECTS_STAGES = gql`
query GetProjectStages {
  project_stage {
    name
    description
  }
}`;

export const GET_PROJECT_SELECTED_STUDIES = gql`
  query ProjectSelectedStudies($project_id: Int!) {
  project(where: {project_id: {_eq: $project_id}}) {
    project_id
    selected_studies
  }
  study(order_by: {short_name: asc}) {
    short_name
    study_id
  }
}
`;