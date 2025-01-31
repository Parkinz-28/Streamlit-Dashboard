import gql from "graphql-tag";

export const BLOB_SAS_QUERY = gql`
    query ($fileName: String!, $containerName: String!){
        blob_sas(args: {containername: $containerName, filepath: $fileName}) {
            text
        }
    }
    `;

export const FILE_SAS_QUERY = gql`
    query ($filepath: String!, $sharename: String!){
        file_sas(args: {sharename: $sharename, filepath: $filepath}) {
            text
        }
    }
    `;

export const GET_TAG_NAMES = gql`
    query SearchTagNames($tagName: String!) {
        tagged(where: {name: {_ilike: $tagName}}, distinct_on: name) {
          name
        }
    }
    `;

export const GET_TAG_VALUES = gql`
    query SearchTagValues($tagName: String!, $tagValueSearchText: String!) {
        tagged(where: {name: {_ilike: $tagName}, value: {_ilike: $tagValueSearchText}}, distinct_on: value) {
         value
        }
    }
    `;

    export const GET_COUNTRIES = gql`
    query GetCountries {
        country(order_by: {country_name: asc}) {
          country_name
        }
      }`

export const GET_ENVIRONMENTS = gql`
      query GetEnvironments {
          environment(order_by: {environment_name: asc}) {
            environment_name
          }
        }`

export const GET_CONFIGURATIONS = gql`
    query GetConfigurations {
        configuration_station(order_by: {configuration_name: asc}) {
            configuration_name
        }
      }`
      
export const GET_BANNER_TYPE = gql`
      query GetBannerType {
          banner_type(order_by: {type: asc}) {
            type
          }
        }`

export const GET_BANNER =gql`
        query GetBannerDetails {
            banner {
                  banner_id
                  is_active
                  banner_text
                  banner_type
                  start_date
                  start_time
                  end_date
                  end_time
              }
            }`

export const GET_SITE_TITLE = gql `query GetGeneralSettingsDetail {
    general_settings (where: {setting_name: {_eq: "Site title"}}) {
        setting_name
        setting_value
    }
}`;

export const GET_GENERAL_SETTINGS_DETAILS = gql `query GetGeneralSettingsDetail{
    general_settings (order_by: {id: asc}){
      setting_name
      setting_value
    }
}`;