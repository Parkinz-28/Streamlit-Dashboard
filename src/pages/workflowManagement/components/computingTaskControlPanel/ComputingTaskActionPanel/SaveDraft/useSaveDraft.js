import { SAVE_DRAFT_DATA } from "../../../../../../core/services/dataService/workSpace/mutations";
import { useMutation } from "@apollo/client";
import { useState, useEffect } from "react";
import { SUCCESS, ERROR, CLICK_AWAY } from "../../../../../../core/constants";
import { useTranslation } from "react-i18next";
import { cleanInput } from "../../../../../../core/utilities/clearInput";
import { formatInputMetaData } from "../../../vectorGenerator/vectorGeneratorUtil";
import { useSelector, useDispatch } from 'react-redux';
import { saveDraftFunction, getInitialEdges } from "../../../../useWorkspaceManagementSlice";

const useSaveDraft = (props) => {
  const [updateDraftData] = useMutation(SAVE_DRAFT_DATA);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState('default');
  const [snackMessage, setSnackMessage] = useState('');
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);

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
    if (props.saveButtonStatus && props.isDirty) {
      saveApiHandler();
    }
    if (workSpaceSliceInfo?.saveDraftFunction === null) {
      dispatch(saveDraftFunction(simulateDraftButtonClickEvent));
    }
  }, [props.saveButtonStatus, workSpaceSliceInfo?.saveDraftFunction]);

  // saveApi call
  const saveApiHandler = () => {
    props.setIsDirty(false);
    var cleanedInputData = cleanInput(JSON.parse(JSON.stringify(props.modelData?.input)), false);
    let inputMetaData = formatInputMetaData(props.inputMetaData);
    updateDraftData({
      variables: {
        task_instance_id: props.taskInstanceId,
        workspace_id: props.workspaceId,
        inputjsonbui: cleanedInputData,
        input_metadata: props?.inputMetaData ? props?.inputMetaData : {}
      }
    }).then(async res => {
      dispatch(getInitialEdges(workSpaceSliceInfo?.reactFlowInstance?.getEdges()));
      props.handleSaveDraftResponse(res);
      setVariant(SUCCESS);
      setSnackMessage(t("SaveDraftMessage"));
      setOpenSnack(true)
    }).catch(error => {
      setVariant(ERROR);
      setSnackMessage(t("failedSaveDraftMessage"));
      setOpenSnack(true);
    });
  }


  // Save draft data
  const handleSaveDraftClick = () => {
    if (!props.saveButtonStatus) {
      setConfirmationDialog(!props.saveButtonStatus);
    }
    else {
      saveApiHandler();
    }
    if (props.outputToggle) {
      props.setOutputToggle(false);  //seting outputToggle to false if it's true
    }
  };

  //close the snackbar
  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  // confirmation popup ok click 
  const handleSaveConfirmation = async () => {
    await props.handleSaveClick();
    setTimeout(saveApiHandler, 100);
  }

  return {
    handleSaveDraftClick, openSnack, variant, handleSnackClose, snackMessage, handleSaveConfirmation, openConfirmationDialog, setConfirmationDialog
  }

};

export default useSaveDraft;