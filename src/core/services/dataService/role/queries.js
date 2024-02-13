import gql from "graphql-tag";

export const GET_ALL_STUDY_ROLE = gql`
  query GetAllStudies {
    study(order_by: {name: asc}) {
      name
      short_name
      study_id
    }
  }`;

export const GET_ROLES = gql`
  query GetRoles($roleType: String!) {
    role(where: {description: {_ilike: $roleType }}, order_by: {role: asc}) {
    role
    description
    }
  }`;


export const GET_PROJECT_MEMBER_ID = gql`
  query SearchUsers($objects: search_users_for_assigned_roles_args!) {
    search_users_for_assigned_roles(
      args: $objects, order_by:{
        given_name: asc,
        family_name: asc,
        email_id: asc
      }) {
     family_name
     given_name
     email_id
     name
     role
     project_name
     project_id
     user_id
     study_id
   }
  }`;

export const GET_USER_ROLE_PRIVILEGES = gql`
query GetMyPrivileges {
  get_my_privileges {
    privileges
    privilege_scope
    scope_id: project_id
  }
}`;