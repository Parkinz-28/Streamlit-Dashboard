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

export const CREATE_FILE_TASK_DATAMODEL = gql`
mutation CreateFileTaskDataModal($sourceNodeIds: _int4, $workspaceid: Int!, $taskInstanceId: Int!, $taskId: Int!, $isEdit: Boolean!) {
  fn_create_file_task_datamodel(args: {p_source_node_ids: $sourceNodeIds, p_workspace_id: $workspaceid, p_task_instance_id: $taskInstanceId, p_task_id: $taskId, is_edit: $isEdit}) {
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