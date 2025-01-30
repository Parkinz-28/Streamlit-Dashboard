import gql from "graphql-tag";

export const CREATE_COMPUTING_TASK = gql`
mutation CreateComputingTask($object: task_insert_input!) {
  insert_task_one(object: $object) {
    task_name
    task_id
  }
}`;

export const UPDATE_COMPUTING_TASK = gql`
mutation UpdateComputingTask($taskId: Int!, $object: task_set_input!, $taggedData: [tagged_insert_input!]!) {
 
  delete_tagged(where: {_and: {entity_type: {_eq: TASK}, entity_id: {_eq: $taskId}}}) 
    {
    affected_rows
  	}
  
  update_task(where: {task_id: {_eq: $taskId}}, _set: $object) 
  	{
    affected_rows
    }
    
  insert_tagged(objects: $taggedData)
    {
    affected_rows
    }
}`;

export const DELETE_COMPUTING_TASK = gql`
mutation DeleteTask($taskId: Int!) {
  delete_task(where: { task_id: { _eq: $taskId } }) {
    affected_rows
  }
}`;

export const UPDATE_FILE_SOURCES = gql`
mutation UpdateFileSources($sourceNodeIds: _int4, $workspaceid: Int!, $taskInstanceId: Int!, $taskId: Int!) {
  fn_update_file_sources(args: {p_source_node_ids: $sourceNodeIds, p_workspace_id: $workspaceid, p_task_instance_id: $taskInstanceId, p_task_id: $taskId}) {
    workspace_id
    task_instance_id
    task_id
    in_data_model
    out_data_model
    current_status
    updated_at
    prev_execution_out_jsonb
    prev_execution_status
    in_jsonb
    out_jsonb
    in_metadata
    default_value
    is_vector_validation
    additional_configuration
    task_instance {
      node {
        sourcenodeids
      }
    }
    task {
      task_id
      ts_version:version
      gs_version:revision
    }
  }
}`;

export const UPDATE_COMPUTING_TASK_DECOMMISSIONED_STATUS = gql`
mutation UpdateComputingTask($taskId: Int!, $object: task_set_input!) {
  update_task(where: {task_id: {_eq: $taskId}}, _set: $object) 
  	{
    affected_rows
    } 
}`;

export const CREATE_NEW_TASK = gql`
mutation CreateNewTask(
  $in_executable_type: String!,
  $in_computing_executable_filepath: String!,
  $in_input_data_model_name: String!,
  $in_output_data_model_name: String!,
  $in_revision: String!,
  $in_study_short_name: String!,
  $in_study_resource_group_name: String!,
  $in_task_description: String!,
  $in_task_name: String!,
  $in_task_version: String!,
  $in_task_configuration: String!,
  $in_task_enviromment: String!,
  $input_data_model_jsonb: jsonb!,
  $output_data_model_jsonb: jsonb!
) {
  create_new_task(
    args: {
      in_executable_type: $in_executable_type,
      in_computing_executable_filepath: $in_computing_executable_filepath,
      in_input_data_model_name: $in_input_data_model_name,
      in_output_data_model_name: $in_output_data_model_name,
      in_revision: $in_revision,
      in_study_short_name: $in_study_short_name,
      in_study_resource_group_name: $in_study_resource_group_name,
      in_task_description: $in_task_description,
      in_task_name: $in_task_name,
      in_task_version: $in_task_version,
      in_task_configuration:$in_task_configuration,
      in_task_enviromment: $in_task_enviromment,
      input_data_model_jsonb: $input_data_model_jsonb,
      output_data_model_jsonb: $output_data_model_jsonb
    }
  ) {
    task_id
  }
}`;