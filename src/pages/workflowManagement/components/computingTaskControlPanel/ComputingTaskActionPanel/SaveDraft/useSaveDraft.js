import { useState, useEffect } from "react";
import { useMutation } from "@apollo/client";
import { useTranslation } from "react-i18next";
import { useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getInitialEdges, setControlPanelStatus, setWorkspaceUpdatedAt } from "@pages/workflowManagement/workspaceManagementSlice";
import { cleanInput } from "@core/utilities/clearInput";
import { TSE_TASK_IDS, ID } from "@core/constants";
import { SAVE_DRAFT_DATA } from "@core/services/dataService/workSpace/mutations";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { checkErrorOnSaveDraft, setControlPanelDirty, resetAutoSaveDraft } from "@pages/workflowManagement/components/store/workspaceSlice";
import { closeAutoBind  } from '@components/dataModel/autoBind/store/autoBindSlice';

const useSaveDraft = (props) => {
  const { saveButtonStatus, isDirty, setIsDirty, handleSaveDraftResponse, outputToggle, setOutputToggle, handleSaveClick, updatedAt } = props;
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const [updateDraftData] = useMutation(SAVE_DRAFT_DATA);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [saveDraftFlag, setSaveDraftFlag] = useState(false);
  const [buttonLoader, setButtonLoader] = useState(false);
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const triggerSaveControlPanel = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workspaceStore.canvas?.selectedNode?.triggerSaveControlPanel || false);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode);
  const saveDraftStatus = useSelector((state) => state.workspaceStore.saveDraftStatus);
  const taskInstanceId = searchParams?.get(ID);

  // useEffect to call saveDraft function on auto triggerSaveControl Panel 
  useEffect(() => {
    if (triggerSaveControlPanel) {
      handleSaveDraftClick(false);
      dispatch(resetAutoSaveDraft())
      dispatch(closeAutoBind());
    }
  }, [triggerSaveControlPanel]);

  // useEffect to call saveDraft function on canvas save call 
  useEffect(() => {
    if (workSpaceSliceInfo?.isWorkSpaceSavedOrNot && isDirty && !saveDraftFlag && updatedAt !== "") {
      saveApiHandler();
    }
  }, [saveDraftStatus]);


  // saveApi call
  const saveApiHandler = (shouldDisplayToastMessage = true) => {
    setButtonLoader(true);
    props.setIsDiscard(false);
    let cleanedInputData = cleanInput(JSON.parse(JSON.stringify(selectedTaskNodeDetails?.Input?.Input_jsonb)), false, selectedTaskNodeDetails?.InputMetadata?.aliases);
    const inputTSEDataModel = TSE_TASK_IDS.includes(selectedTaskNodeDetails?.nodeDetails?.data?.taskId) ? cleanedInputData : null; 
    updateDraftData({
      variables: {
        task_instance_id: taskInstanceId,
        workspace_id: workSpaceSliceInfo?.workSpaceId,
        inputjsonbui: selectedTaskNodeDetails.Input.initInputValues,
        updated_input_data_model:inputTSEDataModel,
        input_metadata: selectedTaskNodeDetails?.InputMetadata || {},
        client_updated_at: updatedAt
      }
    }).then(res => {
      setButtonLoader(false);
      if (res?.data?.get_task_instance_data[0]?.is_outdated && shouldDisplayToastMessage) {
        displayErrorSnackBar(t("failedSaveDraftMessage"))
      } else {
        props.setUpdatedAt(res?.data?.get_task_instance_data[0]?.updated_at);
        dispatch(
          setWorkspaceUpdatedAt(
            res?.data?.get_task_instance_data[0]?.updated_at
          )
        );
        dispatch(
          getInitialEdges(workSpaceSliceInfo?.reactFlowInstance?.getEdges())
        );
        setSaveDraftFlag(false);
        handleSaveDraftResponse(res);
        if(shouldDisplayToastMessage) {
          displaySuccessSnackBar(t("SaveDraftMessage"));
        }
        dispatch(checkErrorOnSaveDraft(cleanedInputData));
        setIsDirty(false);
        dispatch(setControlPanelDirty(false));
      }
    }).catch(error => {
      setButtonLoader(false);
      if(shouldDisplayToastMessage){
        displayErrorSnackBar(t("failedSaveDraftMessage"))
      }
    });
  }


  // Save draft data
  const handleSaveDraftClick = (shouldDisplayToastMessage = true) => {
    if (!saveButtonStatus) {
      handleSaveClick(saveApiHandler(shouldDisplayToastMessage), !triggerSaveControlPanel);
      setSaveDraftFlag(true);
    }
    else {
      setSaveDraftFlag(false);
      saveApiHandler(shouldDisplayToastMessage);
      dispatch(setControlPanelStatus(false));
    }
    if (outputToggle) {
      setOutputToggle(false);  //seting outputToggle to false if it's true
    }
  };

  // confirmation popup ok click 
  const handleSaveConfirmation = async () => {
    setSaveDraftFlag(true);
    await handleSaveClick();
    setTimeout(saveApiHandler(shouldDisplayToastMessage), 100);
  }

  return {
    handleSaveDraftClick, handleSaveConfirmation, openConfirmationDialog, setConfirmationDialog, selectedTaskNodeDetails, buttonLoader
  }

};

export default useSaveDraft;