import {
  addArresterTableRecord,
  resetCurrentSharingParams,
  setArresterErrorMessage,
  setCurrentParamErrors,
  setCurrentSharingParams,
  setGenerateArresterData,
  setInsertValueButtonDisable,
  setIsDirtyArresterTable,
  setShowValidationError,
  updateArresterInputValue,
  updateCurrentSharingParams,
  updateSiplandLiplParams,
  setToggleTableArresterWindow,
  resetGeneralData,
  setRemoveErrorMessage
} from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { useDispatch, useSelector } from "react-redux";
import { getArresterData } from "../../../../../../../core/services/executionService/ArresterUtils";
import { getToken } from "core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { pythonUtilityApiRequest } from "core/services/authService/authConfig";
import { useState } from "react";
import { getValidationRuleErrors } from "core/utilities/dataModelUtilities";
import { CLICK_AWAY, ERROR, IS_ERROR_MESSAGE, OBJECT, VALUE } from "core/constants.js";
import {
  flattenJSON,
  getFilterdData,
  processObjectToArray,
} from "core/utilities/arresterTableUtilities";
import { setControlPanelStatus } from "pages/workflowManagement/useWorkspaceManagementSlice";
import { t } from "i18next";

const useArresterTable = (props) => {
  const { instance } = useMsal();
  const [showArresterTable, setShowArresterTable] = useState(false);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState("default");
  const [snackMessage, setSnackMessage] = useState("");
  let filter = [];
  const selectedArresterTableRecord = useSelector(
    (store) => store.arresterTableStore.selectedArresterTableRecord
  );
  const isDirtyArresterTable = useSelector(
    (store) => store.arresterTableStore.isDirtyArresterTable
  );

  const controlPanelData = useSelector(
    (store) => store.arresterTableStore.controlPanelData
  );
  const arrestInputJSON = controlPanelData?.input?.general_inputs

  const siplandliplinputs = controlPanelData?.input?.sipl_and_lipl_inputs

  const currentSharingParam = useSelector(
    (store) => store.arresterTableStore.currentSharingParam
  );
  const [isLoading,setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [showCurrentSharing, setShowCurrentSharing] = useState(false);
  const [energyFactor, setEnergyFactor] = useState("");
  let errorParamKey = [];
  var parameters = processObjectToArray(arrestInputJSON);

  //This function is to check validation of each parameter in the First Table Arrester
  const checkValidationRules = (item, index) => {
    let errors = getValidationRuleErrors(item);
    if(errors && errors.length > 0) {
      dispatch(
        setArresterErrorMessage({ object: parameters[index], isError: errors })
      );
      errorParamKey.push(parameters[index]?.groupKey);
    }else if(parameters[index].hasOwnProperty(IS_ERROR_MESSAGE) && parameters[index]?.isErrorMessages.length > 0){
      let errorIndex = errorParamKey.indexOf(parameters[index]?.groupKey);
      errorParamKey.splice(errorIndex,1);
      dispatch(setRemoveErrorMessage({ object: parameters[index]}));
    }
  };

  const checkAllErrors = () => {
    Object.entries(arrestInputJSON).map((paramObj) => {
      const [key,value] = paramObj;
      let errors = [];
      if(typeof value === OBJECT) {
        if(value.hasOwnProperty( VALUE )){
          errors = getValidationRuleErrors(value?.value);
        }
        if(errors.length > 0 && !errorParamKey.includes(key)){
          dispatch(
            setArresterErrorMessage({ object: {...value, groupKey:key}, isError: errors })
          );
          errorParamKey.push(key);
        }
      }
    })
  }
  //This function is to update the value to the reducer state for the First Table Arrester
  const updateValuetoJSON = (key, inputvalue, itemKey, index) => {
    dispatch(updateArresterInputValue({ key, inputvalue, itemKey, index: -1 }));
    checkValidationRules(
      {
        ...arrestInputJSON[key].value,
        value: inputvalue,
      },
      index
    );
  };

  //This function is to update the value to the reducer state for the Second Table Arrester
  const updateValueForCurrentSharingParam = (key, inputvalue, itemKey) => {
    if (arrestInputJSON.hasOwnProperty(key)) {
      dispatch(updateArresterInputValue({ key, inputvalue, itemKey }));
    } else if (siplandliplinputs.hasOwnProperty(key)) {
      dispatch(updateSiplandLiplParams({ key, inputvalue, itemKey }));
    }
    dispatch(updateCurrentSharingParams({ key, itemKey, inputvalue }));
  };

  //This function is to check validation for current sharing params in Second Table Arrester
  const validationCheckCurrentParams = (index, invalue) => {
    let object = currentSharingParam[index];
    let errors = getValidationRuleErrors({ ...object?.value, value: invalue });
    dispatch(setCurrentParamErrors({ index, isError: errors }));
  };

  //This function is to send the flattenJson to payload and get the response from api
  const onGenerateClick = () => {
    let payload = flattenJSON(arrestInputJSON);
    if (errorParamKey.length === 0) {
      setIsLoading(true);
      dispatch(setInsertValueButtonDisable(false));
      getFilterdData(arrestInputJSON, filter);
      getFilterdData(siplandliplinputs, filter);
      dispatch(setCurrentSharingParams(filter));
      getToken(instance, pythonUtilityApiRequest).then((data) => {
        let token = data?.accessToken;
        getArresterData(token, payload).then((response) => {
          if (response?.data?.error) {
            setIsLoading(false);
            setVariant(ERROR);
            setSnackMessage(response?.data?.error);
            setOpenSnack(true);
          } else {
            setIsLoading(false);
            let arresterTable = response?.data;
            dispatch(setGenerateArresterData({arresterTable, resetSelectedRecord : true}));
            dispatch(setToggleTableArresterWindow(true));
          }
        });
      });
    }else{
      setVariant(ERROR);
      setSnackMessage(t("REMOVEVALIDATIONMESSAGE"));
      setOpenSnack(true);
    }
  };

  /**
   * Handle snackbar close
   */
  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  /**
   * on Insert Value Click
   */
  const onInsertValuesClick = () => {
    if (Object.keys(selectedArresterTableRecord).length === 0) {
      dispatch(setShowValidationError(true));
      return;
    }
    if (Object.keys(selectedArresterTableRecord).length > 0) {
      dispatch(addArresterTableRecord());
      dispatch(setToggleTableArresterWindow(false));
      dispatch(setIsDirtyArresterTable(false));
      props.setIsDirty(true);
      dispatch(setControlPanelStatus(true));
      props.handleArresterTableDialogPopup();
    }
  };

  //Confirmation pop when form is dirty
  const onCloseClick = () => {
    if (isDirtyArresterTable && !props.isProjectArchived) {
      setConfirmationDialog(true);
    } else {
      dispatch(resetGeneralData());
      dispatch(setToggleTableArresterWindow(false));
      props.handleArresterTableDialogPopup();
    }
  };

  //this function is to close the confirmation pop up when OK button is clicked
  const onConfirmationClick = () => {
    dispatch(resetGeneralData());
    dispatch(setIsDirtyArresterTable(false));
    dispatch(setToggleTableArresterWindow(false));
    props.handleArresterTableDialogPopup();
  };
  const handleCurrentSharing = () => {
    setShowCurrentSharing(true);
  };
  const handleCloseCurrentSharing = () => {
    setShowCurrentSharing(false);
  };

  //this function is to reset the values onEdit
  const onEdit = () => {
    dispatch(resetCurrentSharingParams());
  };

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
    onEdit,
    onInsertValuesClick,
    isLoading,
    checkAllErrors
  };
};
export default useArresterTable;
