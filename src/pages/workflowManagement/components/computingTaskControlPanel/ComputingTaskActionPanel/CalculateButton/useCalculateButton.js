
import { useEffect, useState, useCallback } from "react";
import postQueueExecutionRequest from "../../../../../../core/services/executionService/queueExecutionRequest";
import { useMsal } from "@azure/msal-react";
import { getToken } from "../../../../../../core/services/authService/authService";
import { sasApiRequest } from "../../../../../../core/services/authService/authConfig";

const useCalculateButton = (props) => {
  const [calutating, setCalutating] = useState(false);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);

  const { instance } = useMsal();
  
  const payload = {
    "workspaceId": props?.workspaceId,
    "taskInstanceId": props.taskInstanceId,
    "executionInputJson": props.inputData
  }
  const handleCalculate = () => {
    if (!props.saveButtonStatus) {
      setConfirmationDialog(!props.saveButtonStatus);
    } else {
      setCalutating(true);
      onCalculate();
    }
  }

  const onCalculate = useCallback(() => {
    getToken(instance, sasApiRequest).then((data) => {
      const token = data?.accessToken;
      postQueueExecutionRequest(token, payload)
        .then(res => {
          setCalutating(false);
        });
    }).catch(error => {
      setCalutating(false);
    });
  });

  const handleCancelCalculate = () => {
    setCalutating(false);
  }

  const handleSaveConfirmation = () => {
    props.handleSaveClick(() => {
      props.setSaveButton(true);
    });
    onCalculate();
  }

  return {
    handleCalculate, calutating, handleCancelCalculate, openConfirmationDialog, setConfirmationDialog, handleSaveConfirmation
  };
};

export default useCalculateButton;