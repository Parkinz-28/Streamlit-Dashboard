import gql from "graphql-tag";

export const GET_COMPUTING_STATE = gql`
  query GetResourceStates {
    task_status {
      task_status
    }
}`;

export const GET_OPERATING_SYSTEM = gql`
  query GetOperatingSystemList {
    platform_type(order_by: { platform_type: asc }) {
      platform_type
    }
}`;

export const GET_APPLICATION_TYPE = gql`
query GetApplicationType {
  computing_app_type(order_by: { computing_app_type: asc }) {
    computing_app_type
  }
}`;

export const GET_DATA_MODEL = gql`
query GetDataModels($status: task_status_enum!, $studyId: Int!) {
  data_model(where: {status: {_eq: $status}, _and: {study_id: {_eq: $studyId}}}) {
    data_model_id
    data_model_name
  }
}`;
