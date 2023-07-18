import {
  addArresterTableRecord,
  setArresterErrorMessage,
  setCurrentParamErrors,
  setCurrentSharingParams,
  setGenerateArresterData,
  setInsertValueButtonDisable,
  setIsDirtyArresterTable,
  updateArresterInputValue,
  updateCurrentSharingParams,
  updateSiplandLiplParams,
  setToggleTableArresterWindow,
  resetGeneralData,
  setRemoveErrorMessage,
  updateControlPanelData,
  setInitialGeneralData,
  setIsLoading
} from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { useDispatch, useSelector } from "react-redux";
import { getArresterData } from "../../../../../../../core/services/executionService/ArresterUtils";
import { getToken } from "core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { pythonUtilityApiRequest } from "core/services/authService/authConfig";
import { useState, useEffect } from "react";
import { getValidationRuleErrors } from "core/utilities/dataModelUtilities";
import { EMPTY_VAL, CLICK_AWAY, ERROR, IS_ERROR_MESSAGE, OBJECT, VALUE, UC, CCOV } from "core/constants.js";
import {
  flattenJSON,
  getFilterdData,
  processObjectToArray,
} from "core/utilities/arresterTableUtilities";
import { setControlPanelStatus } from "pages/workflowManagement/useWorkspaceManagementSlice";
import { addBindingToMetaData, getAliasesData } from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { resolveAlias } from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";

const useArresterTable = (props) => {
  const { instance } = useMsal();
  const [showArresterTable, setShowArresterTable] = useState(false);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState("default");
  const [snackMessage, setSnackMessage] = useState("");
  const [openDataBindingPopup, setOpenDataBindingPopup] = useState(false);
  const [unitValue, setUnitValue] = useState([]);
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [bindingItemData, setBindingItemData] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedParameterName, setSelectedParameterName] = useState("");
  const [boundedPath, setBoundedPath] = useState({});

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
  const isLoading = useSelector((store) => store.arresterTableStore.isLoading);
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
          if(value?.value.isBinding){
            let resolvedValue = resolveAlias(value?.value?.value, props.inputMetaData.aliases);
            errors = getValidationRuleErrors(resolvedValue);
          }else{
            errors = getValidationRuleErrors(value?.value);
          }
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
    let payload = flattenJSON(arrestInputJSON, props.inputMetaData.aliases);
    if (errorParamKey.length === 0) {
      dispatch(setIsLoading(true));
      dispatch(setInsertValueButtonDisable(false));
      getFilterdData(arrestInputJSON, filter);
      getFilterdData(siplandliplinputs, filter);
      dispatch(setCurrentSharingParams(filter));
      getToken(instance, pythonUtilityApiRequest).then((data) => {
        let token = data?.accessToken;
        getArresterData(token, payload).then((response) => {
          dispatch(setIsLoading(false));
          if (response?.data?.error) {
            setVariant(ERROR);
            setSnackMessage(response?.data?.error);
            setOpenSnack(true);
          } else {
            let arresterTable = response?.data;
            dispatch(setGenerateArresterData(arresterTable));
            dispatch(setToggleTableArresterWindow(true));
          }
        });
      });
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
    if (Object.keys(selectedArresterTableRecord).length > 0) {
      dispatch(setInitialGeneralData({general_inputs:arrestInputJSON, sipl_and_lipl_inputs:siplandliplinputs,currentSharingParam, selectedArresterTableRecord}));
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
  const bindingIconClickHandler = (item) => {
    setOpenDataBindingPopup(true);
    setSelectedParameterName(item.displayName);
  };

  const boundDataCallBack = (data, path, sourceParamValue, sourceParamUnitValue, sourceNodeId, taskName) => {
    let pathWithOutNodeLabel = "";
    if (taskName !== "" && taskName !== undefined) {
      let taskIndex = path.indexOf(taskName);
      if (taskIndex !== -1) {
        pathWithOutNodeLabel = path.slice(taskIndex + taskName.length);
      }
      let index = pathWithOutNodeLabel.indexOf(".");
      if (index !== -1) {
        pathWithOutNodeLabel =
          pathWithOutNodeLabel.slice(0, index) +
          pathWithOutNodeLabel.slice(index + 1); // Removes the character at the found index
      }
    }
    setOpenDataBindingPopup(false);
    const keyValue = addBindingToMetaData(props.inputMetaData, props.setInputMetaData, pathWithOutNodeLabel, sourceNodeId, sourceParamValue, sourceParamUnitValue);
    const newValue = {
      "value": `[[${keyValue}]]`,
      "unit_conversion": {
        "operator": data?.targetUnitOperatorValue ? data?.targetUnitOperatorValue : "",
        "operand": data?.targetUnitValue ? data?.targetUnitValue : data?.targetUnitValue === 0 ? 0 : "",
        "targetUnitValue": data?.Unit ? data?.Unit : "",
      },
      "isVectorGenerated": false,
      "isBinding": true,
      "path": path
    }
    let generalInputsData = props.modelData?.input?.general_inputs;
    Object.keys(generalInputsData).map((key) => {
      if (key === UC || key === CCOV) {
        generalInputsData[key].value = { ...generalInputsData[key].value, ...newValue }
      }
    });
    const modelData = {
      input: {
        air_clearance: props.modelData?.input?.air_clearance,
        general_inputs: generalInputsData,
        inserted_values: props.modelData?.input?.inserted_values,
        sipl_and_lipl_inputs: props.modelData?.input?.sipl_and_lipl_inputs,
        sipl_lipl_margins: props.modelData?.input?.sipl_lipl_margins,
      },
      output: props.modelData?.output,
    }
    props.setModelData(modelData);
    dispatch(updateControlPanelData({
      input: JSON.parse(JSON.stringify(modelData.input)),
      output: JSON.parse(JSON.stringify(modelData.output)),
    }));
    dispatch(setIsDirtyArresterTable(true));
    setUnitValue([]);
  };

  const resolveBoundedPath = (item) => {
    const aliaseData = getAliasesData(item, props.inputMetaData);
    const result = props.nodes.find(
      (e) => e.data.id == aliaseData.sourceNodeId
    );
    return `${result?.data?.label}.${aliaseData?.path}(${aliaseData?.sourceValue ? aliaseData?.sourceValue : EMPTY_VAL
      } ${aliaseData?.sourceUnit})`;
  };

  const handleBindingRightClick = (evt, obj, index) => {
    setBoundedPath(obj?.value.path);
    evt.preventDefault();
    setAnchorEl(evt.target.parentElement);
    const aliaseData = getAliasesData(obj?.value?.value, props.inputMetaData);
    const result = props.nodes.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    const parameterValues = {
      value: {
        value: obj.value.value,
        isBinding: true,
        unit_conversion: {
          operand: 1
        }
      },
    };
    setSelectedParameterName(obj.name);
    setBindingItemData({ ...parameterValues });
    setSourceNodeName(result?.data?.label);
    setUnitValue([]);
  };

  const onEditBindingHandler = () => {
    setOpenDataBindingPopup(true);
  };
  const onDeleteBindingHandler = () => {
    let generalInputsData = props.modelData?.input?.general_inputs;
    Object.keys(generalInputsData).map((key) => {
      if (key === UC || key === CCOV) {
        delete generalInputsData[key].value['unit_conversion'];
        delete generalInputsData[key].value['isVectorGenerated'];
        delete generalInputsData[key].value['isBinding'];
        generalInputsData[key].value.value = null;
        generalInputsData[key].value.isEnabled = false;
      }
    });
    const modelData = {
      input: {
        air_clearance: props.modelData?.input.air_clearance,
        general_inputs: generalInputsData,
        inserted_values: props.modelData?.input?.inserted_values,
        sipl_and_lipl_inputs: props.modelData?.input.sipl_and_lipl_inputs,
        sipl_lipl_margins: props.modelData?.input.sipl_lipl_margins,
      },
      output: props.modelData?.output,
    }
    props.setModelData(modelData);
    dispatch(updateControlPanelData({
      input: JSON.parse(JSON.stringify(modelData.input)),
      output: JSON.parse(JSON.stringify(modelData.output)),
    }));
    resetBindingData();
    setUnitValue([]);
  };

  const resetBindingData = () => {
    setSelectedParameterName("");
    setBindingItemData({});
    setSourceNodeName("");
    setBoundedPath("");
    setUnitValue([]);
  };

  return {
    onDeleteBindingHandler,
    onEditBindingHandler,
    setAnchorEl,
    anchorEl,
    boundedPath,
    handleBindingRightClick,
    resolveBoundedPath,
    selectedParameterName,
    bindingItemData,
    setBindingItemData,
    sourceNodeName,
    setSourceNodeName,
    unitValue,
    setUnitValue,
    boundDataCallBack,
    setOpenDataBindingPopup,
    bindingIconClickHandler,
    openDataBindingPopup,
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
    onInsertValuesClick,
    isLoading,
    checkAllErrors,
    selectedArresterTableRecord
  };
};
export default useArresterTable;
