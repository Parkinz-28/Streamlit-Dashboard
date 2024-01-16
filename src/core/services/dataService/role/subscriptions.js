import gql from "graphql-tag";

export const GET_USER_ROLE_PRIVILEGES_SUB = gql`
subscription GetMyPrivileges {
  get_my_privileges {
    privileges
    privilege_scope
    scope_id: project_id
  }
}`;