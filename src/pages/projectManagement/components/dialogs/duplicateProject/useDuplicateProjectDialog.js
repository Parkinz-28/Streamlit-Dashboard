import { DUPLICATE_PROJECT } from "../../../../../core/services/dataService/projects/mutations";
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
  const [duplicateProject] = useMutation(DUPLICATE_PROJECT, {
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
  *Handling Duplicate the Project
  */
  const handleDuplicateProjectClick = (isWithData) => {
    duplicateProject({
      variables:{
       proj_id: props.projectId,
       keep_data_flag: isWithData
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
          props.setSnackMessage(t("FailedToDuplicateProject"))
          props.setOpenSnack(true)
        })
  }

  return {
    handleClose, handleDuplicateProjectClick
  };
}

export default useDuplicateProjectDialog;