import gql from "graphql-tag";

export const GET_NODE_STATUS_ID = gql`
  subscription GetTaskInstanceExecutionStatus($workspace_id: Int!) {
  task_instance_execution:view_node_data(where: {workspace_id: {_eq: $workspace_id}}) {
    workspace_id
    task_instance_id
    task_instance {
      is_recalculation_needed
      invalid {
        task_instance_id
        workspace_id
        type
      }
    }
    latest_execution {
      execution_status
    }
  }
}
`;

export const GET_INTEGRATOR_SUBSCRIPTION_DATA = gql`
subscription get_aggregator_table_instance_data($workspaceid: Int!, $aggregatorinstanceid: Int, $aggregatortableid: Int!, $p_station_name: String, $node_id: Int) {
  get_aggregator_table_instance_data(
    args: {aggregatorinstanceid: $aggregatorinstanceid, workspaceid: $workspaceid, aggregatortableid: $aggregatortableid, p_station_name: $p_station_name, p_node_id:$node_id}
  ) {
    pulled_status,
    aggregator_table_id
    invalid_gator{
      workspace_id
      gator_table_node_id
    }
  }
}`;

 export const UPDATE_TIME_SUBSCRIPTION = gql`subscription GetWorkspaceLastUpdatedAt($workspace_id: Int!) {
  workspace: all_workspace_data(where: {workspace_id: {_eq: $workspace_id}}) {
    updated_at
    updated_by
    any_changes
    updated_by_user{
      email_id
      family_name
      given_name
    }
    invalid_task_nodes(where: {type: {_eq: "duplicate"}}) {
      workspace_id
    }
    workspace_updated_at{
      updated_at
    }
  }
}`

export const CONTEXT_UPDATE_STATUS = gql`
subscription GetWorkspaceOutdatedStatus($workspaceId: Int!) {
  workspace(where: {workspace_id: {_eq: $workspaceId}}) {
    is_context_outdated
    publish_ts
    workspace_context
  }
}
`
export const GET_UPDATED_BANNER_SETTINGS = gql`
subscription GetBanner {
  banner(where: {end_datetime: {_gt: "NOW()"}, start_datetime: {_lt: "NOW()"}, is_active: {_eq: true}}) {
    banner_text
    banner_type
    is_active
  }
}`;

export const GET_CONTROL_PERMISSIONS = gql`subscription GetUIPermissions($projectid: Int) {
  fn_get_ui_permissions(args: {projectid: $projectid}) {
    app_role
    project_role
    permissions_jsonb
  }
}`;

export const GET_EDGES = gql`
subscription GetWorkspaceEdges($workspace_id: Int!) {
  workspace: workspace_by_pk(workspace_id: $workspace_id) {
    edges: workspace_jsonb(path: "edges")
  }
}
`;

export const TASK_UPGRADE_PROGRESS = gql `subscription TaskUpgradeProgress($workspaceId: Int!) {
  fn_batch_upgrade_progress(args: {workspaceid: $workspaceId}) {
    progress
    workspace_upgrade_id
  }
}`;

export const GET_DELETED_SOURCES_TASK = gql `subscription GetDeletedSources($workspace_id: Int!) {
  deleted_sources: fn_get_deleted_source_node(args: {p_workspace_id: $workspace_id}) {
    source_node_ids,
    target_node_id
  }
}`;
