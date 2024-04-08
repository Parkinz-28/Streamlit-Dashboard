import gql from "graphql-tag";

export const CREATE_PROJECT = gql`
  mutation ManageProject($projectDetails: jsonb!, $projectid: Int!) {
    fn_manage_project(args: {project_details: $projectDetails, projectid: $projectid}) {
      project_id
      project_name
    }
  }
`;

export const PIN_PROJECTS = gql`
  mutation PinProjectByUserId($object: [pinned_project_insert_input!]!) {
    insert_pinned_project(objects: $object) {
      affected_rows
      returning {
        project_id
        user_id
      }
    }
  }
`;

export const UNPIN_PROJECT = gql`
  mutation UnPinnedProject($userid: uuid!, $projectid: Int!) {
    delete_pinned_project(
      where: {
        _and: { user_id: { _eq: $userid }, project_id: { _eq: $projectid } }
      }
    ) {
      affected_rows
      returning {
        project_id
        user_id
      }
    }
  }
`;

export const UPDATE_PROJECT_STATUS = gql`mutation UpdateProjectStatus($projectid: Int!, $new_status: project_status_enum!)
{
  update_project(where: {project_id: {_eq:$projectid}}
    _set:{status:$new_status}
  ) {
    returning{
    project_id
    }
  }
  update_workspace(
    where:{project_id:{_eq:$projectid}}
    _set:{updated_at:"NOW()"}
  ){
    affected_rows
  }
}`;

export const EDIT_PROJECT = gql`
mutation UpdateProjectWithStation($projectid:Int,
  $projectname:String!,
  $shortname:String!,
  $selectstudies:[Int!],
  $visibility: String!,
  $objects: jsonb! 
)
{
  update_project(_set: {project_name:$projectname,short_name:$shortname,selected_studies:$selectstudies,visibility:$visibility},
  where:{project_id:{_eq:$projectid}})
  {
    returning{
      project_id
    }
  }
  fn_update_project_station(args: {proj_id: $projectid, station_details: $objects}) {
    station_shortname
    station_name
    country_name
     __typename
  }
}
`;

export const DUPLICATE_PROJECT = gql`
mutation CreatDuplicateProject($proj_id:Int!, $keep_data_flag: Boolean!){
  fn_duplicate_project(args: {proj_id:$proj_id, keep_data_flag: $keep_data_flag }) {
    project_id
    project_name
    short_name
    status
    is_duplicate
    selected_studies
    created_by
    created_at
    updated_by
    updated_at
  }
}`

export const UPDATE_PROJECT_STAGE = gql`
mutation UpdateProjectStage($projectid: Int!, $stagename: String!, $remarks: String!) {
  fn_update_project_stage(args: {p_new_stage_name: $stagename, p_project_id: $projectid, p_remarks: $remarks}) {
    stage
    project_stage {
      name
      background_color
      fore_color
    }
  }
}`

export const AUDIT_TRACING = gql`
mutation GetProjectAudit ($p_project_id:Int!){
  fn_get_project_audit(args: {p_project_id: $p_project_id}, order_by: { audit_id: desc }) {
    updated_values
    changed_by {
      email_id
      family_name
      given_name
    }
    audit_id
    updated_at
    note
    action
  }
}`