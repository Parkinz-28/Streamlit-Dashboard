import gql from "graphql-tag";

export const GET_ALL_PROPERTIES = gql`
  query MyQuery {
    property_type(order_by: { property_type: asc }) {
      property_type
    }
  }
`;
export const GET_ALL_STUDY = gql`
  query GetAllStudies {
    study(order_by: { order_ui: asc }) {
      study_id
      name
      short_name
      description
    }
  }
`;
export const GET_STUDY_GROUPS = gql`
  query GetStudyResourceGroups($study_id: Int) {
    study_resource_group(
      where: { study_id: { _eq: $study_id } }
      order_by: { created_at: asc }
    ) {
      name
      description
      study_resource_group_id
    }
  }
`;

export const GET_STUDY_GROUPS_RESOURCES = gql`
  query SearchResources(
    $objects: search_tasks_args!
    $studyResourceGroupId: Int!
  ) {
    search_tasks(
      args: $objects
      where: { study_resource_group_id: { _eq: $studyResourceGroupId } }
      order_by: { resource_name: asc }
    ) {
      resource_name
      resource_id
      status
      study_resource_group_id
      tags {
        entity_id
        entity_type
        name
        value
      }
      task_type
      workspace_id
      description
      reference
    }
  }
`;

export const GET_COMPUTING_TASK = gql`
  query GetComputingTask($id: Int!) {
    task_by_pk(task_id: $id) {
      task_id
      task_name
      task_status
      task_type
      description
      computing_executable_filepath
      computing_platform_type
      computing_app_type
      input_data_model {
        data_model_id
        data_model_name
        description
      }
      is_multi_input
      output_data_model {
        data_model_id
        data_model_name
        description
      }
      is_multi_output
      computing_timeout
      computing_timeout_unit
    }
  }
`;

export const ALL_TEMPLATE_DATA = gql`
  query GetPredefinedTemplate {
  view_predefined_templates_management(
      where: { is_deleted: {_eq: false } }
    )  {
    template_id
    template_name
    template_desc
    study_id
    is_public_template
    status
    email_id
    full_name
    new_visibility_status
    template_visibility_request_status
    created_by
    updated_at
  }
  study(order_by: {order_ui: asc}) {
    study_id
    short_name
    name
  }
}
`;

export const GET_GROUPS = gql`
  query GetGroups($studyId: Int!) {
    view_study_groups(
      order_by: { study_resource_group_id: asc }
      where: {_or: [{ study_id: { _eq: $studyId } }, { study_id: { _is_null: true } }]}
    ) {
      name
      study_resource_group_id
    }
  }
`;

export const GET_CONFIGURATION_TYPES = gql`
  query GetConfigurations {
    configuration_station(order_by: {configuration_type: asc}, distinct_on: configuration_type) {
      configuration_type
    }
  }`

export const GET_GROUPS_AND_TASKS = gql`
  query GetStudyResourceGroupsTasks($studyId: Int!) {
    view_study_groups(
      where: {
        _or: [{ study_id: { _eq: $studyId } }, { study_id: { _is_null: true } }]
      }
    ) {
      study_resource_group_id
      name
      study_id
      order_by
      tasks: task_list(
        order_by: { task_name: asc }
        where: {
          _or: [
            { study_id: { _is_null: false } }
            { study_id: { _eq: $studyId } }
          ]
        }
      ) {
        task_type
        description
        task_id
        task_name
        study_resource_group_id
        task_name
        study_id
        version
        filter_type
        node_icons
        is_decommisioned
        revision
        task_metadata
      }
    }
  }
`;