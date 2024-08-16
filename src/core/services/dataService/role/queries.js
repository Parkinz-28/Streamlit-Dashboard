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

export const GET_USER_ROLE_PRIVILEGES = gql`
query GetMyPrivileges {
  get_my_privileges {
    privileges
    privilege_scope
    scope_id: project_id
  }
}`;