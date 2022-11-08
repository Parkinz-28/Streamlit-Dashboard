import gql from "graphql-tag";

export const GET_COMPUTING_STATE = gql`
  query GetResourceStates {
    task_status {
      task_status
    }
}`;

export const GET_OPERATING_SYSTEM = gql`
  query GetOperatingSystemList {
    platform_type {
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
query GetDataModels($status: task_status_enum!, $studyResourceGroupId: Int!) {
  data_model(where: { status: { _eq: $status }, _and: { study_resource_group_id: { _eq: $studyResourceGroupId } } }, order_by: { data_model_name: asc }) {
    data_model_id
    data_model_name
  }
}`;

