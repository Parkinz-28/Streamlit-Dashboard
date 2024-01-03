import gql from "graphql-tag";

export const ADD_MEMBER = gql`
    mutation AssignMember($Objects : app_user_insert_input!)
    {
    insert_app_user_one(object : $Objects
    on_conflict:{
        update_columns: last_login_ts
        constraint: app_user_pkey
        }
    )
    {
        user_id
    }
}`;



export const REVOKE_MEMBER = gql`
mutation RevokeAssignMember($userid: uuid!,
    $userrole: role_enum!
  ) {
     delete_user_role(where: {_and: {
      role: {_eq: $userrole}},
      user_id: {_eq: $userid}}) {
      affected_rows
    }
  }`

export const REVOKE_MEMBER_BY_STUDY_ID = gql`
  mutation RevokeAssignMember($userid: uuid!,
    $userrole: role_enum!,
    $study_id:Int!
  ) {
     delete_user_role(where: {_and: {study_id: {_eq: $study_id},
      role: {_eq: $userrole}},
      user_id: {_eq: $userid}}) {
      affected_rows
    }
  }`

export const REVOKE_MEMBER_BY_PROJECT_ID = gql`
  mutation RevokeAssignMember($userid: uuid!,
    $userrole: role_enum!,
    $project_id:Int!
  ) {
     delete_user_role(where: {_and: {project_id: {_eq: $project_id},
      role: {_eq: $userrole}},
      user_id: {_eq: $userid}}) {
      affected_rows
    }
  }`

export const ASSIGN_MEMBER = gql`
  mutation AssignMember($Objects: app_user_insert_input!,$UserId:uuid!) {
    delete_user_role(where: {user_id: {_eq: $UserId}}){
      affected_rows
    }
    insert_app_user_one(
      object: $Objects
      on_conflict: {update_columns: last_login_ts, constraint: app_user_pkey}
    ) {
      user_id
    }
  }`