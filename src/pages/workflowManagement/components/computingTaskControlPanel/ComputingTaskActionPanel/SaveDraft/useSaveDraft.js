import { useState, useEffect } from "react";
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from "react-i18next";
import { useSearchParams, useBlocker } from 'react-router-dom';
import { useMutation } from "@apollo/client";
import {  ID } from "@core/constants";
import { cleanInput } from "@core/utilities/clearInput";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { SAVE_DRAFT_DATA } from "@core/services/dataService/workSpace/mutations";
import { closeAutoBind  } from '@components/dataModel/autoBind/store/autoBindSlice';
import { setControlPanelStatus, setWorkspaceUpdatedAt } from "@pages/workflowManagement/workspaceManagementSlice";
import { checkErrorOnSaveDraft, setControlPanelDirty, resetAutoSaveDraft } from "@pages/workflowManagement/components/store/workspaceSlice";
import { useActionBlocker } from "@core/utilities/blockableActions/useActionBlocker";
import useCanvasLocked from "@customHooks/useCanvasLocked";

const useSaveDraft = (props) => {
  const { handleSaveDraftResponse, outputToggle, setOutputToggle } = props;
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const [updateDraftData] = useMutation(SAVE_DRAFT_DATA);
  const [searchParams] = useSearchParams();

  const [buttonLoader, setButtonLoader] = useState(false);
  const controlPanelType =  useSelector((state) => state.workspaceStore.canvas.selectedNode?.additional_configuration?.ControlPanelType);
  const inputMetadata = useSelector((state) => state.workspaceStore.canvas.selectedNode?.InputMetadata);
  const inputJsonb = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);
  const initInputValues = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input.initInputValues);
  const workSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
  const updatedAt = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workspaceUpdatedAt);
  const triggerSaveControlPanel = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workspaceStore.canvas?.selectedNode?.triggerSaveControlPanel || false);
  const { isCanvasLocked } = useCanvasLocked();
  
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const taskInstanceId = searchParams?.get(ID);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && currentLocation.pathname !== nextLocation.pathname
  );

  const navigationBlocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && currentLocation.pathname !== nextLocation.pathname && !isCanvasLocked
  );
  const actionBlocker = useActionBlocker('CONTROL_PANEL', () => isDirty && !isCanvasLocked);

  // useEffect to call saveDraft function on auto triggerSaveControl Panel 
  useEffect(() => {
    if (triggerSaveControlPanel) {
      handleSaveDraftClick(false);
      dispatch(resetAutoSaveDraft())
      dispatch(closeAutoBind());
    }
  }, [triggerSaveControlPanel]);


  // saveApi call
  const saveApiHandler = async (shouldDisplayToastMessage = true) => {
    setButtonLoader(true);
    props.setIsDiscard(false);
    const isTSE_Node = controlPanelType === "tseControlPanel"
    let cleanedInputData = cleanInput(JSON.parse(JSON.stringify(inputJsonb)), false, inputMetadata);
    const inputTSEDataModel = isTSE_Node ? cleanedInputData : null; 
    return await updateDraftData({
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
        displayErrorSnackBar(t("SnackBar.failedSaveDraftMessage"))
      } else {
        dispatch(
          setWorkspaceUpdatedAt(
            res?.data?.get_task_instance_data[0]?.updated_at
          )
        );
        handleSaveDraftResponse(res);
        props.checkIsValid(false);
        if(shouldDisplayToastMessage) {
          displaySuccessSnackBar(t("SnackBar.SaveDraftMessage"));
        }
        if(!isTSE_Node) {
          dispatch(checkErrorOnSaveDraft(cleanedInputData));
        }
        dispatch(setControlPanelDirty(false));
      }
    }).catch(error => {
      setButtonLoader(false);
      if(shouldDisplayToastMessage){
        displayErrorSnackBar(t("SnackBar.failedSaveDraftMessage"))
      }
    });
  }


  // Save draft data
  const handleSaveDraftClick = async (shouldDisplayToastMessage = true) => {
    props.checkIsValid(false);
    dispatch(setControlPanelStatus(false));
  
    if (outputToggle) {
      setOutputToggle(false); // Setting outputToggle to false if it's true
    }
  
    return await saveApiHandler(shouldDisplayToastMessage);
  };

  return {
    handleSaveDraftClick,
    isDirty,
    buttonLoader,
    initInputValues,
    navigationBlocker,
    actionBlocker
  };
};

export default useSaveDraft;