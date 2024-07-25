import gql from "graphql-tag";

export const GET_ALL_PROJECTS = gql`
query GetListsOfProjectsTags($objects: search_projects_args!, $filter_limit: Int, $filter_offset: Int, $user_id: uuid!) {
  search_projects(args: $objects, limit: $filter_limit, offset: $filter_offset) {
    project_id
    project_name
    short_name
    created_at
    updated_at
    status
    visibility
    selected_studies,
    project_stations {
      station_id
      station_name  
      country_name
      environment_name
      configuration_name
    }
    pinned_projects(where: {user_id: {_eq: $user_id}}) {
      project_id
      pinned_at
      user_id
    }
    project_stage {
      name
      fore_color
      background_color
    }
  }
}
`;

export const GET_PINNED_PROJECTS = gql`
query GetPinnedProjects($userid: uuid!, $status:  project_status_enum) {
  pinned_project(where: {_and: {user_id: {_eq: $userid}, 
  project: {status: {_eq: $status}}}},
  order_by : [{project:{updated_at:desc_nulls_last},project_id:desc}]
  distinct_on:project_id
  )
{
  project{
      project_id
      project_name
      short_name
      status
      selected_studies
      created_at
      updated_at
      visibility
      project_stations {
        station_id
        station_name
        country_name
        environment_name
        configuration_name
      }
      project_stage {
        name
        fore_color
        background_color
      }
    }
  }
}
`;

export const GET_ASSIGNED_TO_YOU_PROJECTS = gql`
query GetAssignedToYouProjects($userid: uuid!, $status:  project_status_enum) {
  member_project_role(where: {_and: {user_id: {_eq: $userid}, 
  project: {status: {_eq: $status}}}},
  order_by : [{project:{updated_at:desc_nulls_last},project_id:desc}]
  distinct_on:project_id
  )
{
  project{
      project_id
      project_name
      short_name
      status
      updated_at
      visibility
      pinned_projects(where: {user_id: {_eq:$userid}}) {
        project_id
        pinned_at
        user_id
      }
      project_stage {
        name
        fore_color
        background_color
      }
    }
  }
}
`;

export const SEARCH_PROJECTS = gql`
query GetProjectByShortNameAndProjectName($projectName: String!, 
  $shortName: String!, $user_id: uuid,
  $status:[project_status_enum!]!
) {
  project(where: {_or: [{project_name: {_ilike: $projectName}}, {short_name: {_ilike: $shortName}}],
    status: {_in: $status}}, order_by: {updated_at: desc_nulls_last}) {
    project_id
    project_name
    short_name
    created_at
    updated_at
    status
    selected_studies
    project_stations {
      station_id
      station_name
      country_name
      environment_name
      configuration_name
    }
    pinned_projects(where: {user_id: {_eq: $user_id}}) {
      project_id
      pinned_at
    }
  }
}
`;

export const GET_PROJECT_DETAILS = gql`
query GetProjectDetail($projectid : Int!)
{
  project(where:{project_id:{_eq:$projectid}}, order_by: {})
  {
    project_id,
    project_name,
    short_name,
    selected_studies,
    status,
    visibility
    project_stations(order_by: {station_id: asc}){
      station_name,
      country_name,
      station_shortname,
      environment_name,
      configuration_name
    }
  }
}`;

export const GET_ALL_STUDIES_IN_PROJECT = gql`
query getStudies {
  study {
    name
    short_name
    study_id
    description
  }
}
`
export const GET_LAST_AUDIT_SEEN = gql`
query GetLastAuditSeen($projectId:Int!) {
  project_audit_seen(where: {project_id: {_eq: $projectId}}) {
    last_audit_id_seen
  }
}`

export const GET_CANVAS_PUBLISH_DATA = gql`
query CheckOutdatedCanvasPublished($projectId: Int!) {
  view_published_data(distinct_on: study_name, where: {is_current_published: {_eq: true}, project_id: {_eq: $projectId}}) {
    is_current_published
    study_name
    study_id
    workspace_id
    workspace {
      workspace_id
      is_context_outdated
      __typename
    }
    __typename
    version_num
    output_status
  }
}
`
export const GET_PROJECT_MEMBER_ROLE = gql`
query GetProjectMembers($projectid: Int!) {
  member_project_role(where:{project_id:{_eq:$projectid}}){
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

