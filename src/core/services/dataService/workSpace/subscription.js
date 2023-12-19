import gql from "graphql-tag";

export const GET_NODE_STATUS_ID = gql`
     subscription GetTaskInstanceExecutionStatus($workspace_id: Int!, $task_instance_id: Int!) {
          task_instance_execution(where: {_and: {task_instance_id: {_eq: $task_instance_id}, workspace_id: {_eq: $workspace_id}}}, limit: 1, order_by: {attempt_num: desc}) {
          execution_status,
          task_instance_id
     }
}`;

export const GET_INTEGRATOR_SUBSCRIPTION_DATA = gql`
subscription GetIntegratorData($sourcestudyid:Int!,$targetworkspaceid:Int! ) {
     get_integrator_instance_data(args: {sourcestudyid: $sourcestudyid, targetworkspaceid: $targetworkspaceid}) {
       current_status
     }
   }`;

 export const UPDATE_TIME_SUBSCRIPTION = gql`subscription GetWorkspaceLastUpdatedAt($workspace_id: Int!) {
  workspace: all_workspace_data(where: {workspace_id: {_eq: $workspace_id}}) {
    updated_at
    updated_by
    updated_by_user{
      email_id
      family_name
      given_name
    }
    workspace_updated_at{
      updated_at
    }
  }
}`