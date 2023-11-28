import { useTranslation } from "react-i18next";
import { useMutation } from "@apollo/client";
import { useSelector, useDispatch } from "react-redux";

import { CREATE_NEW_STUDY_VERSION } from "@core/services/dataService/workSpace/mutations";
import {
  setShowVersionPopup,
  setOverideFlag,
  setMajorVersion,
  setSelectedDropdownVersion
} from "@pages/workflowManagement/useWorkspaceManagementSlice";
import { OVERRIDE } from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useParams } from "react-router-dom";

const useNewDataAvaialbleDialog = (props) => {
  const { displayErrorSnackBar } = useSnackBarService();
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const selectedStudyId = useSelector((predefinedTemplatesSlice) => predefinedTemplatesSlice.predefinedTemplatesStore.selectedStudyId);
  const [CreateVersion] = useMutation(CREATE_NEW_STUDY_VERSION);
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { urlProjectId, projectStage } = useParams();

  const onCloseClick = () => {
    props.closeDialog();
  };

  const handleOverrideClick = () => {
    props.setSearchParams({});
    CreateVersion(
      {
        variables: {
          projectid: parseInt(urlProjectId),
          stagename: projectStage,
          studyid: selectedStudyId,
          option_code: OVERRIDE,
          workspaceid: workSpaceSliceInfo?.workSpaceId,
          templateid: null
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
        displayErrorSnackBar(t("FailedToOverride"))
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
