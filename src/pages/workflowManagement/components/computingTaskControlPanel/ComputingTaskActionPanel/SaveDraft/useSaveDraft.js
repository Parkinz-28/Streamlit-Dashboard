import { SAVE_DRAFT_DATA } from "../../../../../../core/services/dataService/workSpace/mutations";
import { useMutation } from "@apollo/client";
import { useState } from "react";
import { SUCCESS, ERROR, CLICK_AWAY } from "../../../../../../core/constants";
import { useTranslation } from "react-i18next";
import { convertVectorToArray } from "../../../../../../core/utilities/misc";

const useSaveDraft = (props)=>{
  const [updateDraftData] = useMutation(SAVE_DRAFT_DATA);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState('default');
  const [snackMessage, setSnackMessage] = useState('');
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const { t } = useTranslation();

  const cleanInput = (obj) => {
    Object.entries(obj).forEach(item => {
      const [key, value] = item;
      if(value['type'] === "Group"){
        delete value.nodes;
        delete value.path;
        delete value.isErrorMessages;
        cleanInput(value);
      }
      else if(value['type'] === "Parameter"){
        delete value.props;
        delete value.path;
        delete value.isErrorMessages;
        cleanInput(value);
      }
      else if(value['type'] === "Property"){
        if ((value?.value?.toString().includes(",") || value?.value?.toString().includes(";")) && value["value_type"] === "float") {
          return value.value = convertVectorToArray(value.value);
        } else if (value["value_type"] === "float") {
          return value.value = parseFloat(value.value);
        }
        else {
          return value.value;
        }
        delete value.nodes;
        delete value.path;
        delete value.isErrorMessages;
      }
    });
    return obj;
  };

  const handleSaveDraftClick = ()=>{
    if (!props.saveButtonStatus) {
      setConfirmationDialog(!props.saveButtonStatus);
    }
    else{
      var cleanedInputData = cleanInput(JSON.parse(JSON.stringify( props.modelData?.input)));
      console.log("cleanedInputData",cleanedInputData)
      updateDraftData({
        variables: {
          task_instance_id: props.taskInstanceId,
          workspace_id: props.workspaceId,
          inputjsonbui: cleanedInputData
        }
      }).then(async res => {
        setVariant(SUCCESS);
        setSnackMessage(t("SaveDraftMessage"));
        props.setIsDirty(false);
        setOpenSnack(true)
      }).catch(error => {
        setVariant(ERROR);
        setSnackMessage(t("failedSaveDraftMessage"));
        setOpenSnack(true);
      });
    }
  };

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  const handleSaveConfirmation = ()=>{
    props.handleSaveClick();  
  }

  return{
    handleSaveDraftClick, openSnack, variant, handleSnackClose, snackMessage, handleSaveConfirmation, openConfirmationDialog, setConfirmationDialog
  }

};

export default useSaveDraft;