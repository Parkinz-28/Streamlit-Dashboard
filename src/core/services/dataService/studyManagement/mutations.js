import gql from "graphql-tag";

export const CREATE_STUDY = gql`
mutation CreateStudy($objects:[study_insert_input!]!)
{
  insert_study(objects:$objects){
    affected_rows
    returning{
      description,
      study_id,
      short_name,
      name,
      tags[{
        name,
        value,
      __typename
      }]          
    }
  }
}`;