import { useState } from "react";
import { useSelector, useDispatch } from 'react-redux';
import { setShowVersionPopup, setMajorVersion, setOverideFlag, setSelectedDropdownVersion } from "../../../../pages/workflowManagement/useWorkspaceManagementSlice";
import { CREATE_NEW_VERSION } from "../../../../core/services/dataService/workSpace/mutations";
import { useMutation } from "@apollo/client";
import { OVERRIDE, ERROR, CLICK_AWAY } from "../../../../core/constants";
import { useTranslation } from "react-i18next";

const useDeviationDialog = (props) => {
  const dispatch = useDispatch();
  const [CreateVersion] = useMutation(CREATE_NEW_VERSION);
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState("default");
  const [snackMessage, setSnackMessage] = useState("");
  const { t } = useTranslation();

  const handleClose = () => {
    props.setOpenDeviationview(false);
    props.closePublish();
  }

  const handleVersionCreation = () => {
    dispatch(setShowVersionPopup(true));
    props.setOpenDeviationview(false);
    props.closePublish();
  }

  const handleOverrideVersion = () => {
    CreateVersion({
      variables: {
        "option_code": OVERRIDE,
        "workspace_id": props.workspaceId,
      }
    }, {
      fetchPolicy: 'network-only'
    }).then(res => {
      dispatch(setSelectedDropdownVersion(res?.data?.fn_create_new_study_version[0]?.version_num));
      props.closAggregatorPanel();
      setTimeout(() => {
        props.unSelectNode();
      }, 10);
      dispatch(setOverideFlag(!workSpaceSliceInfo.overRideFlag));
      dispatch(setMajorVersion(res?.data?.fn_create_new_study_version[0]?.version_num));
      handleClose();
    }).catch(error => {
      setVariant(ERROR);
      setSnackMessage(t("FailedToOverride"));
      setOpenSnack(true);
    });
  }

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  return {
    handleClose,
    handleVersionCreation,
    handleOverrideVersion,
    openSnack,
    handleSnackClose,
    snackMessage,
    variant
  };
};

export default useDeviationDialog;