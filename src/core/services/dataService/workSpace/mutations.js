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