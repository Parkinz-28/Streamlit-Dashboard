import { gql } from "@apollo/client";

export const CREATE_WORKSPACE = gql`
mutation CreateWorkSpace($objects:[workspace_insert_input!]!)
{
  insert_workspace(objects:$objects)
  {
    returning{
      workspace_id
      version_num
    }
  }
}`;


export const UPDATE_WORKSPACE = gql`mutation SaveWorkspaceDetail($workspaceid: Int!, $workspacejson: jsonb!,$client_updated_at: String!) {
fun_insert_task_instance(args: {workspaceid: $workspaceid, workspacejsonb: $workspacejson,client_updated_at: $client_updated_at})
  {
    workspace_id
    workspace_jsonb
    is_outdated
    updated_at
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
mutation fn_save_draft($workspace_id: Int!, $task_instance_id: Int!, $updated_input_data_model: jsonb, $inputjsonbui: jsonb!,$input_metadata:jsonb!, $client_updated_at: String!) {
  get_task_instance_data: fn_save_draft(args: {workspaceid: $workspace_id, taskinstanceid: $task_instance_id,
    inputjsonbui: $inputjsonbui,updated_input_data_model: $updated_input_data_model,inputmetadata:$input_metadata, client_updated_at: $client_updated_at}) {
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
      default_value
      in_metadata
      default_value
      is_vector_validation
      upgrade_available{
        latest_version
       }
      additional_configuration
      task{
        task_id
        ts_version:version
        gs_version:revision
        }
    }
  }`


export const SAVE_DRAFT_NEW_CALCULATION = gql`
  mutation NewCalculation($workspace_id : Int!,$task_instance_id:Int!, $client_updated_at: String! )
  {
  fn_new_calculation(args:{workspaceid:$workspace_id,taskinstanceid:$task_instance_id, client_updated_at: $client_updated_at})
  {
    workspace_id
    task_instance_id
    task_id
    in_data_model
    out_data_model
    current_status
    prev_execution_out_jsonb
    prev_execution_status
    in_jsonb
    out_jsonb
    in_metadata
    default_value
    is_vector_validation
    upgrade_available{
    latest_version
    }
    additional_configuration
    is_outdated
    updated_at
    task{
      task_id
      ts_version:version
      gs_version:revision
      }
  }
}`

export const DISCARD_DRAFT_CHANGES = gql`
mutation DiscardDraft($workspace_id : Int!,$task_instance_id:Int!)
{
get_task_instance_data: fn_discard_draft(args:{p_workspace_id:$workspace_id,p_task_instance_id:$task_instance_id})
{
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
      upgrade_available{
       latest_version
      }
      additional_configuration
      task{
        task_id
        ts_version:version
        gs_version:revision
        }
}
}`

export const CREATE_NEW_VERSION = gql`
mutation CreateNewVersion ($option_code:String!, $workspace_id : Int!){
  fn_create_new_study_version(args: {option_code: $option_code, workspaceid: $workspace_id}) {
    workspace_id
    version_num
  }
}`

export const CREATE_NEW_STUDY_VERSION = gql`
mutation Create_New_Study_Version ($projectid: Int!, $studyid: Int!, $option_code: String!, $workspaceid: Int, $templateid: Int, $sourcestudyid: Int , $version_notes: String ) 
{
  fn_create_new_study_version(args: {projectid: $projectid, studyid: $studyid, option_code: $option_code, workspaceid: $workspaceid, templateid: $templateid, sourcestudyid: $sourcestudyid , version_notes: $version_notes}) 
  {
    workspace_id
    project_id   
    study_id
    template_id
    version_num
    major_version
    minor_version
    source_major_version
    source_minor_version
    version_description
    workspace_jsonb
    created_by
    created_at
    updated_by
    updated_at
  }
}`

export const COPY_DATA_MASTER_TO_LOCAL = gql`
mutation CopyDataFromMasterToLocal($p_target_workspace_id: Int!, $p_source_study_id: _int4!) {
  fn_copy_from_master_local_wrapper(args: {p_target_workspace_id: $p_target_workspace_id, p_source_study_id: $p_source_study_id}) {
    source_workspace_id
    target_workspace_id
  }
}
`
export const PUBLISH_AGGREGATOR = gql`
mutation PublishAggregator($outputstatus:String!,
  $workspace_id:Int!, $releasenotes:String!) {
 fn_publish_study(args: {
  outputstatus: $outputstatus,
  releasenotes: $releasenotes,
  workspaceid: $workspace_id,
}) {
   study_id
   workspace_id
   version_num
   is_published
   output_status
   release_notes
   }
}`

export const DELETE_VERSION = gql `
mutation DeleteUnpublishedVersion($workspace_id : Int!)
{
fn_delete_unpublished_version(args:{workspaceid:$workspace_id})
{
  is_version_deleted   
}
}`

export const SAVE_CANVAS_AS_TEMPLATE = gql `
mutation Save_Canvas_As_Template ($workspaceid: Int!, $templatename: String!, $templatedesc: String, $ispublic: Boolean) 
{
  fn_save_canvas_as_template(args: {workspaceid: $workspaceid, templatename: $templatename, templatedesc: $templatedesc, ispublic: $ispublic}) 
  {
    template_name
	template_desc
	study_id
	is_public_template
	created_by
	created_at
  }
}
`

export const UPDATE_TIMESTAMP = gql`mutation UpdateWorkspaceTimestamp($workspaceid:Int!) {
  update_workspace(where: {workspace_id: {_eq: $workspaceid}}, _set: {updated_at: "NOW()"}) {
    returning {
      updated_at
    }
  }
}`

export const SAVE_AGGREGATOR_DATA = gql`
  mutation SaveAggregatorData(
    $workspaceid: Int!
    $aggregatorinstancemetadata: jsonb!
    $aggregatorinstanceid: Int!
    $aggregatorinstancedata: jsonb!
    $aggregatorupdatedatamodel: jsonb
  ) {
    fn_update_aggregator_instance_data(
      args: {
        aggregatorinstancedata: $aggregatorinstancedata
        aggregatorinstanceid: $aggregatorinstanceid
        aggregatorinstancemetadata: $aggregatorinstancemetadata
        workspaceid: $workspaceid
        aggregatorupdatedatamodel:$aggregatorupdatedatamodel
      }
    ) {
      aggregator_instance_status
    }
  }
`;

export const MARK_AS_COMPLETED = gql`mutation fn_mark_as_completed($workspace_id: Int!, $task_instance_id: Int!, $updated_input_data_model: jsonb!, $inputjsonbui: jsonb!, $input_metadata: jsonb!, $mark_complete: Boolean!) {
  get_task_instance_data: fn_mark_as_completed(
    args: {workspaceid: $workspace_id, taskinstanceid: $task_instance_id, updated_input_data_model: $updated_input_data_model,inputjsonbui: $inputjsonbui, inputmetadata: $input_metadata, mark_complete: $mark_complete}
  ) {
    current_status
    prev_execution_out_jsonb
    prev_execution_status
    in_jsonb
    out_jsonb
    in_metadata
    is_vector_validation
    updated_at
    __typename
  }
}
`
export const DELETE_TEMP = gql`mutation DeleteTemplate($template_id: Int!) {
  update_predefined_template(where: {template_id: {_eq: $template_id}}, _set: {is_deleted: true}) {
    affected_rows
  }
}
`
export const EDIT_TEMPLATE = gql`mutation EditPredefinedTemplate($studyId: Int!,$templateId: Int!,$templateName: String!, $templateDesc: String!, $isPublic: Boolean!, $isRequestApprove: String!) {
  fn_check_template_name_exists(args: {ispublic: $isPublic, 
    studyid: $studyId, templateid: $templateId, templatename: $templateName}
  ){
    template_id
  }
  fn_update_template(args: {ispublic: $isPublic, studyid: $studyId, templatedesc: $templateDesc, templateid: $templateId, templatename: $templateName,isrequestapprove: $isRequestApprove}) {
    created_by
  }
}`

export const TASK_INSTANCE_HISTORY = gql`mutation TaskInstanceHistory($task_instance_id: Int!, $workspace_id: Int!) {
  fn_get_task_instance_audit(args: {w_task_instance_id: $task_instance_id, w_workspace_id: $workspace_id}, order_by: {audit_id: desc}) {
    action
    audit_id
    attempt_number
    task_instance_id
    workspace_id
    updated_at
    changed_by {
      email_id
      family_name
      given_name
    }
    metadata,
    note
  }
}`
export const UPDATE_CONTEXT = gql`mutation Update_Workspace_Context ($workspaceid: Int!) {
  fn_update_workspace_context(args: {workspaceid: $workspaceid}) {
   workspace_id
   project_id
   study_id
   major_version
   minor_version
   source_major_version
   source_minor_version
   version_description
   workspace_jsonb
   created_at
   created_by
   updated_at
   updated_by
   template_id
   is_deleted
   publish_ts
   release_notes
   output_status
   version_num
   workspace_context
   is_context_outdated   
  }
}`

export const AGG_INSTANCE_HISTORY = gql`
  mutation TaskAggregatorHistory(
    $aggregator_instance_id: Int!
    $workspace_id: Int!
  ) {
    fn_get_aggregator_instance_audit(
      args: {
        w_aggregator_instance_id: $aggregator_instance_id
        w_workspace_id: $workspace_id
      }
    ) {
      action
      audit_id
      aggregator_instance_id
      workspace_id
      updated_at
      changed_by {
        email_id
        family_name
        given_name
      }
      metadata
      note
    }
  }
`;
export const CANVAS_HISTORY = gql `mutation GetCanvasHistory($workspaceid: Int!) {
  fn_get_workspace_audit(args: {w_workspace_id: $workspaceid}, order_by: { audit_id: desc }) {
    action
    audit_id
    metadata
    new_values
    note
    old_values
    updated_at
    updated_values
    workspace_id
    changed_by {
      email_id
      family_name
      given_name
    }
  }
}`

export const AUTO_SAVE_TEXT_NODE_TO_CANVAS = gql`
mutation ManageNodeTextToCanvas($workspaceid:Int,$node_id : Int,$height:Int,$node_text:String,$position_x:String,$position_y:String,$width:Int,$fontsize:String)
{
  fn_manage_text_node(args: {height: $height, node_id: $node_id, node_text: $node_text, position_x: $position_x, position_y: $position_y, 
                        width: $width, workspaceid: $workspaceid,fontsize:$fontsize})
  {
    workspace_id,
    updated_at,
    updated_by
  }
}
`;  

export const AUTO_SAVE_STATION_TAGGING = gql`
mutation MyMutation($newstation:String!,$taskinstanceids:_int4!,$workspaceid: Int! ) {
  fn_change_station_tag_for_nodes(args: {workspaceid: $workspaceid,taskinstanceids: $taskinstanceids, newstation: $newstation} ) {
    is_context_outdated
  }
}
`;
export const SAVE_DROPPED_NODE = gql`
mutation Auto_Save_node($workspaceid: Int!, $taskinstanceid: Int!, $nodejsonb: jsonb!) {
  fn_add_task_node(args: {workspaceid: $workspaceid, taskinstanceid: $taskinstanceid, nodejsonb: $nodejsonb}) {
    workspace_id
  }
}
`;

export const RENAME_TASK_NODE = gql`
mutation RenameTaskName($workspaceid:Int, $node_id : Int, $new_label:jsonb)
{
  fn_rename_node(args: {node_id: $node_id, new_label: $new_label, workspaceid: $workspaceid})
  {
    workspace_id
  }
}`

export const REPOSITION_NODE = gql`
  mutation RepositionNode($p_workspace_id: Int, $p_node: jsonb) 
  {
  fn_reposition_existing_node(args: {p_workspace_id: $p_workspace_id, p_node: $p_node}) {
    workspace_id
  }
}`

export const COPY_SINGLE_MULTIPLE_NODES = gql`
mutation copyNodes($copied_nodes: jsonb, $workspaceid: Int) {
  fn_auto_save_copied_nodes(args: {copied_nodes: $copied_nodes, workspaceid: $workspaceid}) {
    workspace_id
  }
}
`
export const RESET_AGGREGATOR_DATA = gql`
 mutation resetAggregator($p_aggregator_instance_id: Int, $p_workspace_id: Int) {
  fn_reset_aggregator(args: {p_aggregator_instance_id: $p_aggregator_instance_id, p_workspace_id: $p_workspace_id}) {
    aggregator_instance_data
    aggregator_instance_metadata
    aggregator_instance_status
    aggregator_table_id
    additional_configuration
    aggregator_data_model
    gator_type
    is_published_outdated
    opened_workspace_id
    opened_node_id
    publish_release_notes
    publish_ts
    publish_type
    published_workspace_id
    pulled_status
    pulled_workspace_version
    station_id
    station_name
    station_short_name
    study_id
    study_name
  }
}
`

export const NODE_UPGRADE = gql`mutation TriggerUpgrades($payload_json: jsonb!, $workspaceid: Int!) {
  fn_create_node_upgrade_request(args: {payload_json: $payload_json, workspaceid: $workspaceid}) {
    workspace_upgrade_id
  }
}
`

export const UPDATE_GENERAL_SETTINGS = gql `mutation UpdateMultipleSettings($settings: [general_settings_insert_input!]!) {
  insert_general_settings(
    objects: $settings,
    on_conflict: {
      constraint: general_settings_setting_name_key, 
      update_columns: [setting_value]
    }
  ) {
    returning {
      id
      setting_name
      setting_value
    }
  }
}
`
export const CANCEL_BATCH_REQUEST = gql`mutation CancelBatchRequest($workspaceid: Int!) {
  cancel_batch_upgrade_request(args: {workspaceid: $workspaceid}) {
    workspace_upgrade_id
  }
}`;

export const GET_UPGRADED_INTEGRATOR = gql `query GetUpgradedIntegrators($p_target_workspace_id: Int!) {
  fn_get_missing_integator_studies(args: {p_target_workspace_id: $p_target_workspace_id}) {
    source_study_id
    source_study_name
  }
}`;


export const WORKSPACE_INTEGRATORS_UPGRADE = gql `mutation IntegratorUpdate($p_source_study_id: Int!, $p_target_workspace_id: Int!) {
  fn_upgrade_integrators(args: {p_source_study_id: $p_source_study_id, p_target_workspace_id: $p_target_workspace_id}) {
    workspace_jsonb
    workspace_id
  }
}`;

export const ADD_NEW_INTEGRATORS = gql `mutation AddNewIntegrators($p_target_workspace_id: Int!, $p_source_study_id: _int4!) {
   fn_add_integrators(args: {p_target_workspace_id: $p_target_workspace_id, p_source_study_id: $p_source_study_id}) {
    workspace_id
    workspace_jsonb
  }
  fn_copy_from_master_local_wrapper(args: {p_target_workspace_id: $p_target_workspace_id, p_source_study_id: $p_source_study_id}) {
    source_workspace_id
    target_workspace_id
  }
}`;
