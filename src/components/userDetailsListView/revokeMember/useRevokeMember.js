import React, { useState } from "react";
import { useMutation } from "@apollo/client";
import { REVOKE_MEMBER, REVOKE_MEMBER_BY_PROJECT_ID, REVOKE_MEMBER_BY_STUDY_ID } from "../../../core/services/dataService/role/mutations";
import { useTranslation } from "react-i18next";
import { SUCCESS } from "../../../core/constants";
import { getRolesByTitleCase } from "../../../core/utilities/misc";
import useSnackBarService from "core/utilities/useSnackBarService";

const useRevokeMember = (props) => {
    const { displayErrorSnackBar } = useSnackBarService();
    const { t } = useTranslation();
    const [revokeUser] = useMutation(REVOKE_MEMBER);
    const [revokeUserByStudyId] = useMutation(REVOKE_MEMBER_BY_STUDY_ID);
    const [revokeUserByProjectId] = useMutation(REVOKE_MEMBER_BY_PROJECT_ID)

    /**
     * Click event to Revoke user from User List
     */
    const handleRevoke = (details) => {
        let roleList;
        if (!!details.study_id) {
            roleList = revokeUserByStudyId({
                variables: {
                    study_id: details.study_id,
                    userrole: details.role,
                    userid: details.user_id
                }
            });
        }
        else if (!!details.project_id) {
            roleList = revokeUserByProjectId({
                variables: {
                    project_id: details.project_id,
                    userrole: details.role,
                    userid: details.user_id
                }
            });
        }
        else {
            roleList = revokeUser({
                variables: {
                    userrole: details.role,
                    userid: details.user_id
                }
            });
        }
        roleList.then(data => {
            const value = data.data?.delete_user_role?.affected_rows;
            if (value >= 1) {
                props.refreshList(true, SUCCESS);
                props.close(false);
            }
            displayErrorSnackBar(`${t("FailedToRemove")} ${details.name} ${t("From")} ${getRolesByTitleCase(details.role)}`)
        }).catch(err => {
            displayErrorSnackBar(`${t("FailedToRemove")} ${details.name} ${t("From")} ${getRolesByTitleCase(details.role)}`)
        })
    }

    const handleCancelDialog = () => {
        props.close(false);
    }

    return { handleCancelDialog, getRolesByTitleCase, handleRevoke }
};

export default useRevokeMember;