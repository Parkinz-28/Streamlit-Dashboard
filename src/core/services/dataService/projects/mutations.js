import gql from "graphql-tag";

export const CREATE_PROJECT = gql`
  mutation ManageProject($projectDetails: jsonb!, $projectid: Int) {
    fn_manage_project(args: {project_details: $projectDetails, projectid: $projectid}) {
      project_id
      project_name
      visibility
      project_member{
        project_role
      }
    }
  }
`;

export const PIN_PROJECTS = gql`
  mutation PinProjectByUserId($projectid: Int!) {
    fn_insert_pinned_project_by_userid(args: {p_project_id: $projectid}) {
      project_id
      user_id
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

export const UPDATE_PROJECT_STATUS = gql`mutation UpdateProjectStatus($projectId:Int!, $newStatus:String!) {
  update_project_status_and_workspace(args: {new_status: $newStatus, proj_id: $projectId}) {
    project_id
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

export const UPDATE_BANNER_SETTINGS = gql`
mutation setBannerSettings($activeBanner: Boolean!, $bannerText: String!, $endDate: date!, $endTime: time!, $startDate: date!, $startTime: time!, $type: String!) {
  fn_update_banner_details(args: {active_banner: $activeBanner, banner_texts: $bannerText, end_dates: $endDate, end_times: $endTime, start_dates: $startDate, start_times: $startTime, type: $type}) {
    banner_text
    is_active
    banner_id
    banner_type
  }
}`

export const LEAVE_PROJECT = gql`
mutation LeaveProject($projectId: Int!) {
fn_leave_member(args: {p_project_id: $projectId}) {
    project_id
    __typename
  }
}
`


export const ADD_PROJECT_MEMBER_ROLE = gql`
mutation addProjectMembers($p_project: jsonb!) {
  fn_handle_project_members(args: {p_project: $p_project}){
    user_id
    project_role
    role_desc
    app_user{
    given_name
    family_name
    email_id
  }
}
}`

export const REQUEST_TO_JOIN_PROJECT = gql`
mutation requestTojoinProject($membership_request_details: jsonb!, $projectid: Int!) {
  fn_save_project_membership_request_details(args: {membership_request_details: $membership_request_details, projectid: $projectid}) {
    project_id
    project_role
  }
}`;
