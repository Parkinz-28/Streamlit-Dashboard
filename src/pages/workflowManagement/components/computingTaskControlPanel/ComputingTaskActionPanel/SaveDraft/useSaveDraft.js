import { SAVE_DRAFT_DATA } from "../../../../../../core/services/dataService/workSpace/mutations";
import { useMutation } from "@apollo/client";
import { useState } from "react";
import { SUCCESS, ERROR, CLICK_AWAY } from "../../../../../../core/constants";
import { useTranslation } from "react-i18next";
import { cleanInput } from "../../../../../../core/utilities/clearInput";
import { formatInputMetaData } from "../../../vectorGenerator/vectorGeneratorUtil";
const useSaveDraft = (props)=>{
  const [updateDraftData] = useMutation(SAVE_DRAFT_DATA);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState('default');
  const [snackMessage, setSnackMessage] = useState('');
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const { t } = useTranslation();

  // saveApi call
  const saveApiHandler = ()=>{
    props.setIsDirty(false);
    var cleanedInputData = cleanInput(JSON.parse(JSON.stringify( props.modelData?.input)));
      let  inputMetaData =  formatInputMetaData(props.inputMetaData);
      updateDraftData({
        variables: {
          task_instance_id: props.taskInstanceId,
          workspace_id: props.workspaceId,
          inputjsonbui: cleanedInputData,
          input_metadata: inputMetaData
        }
      }).then(async res => {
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
  const handleSaveDraftClick = ()=>{
    if (!props.saveButtonStatus) {
      setConfirmationDialog(!props.saveButtonStatus);
    }
    else{
      saveApiHandler();
    }
  };

  //close the snackbar
  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  // confirmation popup ok click 
  const handleSaveConfirmation = async ()=>{
    await props.handleSaveClick();
    setTimeout(saveApiHandler, 100) ;
  }

  return{
    handleSaveDraftClick, openSnack, variant, handleSnackClose, snackMessage, handleSaveConfirmation, openConfirmationDialog, setConfirmationDialog
  }

};

export default useSaveDraft;