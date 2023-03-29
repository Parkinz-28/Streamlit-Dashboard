
import { useEffect, useState, useCallback } from "react";
import postQueueExecutionRequest from "../../../../../../core/services/executionService/queueExecutionRequest";
import { useMsal } from "@azure/msal-react";
import { useTranslation } from 'react-i18next';
import { getToken } from "../../../../../../core/services/authService/authService";
import { sasApiRequest } from "../../../../../../core/services/authService/authConfig";
import { taskExecutionStatus } from "../../../../../../core/enums";
import { EXPORT_TO_CSV, DOWNLOAD_ASSETS, ERROR, CLICK_AWAY  } from "../../../../../../core/constants";
import { REQUEST_CANCELLATION } from "../../../../../../core/services/dataService/workSpace/mutations";
import { useMutation } from "@apollo/client";
import { convertVectorToArray } from "../../../../../../core/utilities/misc.js";

const useCalculateButton = (props) => {
  const [calculating, setCalculating] = useState(false);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [executionStatus, setExecutionStatus] = useState(props?.executionStatus);
  const [isDownloadDialogOpened, setIsDownloadDialogOpened] = useState(false);
  const [selectOption, setSelectOption] = useState("");
  const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { instance } = useMsal();
  const { t } = useTranslation();
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState("default");
  const [snackMessage, setSnackMessage] = useState("");
  const [updateWorkSpace] = useMutation(REQUEST_CANCELLATION);
  useEffect(()=>{
    if(props?.executionStatus == taskExecutionStatus.Success
       || props?.executionStatus == taskExecutionStatus.Failed || props?.executionStatus == taskExecutionStatus.NotExecuted){
        setCalculating(false);
       }else if(props?.executionStatus == taskExecutionStatus.Queued
        || props?.executionStatus == taskExecutionStatus.Calculating){
        setCalculating(true);
       }
    setExecutionStatus(props?.executionStatus);  
    if(props.executionStatus === taskExecutionStatus.Success ||props.executionStatus === taskExecutionStatus.Failed){
      props.setNewCalculateButtonVisible(true);
    }else{
      props.setNewCalculateButtonVisible(false);
    }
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
  }

const setCalculateFailedState = () => {
  setVariant(ERROR);
  setSnackMessage(t("FailedToCalculate"));
  setOpenSnack(true);
  setCalculating(false);
  setExecutionStatus(taskExecutionStatus.FailedToInitiate);
}

  const enableInputControlPanel = () => {
    props.setNewCalculateButtonVisible(false);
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
      props.setIsDirty(false);
  });

  const handleCancelCalculate = () => {
    setCalculating(false);
  }

  const handleSaveConfirmation = () => {
      props.handleSaveClick(props.checkIsValid());  
  }

  const onDownloadClick = (item) => {
    setSelectOption(item.name);
    if(item.name == EXPORT_TO_CSV){
     setIsDownloadDialogOpened(true); 
    }else if(item.name == DOWNLOAD_ASSETS){
      setIsAssetDialogOpened(true); 
     }
    setIsMenuOpen(false);
  }

  const closeDownload = () => {
    setIsDownloadDialogOpened(false);
  }

  const closeAsset = () => {
    setIsAssetDialogOpened(false);
  }

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };
  const handleCancelRunningExecution = () => {
    updateWorkSpace({
        variables: {
          "workspaceid": props.workspaceId,
          "taskinstanceid": props.taskInstanceId
        },
      }).then(res => {
        setCalculating(false);
      }).catch(error => {
    });
  };

  return {
    handleCancelRunningExecution, handleCalculate, calculating, handleCancelCalculate, openConfirmationDialog, setConfirmationDialog, handleSaveConfirmation,executionStatus, onDownloadClick, isDownloadDialogOpened, closeDownload, selectOption, setSelectOption, isAssetDialogOpened, setIsAssetDialogOpened, closeAsset, isMenuOpen, setIsMenuOpen, openSnack, variant, snackMessage, handleSnackClose, enableInputControlPanel
  };
};

export default useCalculateButton;