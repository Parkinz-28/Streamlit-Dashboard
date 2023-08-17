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
import { displaySnackBar } from "components/snackBar/store/snackBarSlice";
import { useDispatch } from "react-redux";

const useDuplicateProjectDialog = (props) => {

  const { instance } = useMsal();
  const { t } = useTranslation();
  const dispatch = useDispatch();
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
      variables: {
        proj_id: props.projectId,
        keep_data_flag: isWithData
      }
    }).then((res) => {
      dispatch(displaySnackBar({
        message: `${t("ProjectDuplicated")} as ${res.data.fn_duplicate_project[0].project_name}`,
        variant: SUCCESS
      }));
      props.allProjectsRefetch();
      handleClose();
    },
      (err) => {
        dispatch(displaySnackBar({
          message: t("FailedToDuplicateProject"),
          variant: ERROR
        }));
      })
  }

  return {
    handleClose, handleDuplicateProjectClick
  };
}

export default useDuplicateProjectDialog;