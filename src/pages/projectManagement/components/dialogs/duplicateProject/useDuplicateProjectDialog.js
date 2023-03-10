import { useState } from "react";
import { DUPLICATE_PROJECT_WITHOUTDATA } from "../../../../../core/services/dataService/projects/mutations";
import { useMutation } from "@apollo/client";
import {
  GET_ALL_PROJECTS,
  GET_PINNED_PROJECTS,
  SEARCH_PROJECTS
} from "../../../../../core/services/dataService/projects/queries";
import { useMsal } from "@azure/msal-react";
import { SUCCESS, ERROR } from "../../../../../core/constants";
import { useTranslation } from 'react-i18next';

const useDuplicateProjectDialog = (props) => {

  const { instance } = useMsal();
  const { t } = useTranslation();
  const [duplicateProject] = useMutation(DUPLICATE_PROJECT_WITHOUTDATA, {
    refetchQueries: [
      {
        query: GET_ALL_PROJECTS,
        variables: {
          objects: {
            filter_status: null,
            filter_fromdate: null,
            filter_todate: null,
            filter_tags: null,
            filter_user_ids: null,
          },
          filter_limit: null,
          filter_offset: null,
          user_id: instance.getActiveAccount()?.idTokenClaims?.oid
        },
      },
      {
        query: GET_PINNED_PROJECTS,
        variables: {
          userid: instance.getActiveAccount()?.idTokenClaims?.oid,
        },
      },
      {
        query: SEARCH_PROJECTS,
        variables: {
          shortName: null,
          projectName: null,
          user_id: instance.getActiveAccount()?.idTokenClaims?.oid
        }
      }
    ]
  });

  /**
  *Handling pop-up close
  */
  const handleClose = () => {
    props.setConfirmationMsg(false);
  };

  /**
  *Handling Duplicate the Project without Data
  */
  const handleClickOKWithoutData = () => {
    duplicateProject({
      variables: {
        project_id: props.projectId
      }
    }).then((res) => {
      props.setVariant(SUCCESS);
      props.setSnackMessage(`${t("ProjectDuplicated")} as ${res.data.fn_duplicate_project[0].project_name}`)
      props.setOpenSnack(true);
      props.allProjectsRefetch();
      handleClose();
    },
      (err) => {
        props.setVariant(ERROR)
        props.setSnackMessage("FailedDuplicateProject")
        props.setOpenSnack(true)
        handleClose();
      })
  };

  /**
  *Handling Duplicate the Project with Data
  */
  const handleClickOKWithData = () => {
    props.onConfirmation(true);
    handleClose();
  }

  return {
    handleClose, handleClickOKWithoutData, handleClickOKWithData
  };
}

export default useDuplicateProjectDialog;