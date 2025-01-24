import { useState } from "react";
import { useMsal } from "@azure/msal-react";
import { useTranslation } from 'react-i18next';
import { useMutation } from "@apollo/client";

import {
  GET_ALL_PROJECTS,
  GET_PINNED_PROJECTS,
  SEARCH_PROJECTS
} from "@core/services/dataService/projects/queries";
import { GET_USER_ROLE_PRIVILEGES } from "@core/services/dataService/role/queries";
import { DUPLICATE_PROJECT } from "@core/services/dataService/projects/mutations";
import useSnackBarService from "@core/utilities/useSnackBarService";

const useDuplicateProjectDialog = (props) => {
  
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const { instance } = useMsal();
  const { t } = useTranslation();
  const [isDisabled, setIsDisabled] = useState(false);  
  const [duplicateProject] = useMutation(DUPLICATE_PROJECT, {
    refetchQueries: [
      {
        query: GET_ALL_PROJECTS,
        variables: {
          objects: {
            filter_status: null,
            filter_fromdate: null,
            filter_todate: null,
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
      },
      {
        query: GET_USER_ROLE_PRIVILEGES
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
  *Handling Duplicate the Project
  */
  const handleDuplicateProjectClick = (isWithData) => {
    setIsDisabled(true);
    duplicateProject({
      variables: {
        proj_id: props.projectId,
        keep_data_flag: isWithData
      }
    }).then((res) => {
      handleClose();
      displaySuccessSnackBar(`${t("SnackBar.ProjectDuplicated")} as ${res.data.fn_duplicate_project[0].project_name}`)
      props.allProjectsRefetch();
      props.assignedToYouProjectsRefetch();
    },
      (err) => {
        setIsDisabled(false);
        displayErrorSnackBar(t("SnackBar.FailedToDuplicateProject"))
      })
  }

  return {
    handleClose, handleDuplicateProjectClick, isDisabled
  };
}

export default useDuplicateProjectDialog;