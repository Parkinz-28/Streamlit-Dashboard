import gql from "graphql-tag";

export const CREATE_STUDY = gql`
mutation CreateStudy($objects:[study_insert_input!]!)
{
  insert_study(objects:$objects){
    affected_rows
    returning{
      study_id
    }
  }
}`;

export const UPDATE_STUDY = gql`
mutation($study_id: Int, $study_data: study_set_input, $tagged_data: [tagged_insert_input!]!) {
  delete_tagged(where: { _and: { entity_type: { _eq: STUDY }, entity_id: { _eq: $study_id } } }) {
    affected_rows
  }
  update_study(where: { study_id: { _eq: $study_id } }, _set: $study_data) {
    affected_rows
  }
  insert_tagged(objects: $tagged_data)
  {
    affected_rows
  }
}`;

export const CREATE_STUDY_GROUP = gql`
mutation CreateStudyResourceGroup($objects:[study_resource_group_insert_input!]!) {
    insert_study_resource_group(objects: $objects)
    {
      affected_rows
    }
  }`;

export const UPDATE_STUDY_GROUP = gql`
  mutation UpdateStudyResourceGroup($study_resource_group_id: Int, $study_resource_group : study_resource_group_set_input) {
    update_study_resource_group(where: {study_resource_group_id: {_eq: $study_resource_group_id}},
      _set: $study_resource_group) {
      affected_rows       
    }
  }`;

export const DELETE_STUDY_GROUP = gql`
  mutation DeleteStudyResourceGroup($study_resource_group_id: Int!) {
  delete_study_resource_group(where: {study_resource_group_id: {_eq: $study_resource_group_id}}) {
    affected_rows
  }
}`;

export const UPDATE_STUDY_GROUP_ORDER = gql`
  mutation UpdateStudyResourceGroupOrder($study_id: Int!, $group_details: jsonb!) {
  update_study_group_order(args: {studyid: $study_id, group_details: $group_details}) {
    order_by
    study_id
    study_resource_group_id
  }
}`;