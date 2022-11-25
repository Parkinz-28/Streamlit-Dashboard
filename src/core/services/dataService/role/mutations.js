import gql from "graphql-tag";

export const ADD_MEMBER = gql`
    mutation AssignMember($Objects : app_user_insert_input!)
    {
    insert_app_user_one(object : $Objects
    on_conflict:{
        update_columns: last_login_ts
        constraint: app_user_pkey
        }
    )
    {
        user_id
    }
}`;