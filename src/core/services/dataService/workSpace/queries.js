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
  query GetWorkSpaceDetail($projectid:Int!,$studyid:Int!,$stageName:String!, $version:String!) {
    get_specific_or_latest_workspace_version(args: {projectid: $projectid, stagename: $stageName, studyid: $studyid, version: $version}) {
      workspace_id,
      workspace_jsonb,
      project {
        project_name
        short_name
      }
      version_num
    }
    allversions: workspace(where: {_and: [{project_id: {_eq: $projectid}}, {study_id: {_eq: $studyid}}, {stage_name: {_ilike: $stageName}}]},order_by: {major_version: desc, minor_version: desc}) {
      version_num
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

export const GET_AGGREGATOR_DATA = gql`
query GetAggregatorData($workspace_id: Int!) {
  get_task_instance_data: get_aggregator_instance_data(args: { workspaceid: $workspace_id }) {
    is_vector_validation
    output_status
    release_notes
    study_id
    publish_output_jsonb
    publish_output_metadata
  }
}`