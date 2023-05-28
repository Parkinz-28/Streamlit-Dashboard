import { resetCurrentSharingParams, setArresterErrorMessage, setCurrentParamErrors, setCurrentSharingParams, setGenerateArresterData, setInsertValueButtonDisable, setIsDirtyArresterTable, updateArresterInputValue, updateCurrentSharingParams, updateSiplandLiplParams } from "pages/workflowManagement/useWorkspaceManagementSlice";
import { useDispatch, useSelector } from "react-redux";
import { getArresterData } from "../../../../../../../core/services/executionService/ArresterUtils";
import { getToken } from "core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { sasApiRequest } from "core/services/authService/authConfig";
import { useState } from "react";
import { getValidationRuleErrors } from "core/utilities/dataModelUtilities";
import { CLICK_AWAY, ERROR } from "core/constants.js";
import { flattenJSON, getFilterdData, processObjectToArray } from "core/utilities/arresterTableUtilities";

const useArresterTable = (props) => {
  const { instance } = useMsal();
  const [showArresterTable, setShowArresterTable] = useState(false);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState('default');
  const [snackMessage, setSnackMessage] = useState('');
  let filter = [];
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const dispatch = useDispatch();
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [showCurrentSharing, setShowCurrentSharing] = useState(false);
  const [energyFactor, setEnergyFactor] = useState('');
  var parameters = processObjectToArray(workSpaceSliceInfo.arrestInputJSON.input);

  //This function is to check validation of each parameter in the First Table Arrester
  const checkValidationRules = (item, index) => {
    let errors = getValidationRuleErrors(item);
    dispatch(setArresterErrorMessage({ object: parameters[index], isError: errors }));
  }

  //This function is to update the value to the reducer state for the First Table Arrester
  const updateValuetoJSON = (key, inputvalue, itemKey, index) => {
    dispatch(updateArresterInputValue({ key, inputvalue, itemKey, index: -1 }));
    checkValidationRules({ ...workSpaceSliceInfo.arrestInputJSON.input[key].value, value: inputvalue }, index);
  }

  //This function is to update the value to the reducer state for the Second Table Arrester
  const updateValueForCurrentSharingParam = (key, inputvalue, itemKey) => {
    if (workSpaceSliceInfo.arrestInputJSON.input.hasOwnProperty(key)) {
      dispatch(updateArresterInputValue({ key, inputvalue, itemKey }));
    } else if (workSpaceSliceInfo.siplandliplinputs.input.hasOwnProperty(key)) {
      dispatch(updateSiplandLiplParams({ key, inputvalue, itemKey }));
    }
    dispatch(updateCurrentSharingParams({ key, itemKey, inputvalue }));
  }

  //This function is to check validation for current sharing params in Second Table Arrester
  const validationCheckCurrentParams = (index, invalue) => {
    let object = workSpaceSliceInfo.currentSharingParam[index];
    let errors = getValidationRuleErrors({ ...object?.value, value: invalue });
    dispatch(setCurrentParamErrors({ index, isError: errors }));
  }

  //This function is to send the flattenJson to payload and get the response from api
  const onGenerateClick = () => {
    let isError = false;
    let payload = flattenJSON(workSpaceSliceInfo.arrestInputJSON.input, filter, isError);
    if (!isError) {
      dispatch(setInsertValueButtonDisable(false));
      getFilterdData(workSpaceSliceInfo.siplandliplinputs.input, filter);
      dispatch(setCurrentSharingParams(filter));
      getToken(instance, sasApiRequest).then((data) => {
        let token = data?.accessToken;
        getArresterData(token, payload).then((response => {
          if (response?.data?.error) {
            setVariant(ERROR);
            setSnackMessage(response?.data?.error);
            setOpenSnack(true);
          } else {
            let arresterTable = response?.data;
            dispatch(setGenerateArresterData(arresterTable));
            setShowArresterTable(true);
          }
        }));
      });
    }
  }

  /**
   * Handle snackbar close
   */
  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  //Confirmation pop when form is dirty
  const onCloseClick = () => {
    if (workSpaceSliceInfo.isDirtyArresterTable) {
      setConfirmationDialog(true);
    }
    else {
      props.handleArresterTableDialogPopup();
    }
  }

  //this function is to close the confirmation pop up when OK button is clicked
  const onConfirmationClick = () => {
    dispatch(setIsDirtyArresterTable(false));
    props.handleArresterTableDialogPopup();
  }
  const handleCurrentSharing = () => {
    setShowCurrentSharing(true);
  }
  const handleCloseCurrentSharing = () => {
    setShowCurrentSharing(false);
  }

  //this function is to reset the values onEdit
  const onEdit = () => {
    dispatch(resetCurrentSharingParams());
  }

  return {
    parameters,
    updateValuetoJSON,
    flattenJSON,
    onGenerateClick,
    showArresterTable,
    setShowArresterTable,
    openSnack,
    variant,
    snackMessage,
    handleSnackClose,
    validationCheckCurrentParams,
    updateValueForCurrentSharingParam,
    onCloseClick,
    openConfirmationDialog,
    setConfirmationDialog,
    onConfirmationClick,
    handleCurrentSharing,
    showCurrentSharing,
    handleCloseCurrentSharing,
    setEnergyFactor,
    energyFactor,
    onEdit
  }
}
export default useArresterTable;