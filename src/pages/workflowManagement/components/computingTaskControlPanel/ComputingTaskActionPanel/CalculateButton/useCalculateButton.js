
import { useEffect, useState, useCallback } from "react";
import postQueueExecutionRequest from "../../../../../../core/services/executionService/queueExecutionRequest";
import { useMsal } from "@azure/msal-react";
import { getToken } from "../../../../../../core/services/authService/authService";
import { sasApiRequest } from "../../../../../../core/services/authService/authConfig";
import { taskExecutionStatus } from "../../../../../../core/enums";

const useCalculateButton = (props) => {
  const [calculating, setCalculating] = useState(false);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [executionStatus, setExecutionStatus] = useState(props?.executionStatus);
  const { instance } = useMsal();
  
  useEffect(()=>{
    if(props?.executionStatus == taskExecutionStatus.Success
       || props?.executionStatus == taskExecutionStatus.Failed){
        setCalculating(false);
       }else if(props?.executionStatus == taskExecutionStatus.Queued
        || props?.executionStatus == taskExecutionStatus.Calculating){
        setCalculating(true);
       }
       setExecutionStatus(props?.executionStatus);
  },[props?.executionStatus]);

  const payload = {
    "workspaceId": props?.workspaceId,
    "taskInstanceId": props.taskInstanceId,
    "executionInputJson": props.inputData
  }
  const handleCalculate = () => {
    if (!props.saveButtonStatus) {
      setConfirmationDialog(!props.saveButtonStatus);
    } else {
      setCalculating(true);
      onCalculate();
    }
  }

  const cleanInput = (obj) => {
  Object.entries(obj).forEach(item => {
    const [key, value] = item;
    if(value['type'] === "Group"){
      delete value.nodes;
      delete value.path;
      cleanInput(value);
    }
    else if(value['type'] === "Parameter"){
      delete value.props;
      delete value.path;
      cleanInput(value);
    }
    else if(value['type'] === "Property"){
      delete value.nodes;
      delete value.path;
    }
  });
  return obj;
}


  
  const onCalculate = useCallback(() => {
   setCalculating(true);
   setExecutionStatus(taskExecutionStatus.Initiated);
   var cleanedInputData = cleanInput(JSON.parse(JSON.stringify( props.inputData)));
   payload["executionInputJson"] = cleanedInputData;
    debugger;
    getToken(instance, sasApiRequest).then((data) => {
      const token = data?.accessToken;
      postQueueExecutionRequest(token, payload)
        .then(res => {
          setExecutionStatus(taskExecutionStatus.Queued);
        });
    }).catch(error => {
      setCalculating(false);
      setExecutionStatus(taskExecutionStatus.FailedToInitiate);
    });
  });

  const handleCancelCalculate = () => {
    setCalculating(false);
  }

  const handleSaveConfirmation = () => {
    props.handleSaveClick(() => {
      props.setSaveButton(true);
    });
    onCalculate();
  }

  return {
    handleCalculate, calculating, handleCancelCalculate, openConfirmationDialog, setConfirmationDialog, handleSaveConfirmation,executionStatus
  };
};

export default useCalculateButton;