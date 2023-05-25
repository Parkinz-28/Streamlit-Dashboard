import gql from "graphql-tag";

export const GET_NODE_STATUS_ID = gql`
     subscription GetTaskInstanceExecutionStatus($workspace_id: Int!, $task_instance_id: Int!) {
          task_instance_execution(where: {_and: {task_instance_id: {_eq: $task_instance_id}, workspace_id: {_eq: $workspace_id}}}, limit: 1, order_by: {attempt_num: desc}) {
          execution_status,
          task_instance_id
     }
}`;

export const GET_INTEGRATOR_SUBSCRIPTION_DATA = gql`
     subscription GetIntegrators($workspaceid: Int!) {
          fn_list_of_available_study_integrator(args: {workspaceid: $workspaceid}) {
               study_name
               study_id
               version_num
               is_latest
               release_notes
               already_pulled
               output_status
          }
}`