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
mutation UpdateStudy($objects: [study_insert_input!]!, $study_id: Int!) {
  delete_tagged(where: { _and: { entity_type: { _eq: STUDY }, entity_id: { _eq: $study_id } } }) {
    affected_rows
  }

  insert_study(objects: $objects, on_conflict: { constraint: study_pkey, update_columns: [name, description, short_name] }) {
    affected_rows
    returning {
      study_id
    }
  }
}`;

export const CREATE_STUDY_GROUP = gql`
mutation CreateStudyResourceGroup($objects:[study_resource_group_insert_input!]!) {
    insert_study_resource_group(objects: $objects)
    {
      affected_rows
      returning{
        study_resource_group_id
        name
      }
    }
  }`;

export const UPDATE_STUDY_GROUP = gql`
  mutation UpdateStudyResourceGroup($study_resource_group_id: Int, $study_resource_group : study_resource_group_set_input) {
    update_study_resource_group(where: {study_resource_group_id: {_eq: $study_resource_group_id}},
      _set: $study_resource_group) {
      affected_rows       
    }
  }`;