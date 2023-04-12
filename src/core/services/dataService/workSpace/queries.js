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
  study(order_by: {short_name: desc}) {
    short_name
    study_id
  }
}
`;

export const GET_RESOURCE_BY_STUDYID = gql`
query GetGroupTasksByStudyId($study_id: Int!){
  study_resource_group(order_by:{order_by : asc }
  where: { study_id: { _eq: $study_id } }){
     name
     study_resource_group_id
      tasks{
      task_id
      task_name
      description
      version
      task_status
      task_type
    }
  }
}`;

export const GET_WORKSPACE_DETAIL = gql`
query GetWorkSpaceDetail($projectid:Int!,$studyid:Int!,
  $stageName:String!) {
  workspace(where:{_and:[{project_id:{_eq:$projectid}},
    {study_id:{_eq:$studyid}},{stage_name:{_ilike:$stageName}}]})
    {
      workspace_id,
      workspace_jsonb,
      project{
        project_name
        short_name
      }
    }
  }`

  export const GET_TASK_DETAILS = gql`query GetTaskInstanceData(
     $objects: get_task_instance_data_args!)
    {
     get_task_instance_data(args: $objects)
    {
    current_status
    prev_execution_out_jsonb
    prev_execution_status
    in_jsonb
     out_jsonb
     in_metadata
     is_vector_validation
     }
  }`

  export const GET_TASK_DETAILS_OUTPUT = gql`query GetTaskInstanceData(
     $objects: get_task_instance_data_args!)
    {
     get_task_instance_data(args: $objects)
    {
     in_jsonb
     current_status
    prev_execution_out_jsonb
    prev_execution_status
     out_jsonb
     in_metadata
     is_vector_validation
     }
  }`

export const GET_ALL_PROJECT_ID = gql`
query GetProjectIds {
  project {
    project_id
  }
}`;

export const GET_PROJECT_NAME = gql`
query GetProjectNames($project_id:Int!) {
  project(where: {project_id: {_eq: $project_id}}) {
    project_name
    short_name
    status
  }
}`