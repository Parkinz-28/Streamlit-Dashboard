import gql from "graphql-tag";

export const CREATE_PROJECT = gql`
  mutation CreateProject($objects: project_insert_input!) {
    insert_project_one(object: $objects) {
      project_name
      project_id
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
  $selectstudies:_int4,
  $visibility: String!,
  $objects:[project_station_insert_input!]! 
)
{
  update_project(_set: {project_name:$projectname,short_name:$shortname,selected_studies:$selectstudies,visibility:$visibility},
  where:{project_id:{_eq:$projectid}})
  {
    returning{
      project_id
    }
  }
  delete_project_station(where:{project_id:{_eq:$projectid}})
  {
    affected_rows
  }  
  insert_project_station(objects:$objects)
  {
    affected_rows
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
    tagged_type
    created_by
    created_at
    updated_by
    updated_at
  }
}`