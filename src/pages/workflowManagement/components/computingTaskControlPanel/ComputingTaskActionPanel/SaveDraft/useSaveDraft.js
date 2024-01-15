import { useState, useEffect } from "react";
import { useMutation } from "@apollo/client";
import { useTranslation } from "react-i18next";
import { useSelector, useDispatch } from 'react-redux';

import { saveDraftFunction, getInitialEdges, setControlPanelStatus, setWorkspaceUpdatedAt, setonClickSaveDraftButton } from "@pages/workflowManagement/useWorkspaceManagementSlice";
import { cleanInput } from "@core/utilities/clearInput";
import { TSE_TASK_IDS } from "@core/constants";
import { SAVE_DRAFT_DATA } from "@core/services/dataService/workSpace/mutations";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { checkErrorOnSaveDraft, setControlPanelDirty } from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";

const useSaveDraft = (props) => {
  const { saveButtonStatus, isDirty, setIsDirty, handleSaveDraftResponse, outputToggle, setOutputToggle, handleSaveClick } = props;
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const [updateDraftData] = useMutation(SAVE_DRAFT_DATA);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [saveDraftFlag, setSaveDraftFlag] = useState(false);
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const isWorkSpaceSavedOrNot = useSelector((store) => store.workSpaceSaveInfo.isWorkSpaceSavedOrNot);
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode);
  const workspaceUpdatedAt = useSelector((store) => store.workSpaceSaveInfo.workspaceUpdatedAt);
  const onSaveDraftClick = useSelector((store) => store.workSpaceSaveInfo.onSaveDraftClick);
  //Simulating onClick on the save draft button if user press control+s 
  const simulateDraftButtonClickEvent = () => {
    const draftButton = document.querySelector('#my-draft-button');
    const clickEvent = new MouseEvent('click', {
      view: window,
      bubbles: true,
      cancelable: true,
    });

    draftButton.dispatchEvent(clickEvent);
  };
  useEffect(() => {
    if ((workSpaceSliceInfo?.isWorkSpaceSavedOrNot && isDirty && saveDraftFlag && props.updatedAt !== "") || (workSpaceSliceInfo?.isWorkSpaceSavedOrNot && onSaveDraftClick && isDirty && props.updatedAt !== "")) {
      saveApiHandler();
      setSaveDraftFlag(false);
      dispatch(setonClickSaveDraftButton(false));
    }
    if (workSpaceSliceInfo?.saveDraftFunction === null) {
      dispatch(saveDraftFunction(simulateDraftButtonClickEvent));
    }
  }, [workSpaceSliceInfo?.isWorkSpaceSavedOrNot, workSpaceSliceInfo?.saveDraftFunction, saveDraftFlag, isWorkSpaceSavedOrNot, props.updatedAt, onSaveDraftClick]);

  // saveApi call
  const saveApiHandler = () => {
    let cleanedInputData = cleanInput(JSON.parse(JSON.stringify(selectedTaskNodeDetails?.Input?.Input_jsonb)), false, selectedTaskNodeDetails?.InputMetadata?.aliases);
    const inputTSEDataModel = TSE_TASK_IDS.includes(selectedTaskNodeDetails?.nodeDetails?.data?.taskId) ? cleanedInputData : null; 
    updateDraftData({
      variables: {
        task_instance_id: selectedTaskNodeDetails?.nodeDetails?.data?.id,
        workspace_id: workSpaceSliceInfo?.workSpaceId,
        inputjsonbui: selectedTaskNodeDetails.Input.initInputValues,
        updated_input_data_model:inputTSEDataModel,
        input_metadata: selectedTaskNodeDetails?.InputMetadata || {},
        client_updated_at: props.updatedAt
      }
    }).then(res => {
      if (res?.data?.get_task_instance_data[0]?.is_outdated) {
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
        handleSaveDraftResponse(res);
        displaySuccessSnackBar(t("SaveDraftMessage"));
        dispatch(checkErrorOnSaveDraft(cleanedInputData));
        setIsDirty(false);
        dispatch(setControlPanelDirty(false));
      }
    }).catch(error => {
      displayErrorSnackBar(t("failedSaveDraftMessage"))
    });
  }


  // Save draft data
  const handleSaveDraftClick = () => {
    if (!saveButtonStatus) {
      handleSaveClick();
      setSaveDraftFlag(true);
    }
    else {
      setSaveDraftFlag(true);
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
    setTimeout(saveApiHandler, 100);
  }

  return {
    handleSaveDraftClick, handleSaveConfirmation, openConfirmationDialog, setConfirmationDialog, selectedTaskNodeDetails
  }

};

export default useSaveDraft;