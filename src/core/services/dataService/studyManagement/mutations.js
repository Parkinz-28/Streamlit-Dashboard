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
