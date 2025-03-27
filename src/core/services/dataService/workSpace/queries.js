import gql from "graphql-tag"

export const GET_ALL_PROJECTS_STAGES = gql`
query GetProjectStages {
  project_stage {
    name
    description
  }
}`;

export const GET_PROJECT_SELECTED_STUDIES = gql`
  query ProjectSelectedStudies($project_id: Int!) {
  project:view_project(where: {project_id: {_eq: $project_id}}) {
    project_id
    selected_studies
    visibility
  }
  study(order_by: {order_ui: asc}) {
    short_name
    study_id
    name
  }
}
`;

export const GET_RESOURCE_BY_STUDYID = gql`
query GetStudyResourceGroups($study_id: Int!) {
  view_study_groups(where: {_or: [{study_id: {_eq: $study_id}}, {study_id: {_is_null: true}}]}) {
    study_resource_group_id
    name
    tasks: task_list(
      order_by: {task_name: asc},
      where: {
        is_decommisioned: {_eq: false},
        _or: [
          { study_id: { _is_null: true } },  # Include tasks where study_id is NULL
          { study_id: { _eq: $study_id } }  # Include tasks where study_id matches the provided study_id
        ]
      }
    ) {
      task_type
      description
      task_id
      task_name
      study_resource_group_id
      task_name
      study_id
      version
      filter_type
      node_icons
      default_status
      revision
      additional_configuration
      __typename
    }
    __typename
  }
  fn_get_list_of_filters(args: {studyid: $study_id}) {
    filter_type
  }
}`;

export const GET_NODEICON_BY_STUDYID = gql`
query GetAllTaskNodeIcon($study_id: Int!) {
  view_study_groups(where: {_or: [{study_id: {_eq: $study_id}}, {study_id: {_is_null: true}}]}) {
    study_resource_group_id
    name
    tasks: task_list(
      order_by: {task_name: asc},
      where: {
        is_decommisioned: {_eq: false},
        _or: [
          { study_id: { _is_null: true } },  # Include tasks where study_id is NULL
          { study_id: { _eq: $study_id } }  # Include tasks where study_id matches the provided study_id
        ]
      }
    ) {
      task_id
      task_name
      study_resource_group_id
      task_name
      node_icons
      __typename
    }
    __typename
  }
}`;

export const GET_WORKSPACE_DETAIL = gql`
  mutation GetWorkSpaceDetail($projectid:Int!,$studyid:Int!, $version:String!) {
    get_specific_or_latest_workspace_version: get_specific_or_latest_workspace_version_details(args: {projectid: $projectid, studyid: $studyid, version: $version}) {
      workspace_id,
      workspace_jsonb,
      is_published
      project:view_project {
        project_name
        short_name
        project_stations{
          station_name
          station_shortname
        }
      }
      version_num,
      updated_at,
      output_status,
      release_notes,
      is_context_outdated
    }
    allversions: get_workspace_versions(args: {projectid: $projectid, studyid: $studyid}) {
      version_num,
      display_name,
      current_status
      workspace_id
      workspace {
      is_context_outdated
    }
    }
}`

export const GET_TASK_DETAILS = gql`query GetTaskInstanceData($workspace_id: Int!, $task_instance_id: Int!,$task_id:Int!) {
  get_task_instance_data(args: {workspace_id: $workspace_id,task_instance_id: $task_instance_id, task_id: $task_id})
    {
      upgrade_available{
      latest_version
      }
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
    task{
      task_name
      task_id
      ts_version:version
      gs_version:revision
      is_decommisioned
      description
      node_icons
      study_resource_group_id
    }
    task_instance{
      is_recalculation_needed
      node{
        sourcenodeids
      }
    }
  }
  possible_sources: fn_get_sources(args: {workspace_id: $workspace_id, task_id: $task_id, task_instance_id: $task_instance_id}) {
    task_instance_id
    is_circular_ref_node
    node{
      label
      station
    }
    task{
      version
      node_icons
    }
  }
  deleted_sources: fn_get_deleted_source_node(args: {p_workspace_id: $workspace_id, p_task_instance_id: $task_instance_id}) {
    source_node_ids
    target_node_id
  }
}`

export const GET_EDIT_TASK_DETAILS = gql`query GetParameterList($source_taskid: Int!, $source_taskinstanceid: Int!, $workSpaceId: Int!, $value_type: String!, $option_code: String!, $target_node_id: Int!, $source_node_ids: _int4 ) {
    fn_check_circular_reference(args: {new_source_node_id: $source_node_ids, target_node_id: $target_node_id, workspaceid: $workSpaceId}) {
    workspace_id
  }
  fn_get_param_list_for_data_binding(args: {source_taskid: $source_taskid, source_taskinstanceid: $source_taskinstanceid, workspaceid: $workSpaceId, option_code: $option_code}, where: {value_type: {_eq: $value_type}}, order_by: {origin: asc}) {
    origin
    param_key
    param_path
    group_order
    unique_display_name
    disp_name: display_name
    description
    value_type
    param_order
    is_enabled
    value
    guiunit
    is_binding
    is_formula_generated
    is_vector_generated
    prop_obj
  }
}
`

export const GET_TASK_DETAILS_OUTPUT = gql`query GetTaskInstanceData(
     $objects: get_task_instance_data_args!)
    {
     get_task_instance_data(args: $objects)
    {
      in_data_model
      out_data_model
     in_jsonb
     out_jsonb
     current_status
    prev_execution_out_jsonb
    prev_execution_status
    additional_configuration
    task_instance{
      is_recalculation_needed
    }
    out_data_model
     in_metadata
     is_vector_validation
     upgrade_available{
      latest_version
      }
     task{
      task_id
      ts_version:version
      gs_version:revision
      }
     }
  }`

export const GET_ALL_PROJECT_ID = gql`
query GetProjectIds {
  project:view_project {
    project_id
  }
}`;

export const GET_PROJECT_NAME = gql`
query GetProjectNames($project_id: Int!) {
  project:view_project(where: {project_id: {_eq: $project_id}}) {
    project_name
    short_name
    status
    visibility:project_status
    project_stage {
      name
      fore_color
      background_color
      __typename
    }
    stage
    __typename
    selected_studies
  }
  study {
    name
    short_name
    study_id
    description
    __typename

  }
}`

export const GET_SPECIFIC_INTEGRATOR = gql`
query GetIntegrators($workspaceid: Int!, $sourcestudyid: Int!) {
  fn_list_of_available_study_integrator(args: {workspaceid: $workspaceid, sourcestudyid: $sourcestudyid}) {
    study_name
    study_id
    version_num
    is_latest
    release_notes
    already_pulled
    output_status
  }
}`

export const GET_INTEGRATOR_DATA = gql`
query GetIntegratorColumnList($aggregatorTaskInstanceId: Int, $workspaceId: Int!, $aggregatorTableId: Int!, $value_type: String!) {
          fn_get_param_list_for_aggregator(args: {source_aggregatorinstanceid: $aggregatorTaskInstanceId, source_aggregatortableid: $aggregatorTableId, source_workspaceid: $workspaceId}, where: {value_type: {_eq: $value_type}}) {
            column_id
            guiunit
            param_id
            param_source_display_name
            param_target_display_name
            value
            cell_key
            column_source_display_name
            value_type
        }
}`

export const PREDEFINED_LIPL_SIPL_LIST = gql`
query GetPredefineLiplExpression($task_id:Int!) {
  predefined_expression(where: {task_id: {_eq: $task_id}})
  {
    param_name
    expression_val
  }
}`

export const CHECK_DEVIATION = gql`
query IsLocalDataOutdated($workspace_id: Int!) {
  fn_check_study_stage_outdated(args: {workspaceid: $workspace_id}) {
    is_study_outdated
  }
}`

export const GET_PREDEFINED_VARIABLES = gql`query GetPredefineVariables($workspaceid:Int!,$taskinstanceid: Int) {
  predefined_variables: fn_get_predefined_variables_auto_binding(args:
    {workspaceid:$workspaceid,taskinstanceid: $taskinstanceid},distinct_on:variable) {
      variable
      Predefined_variable_record:Predefined_variable_records{
       task_id
       origin
       param_key
       path
    }
    origin
    param_key
    path
    source_node_id
    source_value
    source_unit
  }
  master_list_variables: fn_get_predefined_master_list {
    variable
    __typename
  }
}`

export const GETTEMPLATE = gql`query Get_Predefined_Templates($studyid: Int!, $projectid: Int!) {
  fn_get_predefined_templates(args: {studyid: $studyid, projectid: $projectid}, order_by: {template_name: asc, is_public_template: desc}) {
    template_id
    template_name
    template_desc
    study_id
    is_public_template
    is_deleted
    is_compatible
    template_visibility_request_status
    new_visibility_status
    email_id
    full_name
    status
    created_by
  }
}
`

export const GETNODENAME = gql`query GetSavedNodesDetails($workspaceId: Int!, $projectId: Int!) {
  fn_get_saved_nodes_details(args: {workspaceid: $workspaceId}) {
    task_instance_id
    node_name
    execution_status
    task_id
    task {
      additional_configuration
    }
  }
  project:view_project(where: {project_id: {_eq: $projectId}}) {
    project_name
  }
}`

export const GET_AGGREGATOR_NODE = gql`query GetAggregatorNodeList($workspaceid: Int!) {
  fn_get_aggregator_node_details(args: {workspaceid: $workspaceid}) {
    aggregator_instance_id
    aggregator_instance_status
    aggregator_node_name
    aggregator_table_id
  }
}`

export const WORKSPACE_BINDING_SOURCES = gql`query get_workspace_binding_sources($workspaceid: Int!  , $p_target_task_instance_id: Int! ) {
  fn_get_workspace_binding_sources(args: {p_workspace_id: $workspaceid p_target_task_instance_id: $p_target_task_instance_id}) {
    node_id
    node_label
    node_status
    node_type
    station_name
    workspace_id
    task_id
    table_id
    aggregator_instance_id
    task {
      node_icons,
      version
    }
  }
}`

export const GET_MAPPING_PARAMETERS = gql`query GetListMappingParameter($workspaceid:Int!,$taskinstanceid:Int!,$sourcetaskinstances:jsonb!)
{
  fn_get_list_mapping_parameter(args: {workspaceid: $workspaceid, taskinstanceid:$taskinstanceid, source_task_instances:$sourcetaskinstances }) {
    mappings
    non_applied_mappings
    target_task_instance_id
    workspace_id
  }
}`

export const GET_AUTOBIND_SOURCES = gql`query GetAutoBindSources($p_workspace_id: Int!, $p_target_node_id: Int!) {
  fn_get_auto_bind_sources(
    args: {p_target_node_id: $p_target_node_id, p_workspace_id: $p_workspace_id}
  ) {
    source_type
    source_node_name
    source_node_id
    source_current_status
    columns
    groups,
    task{
      version
      node_icons
    }
  }
}`

export const GET_AGGREGATOR_DATA = gql`
query get_aggregator_table_instance_data($workspaceid: Int!, $aggregatorinstanceid: Int, $aggregatortableid: Int!, $p_station_name: String) {
  get_aggregator_table_instance_data(args: {aggregatorinstanceid: $aggregatorinstanceid, workspaceid: $workspaceid, aggregatortableid: $aggregatortableid, p_station_name: $p_station_name}) {
    gator_type
    gator_type
    aggregator_table_id
    aggregator_data_model

    station_id
    station_name
    station_short_name
    study_id
    study_name

    aggregator_data_model
    aggregator_instance_data
    aggregator_instance_metadata
    aggregator_instance_status

    publish_ts
    publish_release_notes
    publish_type

    pulled_workspace_version
    pulled_status
    additional_configuration
    is_published_outdated
    published_workspace {
      is_context_outdated
      major_version
      version_num
    }
  }
  upgrade_table_agg : view_aggregator_node_upgrade(where: {workspace_id: {_eq: $workspaceid}, aggregator_table_id: {_eq: $aggregatortableid}}) {
    latest_version
  }
}
`

export const GET_ALL_STAGES = gql`
query GetProjectStages {
  project_stages(order_by: {stage_id: asc}) {
    name
    background_color
    fore_color
  }
}`

export const GET_PUBLISHED_STUDIES = gql`
query PublishedStudies($projectId: Int!) {
  view_published_data(distinct_on: study_name, where: {is_current_published: {_eq: true}, project_id: {_eq: $projectId}}, order_by: {study_name: desc}) {
    study_name
    version_num
    output_status
    release_notes
  }
}
`

export const GET_PARAMETER_DATA_TYPE = gql`
query GetUnitParameterListWithUnit {
  UnitParameterList:fn_get_unit_parameter_list {
    unit
  }
  DataType:parameter_data_type{
    data_type
  }
}`

export const COMPARE_WORKSPACE_PROJECT_CONTEXT = gql`
query CompareWorkspaceProjectContext($workspaceid:Int!,$projectid:Int!) {
  compare_workspace_project_context(args: {workspaceid: $workspaceid, projectid: $projectid}) {
    compare_context
  }
}`

export const GET_MODIFIED_STATUS = gql`
  query GetModifiedStatus($aggregatorInstanceId: Int) {
    aggregator_instance(where: {aggregator_instance_id: {_eq: $aggregatorInstanceId}}) {
      aggregator_instance_id
      updated_data_model
    }
  }
`;
export const GET_LAST_AUDIT_SEEN = gql`
query GetLastAuditSeenTaskInstance($workspaceId: Int!, $taskInstanceId: Int!) {
  task_instance_audit_seen(where: {workspace_id: {_eq: $workspaceId}, task_instance_id: {_eq: $taskInstanceId}}) {
    last_audit_id_seen
  }
}`

export const GET_LAST_AGG_AUDIT_SEEN = gql`
  query GetLastAuditSeenAggregator(
    $workspaceId: Int!
    $aggregator_instance_id: Int!
  ) {
    aggregator_instance_audit_seen(
      where: {
        workspace_id: { _eq: $workspaceId }
        aggregator_instance_id: { _eq: $aggregator_instance_id }
      }
    ) {
      last_audit_id_seen
    }
  }
`;

export const GET_LAST_CANVAS_SEEN = gql`
query GetLastAuditSeenCanvas($workspaceId: Int!) {
  workspace_audit_seen(where: {workspace_id: {_eq: $workspaceId}}) {
    last_audit_id_seen
  }
}`;

export const GET_TASK_LIST = gql`query GetWorkspaceTasks($p_workspace_id: Int!, $p_task_id: Int!, $p_task_instance_id: Int!) {
  get_workspace_tasks(args: { p_workspace_id: $p_workspace_id, p_task_id: $p_task_id, p_task_instance_id: $p_task_instance_id }) {
    workspace_id
    task_name
    tasks
  }
}`;

export const GET_SOURCE_NODE_IDS = gql`query GetSelectedSourceIds($workspace_id: Int!, $task_instance_id: Int!) {
  view_node_data(where: {workspace_id: {_eq: $workspace_id}, task_instance_id: {_eq: $task_instance_id}}) {
    sourcenodeids
  }
}`;

export const GET_NODE_SELECTOR_BINDING_OPTIONS = gql`query fn_get_node_selector_binding_options($p_workspace_id: Int!,$p_option_code: String!, $p_target_task_instance_id: Int!, $p_node_selector_filter: String!){
  nodeOptions: fn_get_node_selector_binding_options(args: {p_workspace_id: $p_workspace_id,p_option_code: $p_option_code p_target_task_instance_id: $p_target_task_instance_id, p_node_selector_filter: $p_node_selector_filter}){
    node_id
    node_label
    node_status
    node_type
    station_name
    param_for_data_binding
    is_circular_ref_node
  }
}`;

export const GET_MAPPING_PARAMETERS_LIST = gql `
query GetListMappingParameter($workspaceid: Int!, $target: jsonb!, $sources: jsonb!, $source_node_ids: _int4, $p_target_node_id: Int!, $submap_id: Int) {
  fn_check_circular_reference(args: {new_source_node_id: $source_node_ids, target_node_id: $p_target_node_id, workspaceid: $workspaceid}) {
    workspace_id
  }
  fn_get_node_parameter_list_mapping(args: {workspaceid: $workspaceid, sources_json: $sources, target: $target, param_submapid: $submap_id}) {
    mappings
    non_applied_mappings
    target_task_instance_id
    workspace_id
  }
}`;

export const GET_SUBMAPS_LIST = gql `
query GetAutobindSubmapList($workspaceId: Int!, $sourcesJson: jsonb!, $targetJson: jsonb!) {
  fn_get_autobind_submap_list(args: {
    in_workspace_id: $workspaceId,
    in_sources_json: $sourcesJson,
    in_target_json: $targetJson}
  ) {
    default_submap_id
    submaps
  }
}`;

export const GET_MMNT_TASK_INSTANCE_METADATA = gql`query GetMmntTaskInstanceMetadata($workspace_id: Int!, $task_instance_id: Int!) {
  get_mmnt_task_instance_metadata(args: {p_workspace_id: $workspace_id, p_task_instance_id: $task_instance_id}) {
    source_node_ids
    param_names
    tasktype
  }
}`;

export const NODE_UPGRADE_DATA = gql`query GetNodeUpgradeData($workspaceId: Int!) {
  fn_get_node_upgrades(args: {p_workspace_id: $workspaceId}) {
    New:new_tables
    Discontinued:discontinue_tables
    Upgrades:upgrades
  }
}`;
