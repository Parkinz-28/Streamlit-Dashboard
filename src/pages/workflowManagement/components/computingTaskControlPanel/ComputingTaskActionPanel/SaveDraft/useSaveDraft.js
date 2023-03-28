import { SAVE_DRAFT_DATA } from "../../../../../../core/services/dataService/workSpace/mutations";
import { useMutation } from "@apollo/client";
import { useState } from "react";
import { SUCCESS, ERROR, CLICK_AWAY } from "../../../../../../core/constants";
import { useTranslation } from "react-i18next";

const useSaveDraft = (props)=>{
  const [updateDraftData] = useMutation(SAVE_DRAFT_DATA);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState('default');
  const [snackMessage, setSnackMessage] = useState('');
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
        if(value["value_type"] == "float" && !props.isVectorValidationRequired){
          return value.value = parseFloat(value.value);
        }else if(props.isVectorValidationRequired){
          return value.value;
        }
        delete value.nodes;
        delete value.path;
        delete value.isErrorMessages;
      }
    });
    return obj;
  };

  const handleSaveClick = ()=>{
    var cleanedInputData = cleanInput(JSON.parse(JSON.stringify( props.modelData?.input)));
    updateDraftData({
      variables: {
        task_instance_id: props.taskInstanceId,
        workspace_id: props.workspaceId,
        inputjsonbui: cleanedInputData
      }
    }).then(async res => {
      setVariant(SUCCESS);
      setSnackMessage(t("WorkspaceSuccessMsg"));
      props.setIsDirty(false);
      setOpenSnack(true)
    }).catch(error => {
      setVariant(ERROR);
      setSnackMessage(t("WorkspaceSuccessMsg"));
      setOpenSnack(true);
    });
  };

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  return{
    handleSaveClick, openSnack, variant, handleSnackClose, snackMessage
  }

};

export default useSaveDraft;