import gql from "graphql-tag";

export const GET_GENERAL_SETTINGS_DETAILS = gql `subscription GetGeneralSettingsDetail {
  general_settings {
      setting_name
      setting_value
  }
}`;

export const GET_ZIP_DOWNLOAD_NOTIFICATION = gql `subscription GetZipDownloadNotification ($isOlder: timestamptz!) {
  zip_file_request_users(where: {_and: {zip_file_request: {zip_file_status: {_eq: Success}}, requested_at: {_gte: $isOlder}}}, order_by: {zip_file_request: {updated_at: desc}}) {
    request_id
    requested_by
    is_read
    zip_file_request {
      zip_file_status
      zip_file_blob_filepath
      node_name
      updated_at
    }
  }
}`;