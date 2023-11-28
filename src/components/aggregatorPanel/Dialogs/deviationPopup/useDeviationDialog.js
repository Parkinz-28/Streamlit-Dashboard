import { useTranslation } from "react-i18next";
import { useSelector, useDispatch } from 'react-redux';
import { useMutation } from "@apollo/client";

import { setShowVersionPopup, setMajorVersion, setOverideFlag, setSelectedDropdownVersion } from "@pages/workflowManagement/useWorkspaceManagementSlice";
import { CREATE_NEW_STUDY_VERSION } from "@core/services/dataService/workSpace/mutations";
import { OVERRIDE } from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useParams } from "react-router-dom";


const useDeviationDialog = (props) => {
  const { displayErrorSnackBar } = useSnackBarService();
  const dispatch = useDispatch();
  const [CreateVersion] = useMutation(CREATE_NEW_STUDY_VERSION);
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const selectedStudyId = useSelector((predefinedTemplatesSlice) => predefinedTemplatesSlice.predefinedTemplatesStore.selectedStudyId);
  const { t } = useTranslation();
  const { urlProjectId, projectStage } = useParams();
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
        projectid: parseInt(urlProjectId),
        stagename: projectStage,
        studyid: selectedStudyId,
        option_code: OVERRIDE,
        workspaceid: workSpaceSliceInfo?.workSpaceId,
        templateid: null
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
      displayErrorSnackBar(t("FailedToOverride"));
    });
  }

  return {
    handleClose,
    handleVersionCreation,
    handleOverrideVersion,
  };
};

export default useDeviationDialog;