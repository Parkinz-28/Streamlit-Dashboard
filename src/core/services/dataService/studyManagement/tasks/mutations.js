import gql from "graphql-tag";

export const CREATE_COMPUTING_TASK = gql`
mutation CreateComputingTask($object: task_insert_input!) {
  insert_task_one(object: $object) {
    task_name
    task_id
  }
}`;