import { useDispatch, useSelector } from "react-redux";
import { COMPARE_WORKSPACE_PROJECT_CONTEXT } from "@core/services/dataService/workSpace/queries";
import { useMutation,useLazyQuery } from "@apollo/client";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { setOpenOutdatedContextPopup } from "@pages/workflowManagement/components/store/workspaceSlice";
import { disableAllButtonsInWorkSpace,setIsPublished, setShowVersionPopup, setUpdatePullClicked } from "@pages/workflowManagement/workspaceManagementSlice";
import { UPDATE_CONTEXT } from "@core/services/dataService/workSpace/mutations";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useTranslation } from "react-i18next";
import { ARCHIVED } from "@core/constants";

const useOutdatedContextUpdate = (props) => {
  const { displaySuccessSnackBar } = useSnackBarService(); 
  
  const { t } = useTranslation();
  const { urlProjectId } = useParams();
  const dispatch = useDispatch();
  const [updateContextApi] = useMutation(UPDATE_CONTEXT,{
    fetchPolicy: 'no-cache'
  });
  const [outdatedData, setOutdatedData] = useState('');
  const workSpaceId = useSelector((state) => state.workSpaceSaveInfo?.workSpaceId);
  const openOutdatedContextPopup = useSelector((store) => store.workspaceStore.openOutdatedContextPopup);
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);
  const isEyeCanvasPublished = useSelector((store) => store.workspaceStore.isEyeCanvasPublished);
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === ARCHIVED);
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
);
  const [getWorkspaceProjectContext, {loading: OutdatedPopupLoading}] = useLazyQuery(COMPARE_WORKSPACE_PROJECT_CONTEXT, { fetchPolicy: 'no-cache' });
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);

  useEffect(() => {
    getWorkspaceProjectContext({
      variables: {
        workspaceid: workSpaceId,
        projectid: urlProjectId
      },
      fetchPolicy: 'network-only'
    }).then((res) => {
      setOutdatedData(res?.data?.compare_workspace_project_context[0]?.compare_context)
    })
  }, [])

  const closeContextPopup = () => {
    dispatch(setOpenOutdatedContextPopup(false));
    dispatch(disableAllButtonsInWorkSpace());
  };

  const contextUpdate = () => {
    updateContextApi({
      variables:{
        "workspaceid": workSpaceId,
      }
    }).then(res => {
      if (res) {
        dispatch(setUpdatePullClicked(true));
        displaySuccessSnackBar(t("ContextUpdate"));
        dispatch(setIsPublished(!workSpaceSliceInfo?.isPublished));
      }
    })
    .catch(error => {
    });
  }

  const handleCreateVersion = () => {
    dispatch(setShowVersionPopup(true));
    dispatch(setOpenOutdatedContextPopup(false));
  };

  return {
    closeContextPopup,
    outdatedData,
    openOutdatedContextPopup,
    OutdatedPopupLoading,
    isPublished,
    contextUpdate,
    isCanvasLocked,
    isProjectArchived,
    handleCreateVersion,
    isViewerRole,
    isEyeCanvasPublished
  };
};

export default useOutdatedContextUpdate;
