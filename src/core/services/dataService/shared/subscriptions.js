import gql from "graphql-tag";

export const GET_GENERAL_SETTINGS_DETAILS = gql `subscription GetGeneralSettingsDetail {
  general_settings {
      setting_name
      setting_value
  }
}`;