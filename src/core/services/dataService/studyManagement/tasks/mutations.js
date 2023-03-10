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