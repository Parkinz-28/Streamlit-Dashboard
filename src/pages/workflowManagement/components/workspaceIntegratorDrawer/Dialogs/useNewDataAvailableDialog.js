import { useState, useEffect } from "react";
import { useMsal } from "@azure/msal-react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@apollo/client";
import { useSelector, useDispatch } from "react-redux";
import { CREATE_NEW_VERSION } from "../../../../../core/services/dataService/workSpace/mutations";
import {
  setOptionCodeFlag,
  setShowVersionPopup,
  setOverideFlag,
  setMajorVersion,
} from "pages/workflowManagement/useWorkspaceManagementSlice";
import { OVERRIDE, ERROR, CLICK_AWAY } from "../../../../../core/constants";

const useNewDataAvaialbleDialog = (props) => {
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const [CreateVersion] = useMutation(CREATE_NEW_VERSION);
  const [variant, setVariant] = useState("default");
  const [snackMessage, setSnackMessage] = useState("");
  const [openSnack, setOpenSnack] = useState(false);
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
        setVariant(ERROR);
        setSnackMessage(t("FailedToOverride"));
        setOpenSnack(true);
      });
  };

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  const handleVersionClick = () => {
    dispatch(setShowVersionPopup(true));
  };

  return {
    onCloseClick,
    handleOverrideClick,
    handleVersionClick,
    openSnack,
    handleSnackClose,
    snackMessage,
    variant
  };
};

export default useNewDataAvaialbleDialog;
