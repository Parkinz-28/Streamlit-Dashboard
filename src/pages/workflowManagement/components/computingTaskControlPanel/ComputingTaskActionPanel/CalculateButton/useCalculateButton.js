
import { useEffect, useState, useCallback } from "react";
import postQueueExecutionRequest from "../../../../../../core/services/executionService/queueExecutionRequest";
import { useMsal } from "@azure/msal-react";
import { getToken } from "../../../../../../core/services/authService/authService";
import { sasApiRequest } from "../../../../../../core/services/authService/authConfig";
import { taskExecutionStatus } from "../../../../../../core/enums";
import { ERROR, CLICK_AWAY } from "../../../../../../core/constants";
import { useTranslation } from 'react-i18next';

const useCalculateButton = (props) => {
  const [calculating, setCalculating] = useState(false);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [executionStatus, setExecutionStatus] = useState(props?.executionStatus);
  const [isDownloadDialogOpened, setIsDownloadDialogOpened] = useState(false);
  const { instance } = useMsal();
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState("default");
  const [snackMessage, setSnackMessage] = useState("")
  const { t } = useTranslation();

  useEffect(()=>{
    if(props?.executionStatus == taskExecutionStatus.Success
       || props?.executionStatus == taskExecutionStatus.Failed || props?.executionStatus == taskExecutionStatus.NotExecuted){
        setCalculating(false);
       }else if(props?.executionStatus == taskExecutionStatus.Queued
        || props?.executionStatus == taskExecutionStatus.Calculating){
        setCalculating(true);
       }
    setExecutionStatus(props?.executionStatus);  
  }, [props?.executionStatus]);
  
  useEffect(() => {  
    if (props.triggerCalulate) {
      props.setTriggerCalulate(false);
      if (props.errorCounter === 0) {
        onCalculate();
      }
    }    
  }, [props?.triggerCalulate])

  
  const handleCalculate = () => {
    if (!props.saveButtonStatus) {
      setConfirmationDialog(!props.saveButtonStatus);
    }
    else {
      props.checkIsValid();
    }
  }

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
      if(value["value_type"] == "float"){
        return value.value = parseFloat(value.value);
      }
      delete value.nodes;
      delete value.path;
      delete value.isErrorMessages;
    }
  });
  return obj;
}

  const setCalculateFailedState = () => {
    setVariant(ERROR);
    setSnackMessage(t("FailedToCalculate"));
    setOpenSnack(true);
    setCalculating(false);
    setExecutionStatus(taskExecutionStatus.FailedToInitiate);
  }

  const onCalculate = useCallback(() => {
      const payload = {
        "workspaceId": props.workspaceId,
        "taskInstanceId": props.taskInstanceId,
        "executionInputJson": props.modelData?.input
      }
     setCalculating(true);
     setExecutionStatus(taskExecutionStatus.Initiated);
     var cleanedInputData = cleanInput(JSON.parse(JSON.stringify( props.modelData?.input)));
     payload["executionInputJson"] = cleanedInputData;
      getToken(instance, sasApiRequest).then((data) => {
        const token = data?.accessToken;
        postQueueExecutionRequest(token, payload)
          .then(res => {
            setExecutionStatus(taskExecutionStatus.Queued);
          }).catch(error => {
            setCalculateFailedState();
          });
      }).catch(error => {
        setCalculateFailedState();
      });
  });

  const handleCancelCalculate = () => {
    setCalculating(false);
  }

  const handleSaveConfirmation = () => {
      props.handleSaveClick(props.checkIsValid());  
  }

  const onDownloadClick = () => {
    setIsDownloadDialogOpened(true);
  }

  const closeDownload = () => {
    setIsDownloadDialogOpened(false);
  }

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  return {
    handleCalculate, calculating, handleCancelCalculate, openConfirmationDialog, setConfirmationDialog, handleSaveConfirmation,executionStatus, onDownloadClick, isDownloadDialogOpened, closeDownload, openSnack, variant, snackMessage, handleSnackClose
  };
};

export default useCalculateButton;