import { useState, useEffect } from "react";
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from "react-i18next";
import { useSearchParams } from 'react-router-dom';
import { useMutation } from "@apollo/client";
import { TSE_TASK_IDS, ID } from "@core/constants";
import { cleanInput } from "@core/utilities/clearInput";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { SAVE_DRAFT_DATA } from "@core/services/dataService/workSpace/mutations";
import { closeAutoBind  } from '@components/dataModel/autoBind/store/autoBindSlice';
import { getInitialEdges, setControlPanelStatus, setWorkspaceUpdatedAt } from "@pages/workflowManagement/workspaceManagementSlice";
import { checkErrorOnSaveDraft, setControlPanelDirty, resetAutoSaveDraft } from "@pages/workflowManagement/components/store/workspaceSlice";

const useSaveDraft = (props) => {
  const { handleSaveDraftResponse, outputToggle, setOutputToggle, handleSaveClick } = props;
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const [updateDraftData] = useMutation(SAVE_DRAFT_DATA);
  const [searchParams] = useSearchParams();

  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [saveDraftFlag, setSaveDraftFlag] = useState(false);
  const [buttonLoader, setButtonLoader] = useState(false);

  const inputMetadata = useSelector((state) => state.workspaceStore.canvas.selectedNode?.InputMetadata);
  const taskId = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.taskId);
  const aliases = useSelector((state) => state.workspaceStore.canvas.selectedNode?.InputMetadata?.aliases);
  const inputJsonb = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);
  const initInputValues = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input.initInputValues);
  const workSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
  const updatedAt = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workspaceUpdatedAt);
  const getEdges = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.reactFlowInstance?.getEdges);
  const isWorkSpaceSavedOrNot = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.isWorkSpaceSavedOrNot);
  const triggerSaveControlPanel = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workspaceStore.canvas?.selectedNode?.triggerSaveControlPanel || false);
  const saveDraftStatus = useSelector((state) => state.workspaceStore.saveDraftStatus);

  const { t } = useTranslation();
  const dispatch = useDispatch();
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
    if (isWorkSpaceSavedOrNot && isDirty && !saveDraftFlag && updatedAt !== "") {
      saveApiHandler();
    }
  }, [saveDraftStatus]);


  // saveApi call
  const saveApiHandler = (shouldDisplayToastMessage = true) => {
    setButtonLoader(true);
    props.setIsDiscard(false);
    let cleanedInputData = cleanInput(JSON.parse(JSON.stringify(inputJsonb)), false, aliases);
    const inputTSEDataModel = TSE_TASK_IDS.includes(taskId) ? cleanedInputData : null; 
    updateDraftData({
      variables: {
        task_instance_id: taskInstanceId,
        workspace_id: workSpaceId,
        inputjsonbui: initInputValues,
        updated_input_data_model: inputTSEDataModel,
        input_metadata: inputMetadata || {},
        client_updated_at: updatedAt
      }
    }).then(res => {
      setButtonLoader(false);
      if (res?.data?.get_task_instance_data[0]?.is_outdated && shouldDisplayToastMessage) {
        displayErrorSnackBar(t("failedSaveDraftMessage"))
      } else {
        //props.setUpdatedAt(res?.data?.get_task_instance_data[0]?.updated_at);
        dispatch(
          setWorkspaceUpdatedAt(
            res?.data?.get_task_instance_data[0]?.updated_at
          )
        );
        dispatch(
          getInitialEdges(getEdges())
        );
        setSaveDraftFlag(false);
        handleSaveDraftResponse(res);
        if(shouldDisplayToastMessage) {
          displaySuccessSnackBar(t("SaveDraftMessage"));
        }
        dispatch(checkErrorOnSaveDraft(cleanedInputData));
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
    if (!isWorkSpaceSavedOrNot) {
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
    handleSaveDraftClick, handleSaveConfirmation, openConfirmationDialog, setConfirmationDialog, isDirty, buttonLoader
  }

};

export default useSaveDraft;
