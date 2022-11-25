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

export const UPDATE_PROJECT_STATUS = gql`mutation ArchiveAndResume($projectid:Int!,
  $projectstatus: String!,
  $change_type : String!){
 update_current_project_status(args:{projectid:$projectid,
  new_status: $projectstatus,change_type:$change_type}
 )
  {
   project_id,
   previous_status,
   status
  }
}`;
