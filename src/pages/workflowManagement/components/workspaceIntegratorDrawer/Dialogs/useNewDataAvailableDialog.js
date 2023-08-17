import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@apollo/client";
import { useSelector, useDispatch } from "react-redux";
import { CREATE_NEW_VERSION } from "../../../../../core/services/dataService/workSpace/mutations";
import {
  setShowVersionPopup,
  setOverideFlag,
  setMajorVersion,
  setSelectedDropdownVersion
} from "pages/workflowManagement/useWorkspaceManagementSlice";
import { OVERRIDE, ERROR } from "../../../../../core/constants";
import { displaySnackBar } from "components/snackBar/store/snackBarSlice";

const useNewDataAvaialbleDialog = (props) => {
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const [CreateVersion] = useMutation(CREATE_NEW_VERSION);
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const onCloseClick = () => {
    props.closeDialog();
  };

  const handleOverrideClick = () => {
    props.setSearchParams({});
    CreateVersion(
      {
        variables: {
          option_code: OVERRIDE,
          workspace_id: workSpaceSliceInfo?.workSpaceId,
        },
      },
      {
        fetchPolicy: "network-only",
      }
    )
      .then((res) => {
        dispatch(setSelectedDropdownVersion(res?.data?.fn_create_new_study_version[0]?.version_num));
        dispatch(setOverideFlag(!workSpaceSliceInfo.overRideFlag));
        dispatch(
          setMajorVersion(
            res?.data?.fn_create_new_study_version[0]?.version_num
          )
        );
        onCloseClick();
        props.handleCloseIntegrator();
      })
      .catch((error) => {
        dispatch(displaySnackBar({
          message: t("FailedToOverride"),
          variant: ERROR
        }));
      });
  };

  const handleVersionClick = () => {
    dispatch(setShowVersionPopup(true));
    onCloseClick();
  };

  return {
    onCloseClick,
    handleOverrideClick,
    handleVersionClick,
  };
};

export default useNewDataAvaialbleDialog;
