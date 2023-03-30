import { gql } from "@apollo/client";

export const CREATE_WORKSPACE = gql`
mutation CreateWorkSpace($objects:[workspace_insert_input!]!)
{
  insert_workspace(objects:$objects)
  {
    returning{
      workspace_id
    }
  }
}`;


export const UPDATE_WORKSPACE = gql`mutation UpdateWorkSpaceJSON($workspaceid : Int!,$workspacejson:jsonb) {
    update_workspace(where: {workspace_id:{_eq:$workspaceid}},
    _set:{workspace_jsonb: $workspacejson}
    )
    {
      returning{
        workspace_id
      }
    }
  }`;
  export const REQUEST_CANCELLATION = gql`
mutation Request_Cancellation($workspaceid: Int!, $taskinstanceid: Int!) {
  fn_request_cancellation(args: {workspaceid: $workspaceid, taskinstanceid: $taskinstanceid}) {
    execution_id
    execution_status
  }
}`

export const SAVE_DRAFT_DATA = gql`
  mutation UpdateTaskInstanceInputJson($task_instance_id: Int!, $workspace_id: Int!, $inputjsonbui: jsonb) {
    update_task_instance_execution(_set: {input_jsonb_ui: $inputjsonbui},
      where: {_and: {task_instance_id: {_eq: $task_instance_id}, execution_status: {_eq: Draft}}, workspace_id: {_eq: $workspace_id}}) {
      returning {
        execution_id
      }
    }
}`