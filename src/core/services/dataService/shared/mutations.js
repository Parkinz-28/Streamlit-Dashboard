import gql from "graphql-tag";

export const MARK_AS_READ = gql `mutation MarkAsRead($request_id: Int!, $is_read: Boolean!) {
  update_zip_file_request_users(where: {request_id: {_eq: $request_id}}, _set: {is_read: $is_read}) {
    affected_rows
  }
}`;