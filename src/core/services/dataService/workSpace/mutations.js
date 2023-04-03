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

// export const SAVE_DRAFT_DATA = gql`
//   mutation UpdateTaskInstanceInputJson($task_instance_id: Int!, $workspace_id: Int!, $inputjsonbui: jsonb) {
//     update_task_instance_execution(_set: {input_jsonb_ui: $inputjsonbui},
//       where: {_and: {task_instance_id: {_eq: $task_instance_id}, execution_status: {_eq: Draft}}, workspace_id: {_eq: $workspace_id}}) {
//       returning {
//         execution_id
//         last_execution_status:execution_status 
//       }
//     }
// }`

export const SAVE_DRAFT_DATA = gql`
  mutation SaveDraft($workspace_id:Int!,$task_instance_id:Int!,$inputjsonbui:jsonb)
  {
    fn_save_draft(args:{workspaceid:$workspace_id,
      taskinstanceid:$task_instance_id,inputjsonbui:$inputjsonbui})
    {
      last_execution_status
      in_jsonb
      out_jsonb
      is_vector_validation
    }
}`

export const SAVE_DRAFT_NEW_CALCULATION = gql`
  mutation NewCalculation($workspace_id : Int!,$task_instance_id:Int! )
  {
  fn_new_calculation(args:{workspaceid:$workspace_id,taskinstanceid:$task_instance_id})
  {
    task_instance_id,
    last_execution_status,
    in_jsonb
    out_jsonb
    is_vector_validation
  }
}`