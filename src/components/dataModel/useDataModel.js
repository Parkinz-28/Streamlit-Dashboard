import { useState, useEffect } from "react";
import jsonLogic from 'json-logic-js-enhanced';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";

import { DESCENDING, ASCENDING, ARROWDOWN, ARROWUP, ALIASES, PARAMETER, NODES, PROPS, ERRORS_MESSAGES, GROUP, BINDING, FLOAT, COMPLEX, UI_TYPE, VALUE, IS_ERROR_MESSAGE, EMPTY_VAL, MMT_TASKID, REQUIRED, EMPTY_VALUE } from "core/constants";
import { dataModelInputTypeEnum } from "core/enums";
import { updateModelDataJson, getEvaluatedValue, deleteModelDataJson, deleteAlieseJsonData } from "core/utilities/updateBindingDataUtilities";
import { isVectorSizeValid, resetRowsandColumns } from "core/utilities/vectorValidation";
import { hasCommaOrSemiColon, getValidationRuleErrors, isDimensionErrorExist, objectFilteringAndSorting } from "core/utilities/dataModelUtilities";
import { checkVector, convertArrayToVector } from "core/utilities/misc";
import { convertVectorArrayToString, hasAnEntry } from "core/utilities/misc";
import { setControlPanelStatus, setSaveDraftAggregator } from "pages/workflowManagement/useWorkspaceManagementSlice";
import { addBindingToMetaData, getAliasesData, resolveAlias } from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { setPropValue, currentParameterDownAndUpOrder, getNextUpAndDownGroupParam, getParsedValues } from "core/utilities/dataModelUtilities";
import { setCurrentSharingParams, setGenerateArresterData, setSelectedRecord, setToggleTableArresterWindow } from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { getToken } from "core/services/authService/authService";
import { getArresterData } from "core/services/executionService/ArresterUtils";
import { pythonUtilityApiRequest } from "core/services/authService/authConfig";
import { flattenJSON, getFilterdData } from "core/utilities/arresterTableUtilities";
import useSnackBarService from "core/utilities/useSnackBarService";
import { ComplexNumber } from "core/utilities/regex";

const useDataModel = (props) => {
  const { displayErrorSnackBar } = useSnackBarService();
  const { modelData, setdata } = props;
  const [showTextModel, setShowTextModel] = useState(false);
  const [editInputInfo, setEditInputInfo] = useState();
  const [pageErrorNodes, setPageErrorNodes] = useState([]);
  const [vectorSizeErrorNodes, setVectorSizeErrorNodes] = useState([]);
  const [bindingItemData, setBindingItemData] = useState({});
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [boundedPath, setBoundedPath] = useState({});
  const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
  const [unitValue, setUnitValue] = useState([]);
  const [title, setTitle] = useState("");
  const [anchorEl, setAnchorEl] = useState(null);
  const [parameter, setParameter] = useState([]);
  const [tempText, setTempText] = useState({});
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { instance } = useMsal();

  let isVectorSizeErrorFound = false;

  const [isLoading, setIsLoading] = useState(false);
  const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const formulaExpressionValues = useSelector((state) => state.formulasStore.expressions);
  const general_inputs = useSelector((store) => store.arresterTableStore.controlPanelData?.input?.general_inputs);
  let currentSharingFilterData = [];
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode);
  const InputGroups = objectFilteringAndSorting(JSON.parse(JSON.stringify(selectedTaskNodeDetails?.Input?.Input_jsonb || {})));

  useEffect(() => {
    if (!props.hidePopper) {
      setAnchorEl(null);
    }
  }, [props.hidePopper]);

  useEffect(() => {
    if (props.checkError || props.validateErrors) {
      props.setErrorCounter(0);
      if (props.isVectorValidationRequired) {
        resetRowsandColumns();
      }
      checkAllErrors(displayJson);
    }
  }, [props.checkError, props.validateErrors]);

  //  this keyDownHandler function will catch the ARROWDOWN and ARROWUP event and based on that it will get the current parameter and move the focus on that
  const keyDownHandler = (event, selectedParam) => {
    let resultParam;
    const pathSplit = selectedParam?.path?.split('.');
    if (event.key === ARROWDOWN) {
      resultParam = currentParameterDownAndUpOrder(pathSplit[0], selectedParam?.order, ASCENDING, parameter);
      if (Object.keys(resultParam).length === 0) {
        resultParam = getNextUpAndDownGroupParam(pathSplit[0], ASCENDING, parameter);
      }
    }
    if (event.key === ARROWUP) {
      resultParam = currentParameterDownAndUpOrder(pathSplit[0], selectedParam?.order, DESCENDING, parameter);
      if (Object.keys(resultParam).length === 0) {
        resultParam = getNextUpAndDownGroupParam(pathSplit[0], DESCENDING, parameter);
      }
    }
    const path = resultParam?.path?.split('.');
    let elementId = path ? path[1] + '-input1-input' : '';
    let element = document.getElementById(elementId);
    if (element !== null) {
      element.focus();
      setTimeout(function () { element.select(); }, 100);
    }
  };

  const processObjectToArray = (modelData) => {
    if (modelData !== undefined && modelData !== null) {
      let output = [];
      Object.entries(modelData).forEach(item => {
        const [key, value] = item;
        if (Object.keys(value).length) {
          output.push(processNode(value, key));
        }
      })
      return output;
    }
  };

  const processNode = (pNode, path) => {
    let nodeKey = pNode['type'] !== PARAMETER ? NODES : PROPS;
    Object.entries(pNode).forEach(item => {
      const [key, value] = item;
      if (value && typeof value !== 'string' && !value.length && key !== BINDING) {
        if (!pNode[nodeKey]) {
          pNode[nodeKey] = [];
        }
        let processedNode = processNode(value, path + '.' + key);
        if (pNode[nodeKey].indexOf(processedNode) === -1)
          pNode[nodeKey].push(processedNode);
      }
      if (key === BINDING) {
        if (pNode?.binding !== null) {
          pNode.value.value = getEvaluatedValue(pNode?.binding);
        }
      }
    });

    if (typeof pNode === 'object') {
      pNode['path'] = path;
    }
    return pNode;
  };

  const [processedJson, setProcessedJson] = useState(processObjectToArray(modelData));

  const checkAllErrors = (pJson) => {
    isVectorSizeErrorFound = false;
    setPageErrorNodes([]);
    let panelErrors = [];
    Object.values(pJson).forEach((item, index) => {
      if (item.type == GROUP) {
        const groupErrors = checkAllParametersErrors(item, index, Object.keys(pJson).length - 1);
        panelErrors = [...panelErrors, ...groupErrors];
      }
      if (isVectorSizeErrorFound) {
        updateVectorSizeValidationError()
      }
    });
    if (panelErrors.length === 0 && !isVectorSizeErrorFound) {
      props.setTriggerCalulate(!props.validateErrors);
    }
  }

  const isEnabledTextBox = (prop) => {
    return prop?.ui_type == dataModelInputTypeEnum.Textbox && prop.isEnabled
  }

  const checkAllParametersErrors = (param, index, length) => {
    let ruleErrors = [];
    Object.entries(param).forEach(([key, items], ind) => {
      if (items.type == PARAMETER) {
        if (typeof items === 'object' && items !== null && !Array.isArray(items)) {
          let mmtItemVal;
          if (
            items?.value?.value &&
            items?.value?.isBinding &&
            JSON.stringify(items?.value?.value).includes("[[") &&
            JSON.stringify(items?.value?.value).includes("]]")
          ) {
            const mmtItemValue = getAliasesData(
              items?.value?.value,
              props.inputMetaData
            );
            mmtItemVal = mmtItemValue?.sourceValue;
          } else {
            mmtItemVal = items?.value?.value;
          }
          let prop;
          if (mmtItemVal === undefined) {
            prop = props.taskId === MMT_TASKID ? (items?.tolPctMin?.value === EMPTY_VALUE || isNaN(items?.tolPctMin?.value)) ? { ...items.tolPctMin } : { ...items.tolPctMax } : { ...items.value }
          }
          else {
            prop = props.taskId === MMT_TASKID ? (mmtItemVal === EMPTY_VALUE || mmtItemVal === null || !ComplexNumber.test(mmtItemVal)) ? { ...items.value } : (items?.tolPctMin?.value === EMPTY_VALUE || isNaN(items?.tolPctMin?.value)) ? { ...items.tolPctMin } : { ...items.tolPctMax } : { ...items.value }
          }
          let isEnableTextbox = isEnabledTextBox(prop);
          if (isEnableTextbox) {
            if (prop.isFormulaGenerated) {
              const [output, keys, exp] = prop.path?.split(".");
              prop.value = formulaExpressionValues[keys]?.value?.toString();
            }
            if (prop?.isBinding) {
              prop.value = resolveAlias(prop?.value, props.inputMetaData?.aliases)
            }
            let paramruleErrors = getValidationRuleErrors(prop, props.isVectorValidationRequired, props.checkError);
            ruleErrors = [...ruleErrors, ...paramruleErrors];
            if (props.isVectorValidationRequired) {
              const stringValue = convertVectorArrayToString(prop?.value);
              if (isEligibleVectorProperty(prop)) {
                const isVectorSizeValidFlag = isVectorSizeValid(stringValue) && (props.checkError || props.validateErrors);
                if (isVectorSizeValidFlag) {
                  isVectorSizeErrorFound = true;
                }
              }
            }
            passingErrorsToParameters(prop, paramruleErrors);
          }
        }

      }
    });
    return ruleErrors.filter((ruleError) => ruleError != undefined);
  }

  const isEligibleVectorProperty = (prop) => {
    let enable = isEnabledTextBox(prop)
    let type = (prop.value_type === FLOAT || prop.value_type === COMPLEX)
    let entry = hasAnEntry(prop.value)
    let coma = hasCommaOrSemiColon(prop.value)
    return (enable && type && entry && coma)
  }

  const updateVectorSizeValidationError = () => {
    Object.values(displayJson).forEach((item, index) => {
      if (item.type == GROUP) {
        let param = item;
        Object.entries(param).forEach(([key, items]) => {
          if (items.type == PARAMETER) {
            const prop = { ...items?.value };
            // items.props.forEach((prop, i) => {
            if (prop && prop.hasOwnProperty('value') && prop?.ui_type === 'Textbox') {
              if (isEligibleVectorProperty(prop)) {
                const validationruleErrors = getValidationRuleErrors(prop, true);
                passingErrorsToParameters(prop, [ERRORS_MESSAGES['DimensionMismatch'], ...validationruleErrors]);
              }
            }
            // })
          }
        });
      }
    });
  }

  const handleIsDirty = () => {
    if (props.aggregatorPanel) {
      dispatch(setSaveDraftAggregator(true));
      props.setIsDirty(true);
    }
    else {
      props.setIsDirty(true);
      dispatch(setControlPanelStatus(true));
    }
  }

  const updateModelJson = (path, value, isValidate = false, rules = null) => {
    const parseValue = getParsedValues(value);
    if (isValidate) {
      if (hasAnEntry(value)) path.value = parseValue;
      let ruleErrors = isDimensionErrorExist(displayJson, path);
      const validationruleErrors = getValidationRuleErrors(path, props.isVectorValidationRequired);
      ruleErrors = [...ruleErrors, ...validationruleErrors];
      passingErrorsToParameters(path, ruleErrors);
      return false;
    }
    if (rules && rules.length) {
      rules.forEach((ruleCondation) => {
        let result = jsonLogic.apply(ruleCondation.condition, { "value": parseValue });
        const target = ruleCondation.target;
        target.forEach((item) => {
          setPropValue(modelData, item, result);
          let splitPath = item.split('.');
          splitPath.splice(splitPath.length - 1, 1, [UI_TYPE]);
          if (!result && getProperty(modelData, splitPath.join('.')) === dataModelInputTypeEnum.Textbox) {
            splitPath.splice(splitPath.length - 1, 1, [VALUE]);
            let valuePath = splitPath.join('.');
            splitPath.splice(splitPath.length - 1, 1, 'binding');
            let bindingPath = splitPath.join('.');
            splitPath.splice(splitPath.length - 2, 2, [IS_ERROR_MESSAGE]);
            let errorPath = splitPath.join('.');
            updateValue(null, splitPath[0], splitPath[1], "value", true);
            deleteModelDataJson(splitPath.splice(0, 2), BINDING, props.modelData);
            setPropValue(modelData, valuePath, '');
            setPropValue(modelData, bindingPath, null);
            setPropValue(modelData, errorPath, []);
            let errorPathIndex = pageErrorNodes.indexOf(errorPath);
            if (errorPathIndex !== -1) {
              pageErrorNodes.splice(errorPathIndex, 1);
            }
            setPageErrorNodes(pageErrorNodes);
            props.setErrorCounter(pageErrorNodes.length);
            props.setShowError(pageErrorNodes.length ? true : false);
          }
        });
      })
    }
    { !props.aggregatorPanel && setPropValue(modelData, path, parseValue) };
    setProcessedJson(processObjectToArray(modelData));
    setdata(modelData);
  };

  const getProperty = (obj, path) => {
    const getProp = (obj, parts) => {
      if (parts == undefined || parts.length == 0)
        return null;

      if (parts.length == 1) {
        return obj[parts[0]];
      }
      else {
        if (obj[parts[0]])
          return getProp(obj[parts[0]], parts.slice(1));
      }
    }
    var parts = path.split('.');
    return getProp(obj, parts);
  }

  const passingErrorsToParameters = (item, errors) => {
    let splitPath = item.path.split('.');
    splitPath.splice(splitPath.length - 1, 1, ['isErrorMessages']);
    let errorPath = splitPath.join('.');
    let errorPathIndex = pageErrorNodes.indexOf(errorPath);
    if (errorPathIndex === -1 && errors.length) {
      pageErrorNodes.push(errorPath);
    } else if (errorPathIndex !== -1 && !errors.length) {
      pageErrorNodes.splice(errorPathIndex, 1);
    }
    if (!props.aggregatorPanel) {
      setPropValue(modelData, errorPath, errors)
    } else if (props.aggregatorPanel && item?.value === "") {
      setPropValue(modelData, errorPath, [])
    } else if (props.aggregatorPanel && item?.value !== "") {
      setPropValue(modelData, errorPath, errors)
    }
    setPageErrorNodes(pageErrorNodes);
    setVectorSizeErrorNodes(vectorSizeErrorNodes);
    props.setErrorCounter(pageErrorNodes.length);
    props.setShowError(pageErrorNodes.length ? true : false);
    setProcessedJson(processObjectToArray(modelData));
  }


  const displayJson = processObjectToArray(props.modelData);

  const getFilterData = (data, key) => {
    let output = data.filter(item => { return item.type === key });
    output = output.sort((a, b) => { return a['order'] - b['order'] });
    return output;
  };

  const handleOutputValues = (input) => {
    if (Array.isArray(input))
      return convertArrayToVector(input);
    else if (input === null)
      return EMPTY_VAL;
    else
      return input;
  };

  const handleEditTextClick = (obj, groupKey, valueKey) => {
    const value = checkVector(obj?.value);
    const info = {
      ...obj.value,
      value: resolveAlias(value, props.inputMetaData?.aliases),
      displayName: obj.displayName,
      groupKey: groupKey,
      valueKey: valueKey,
    }
    setEditInputInfo(info);
    setShowTextModel(true);
  };

  const handleCancelDialog = () => {
    setShowTextModel(false);
  };

  const updateJson = (value, path, isValidate = false) => {
    updateModelJson(path, value, isValidate);
  };

  const updateBindingDataInJson = (path, key, value, isEmpty = false, isUpdateDropdown = false) => {
    updateModelDataJson(path, key, value, modelData, isUpdateDropdown);
    if (!isUpdateDropdown) {
      let key1 = path[0];
      let key2 = path[1];
      let rules = modelData[key1][key2]?.value?.validation_rules;
      let isRequired = rules && rules?.filter(e => e.type === REQUIRED);
      let errorPath = path.join('.');
      errorPath = errorPath + '.' + IS_ERROR_MESSAGE;
      let errorPathIndex = pageErrorNodes.indexOf(errorPath);
      if ((props.aggregatorPanel === true && isEmpty === true) || (isRequired && isRequired?.length > 0)) {
        if (errorPathIndex === -1) {
          pageErrorNodes.push(errorPath);
        }
        setPropValue(modelData, errorPath, [ERRORS_MESSAGES['Required']]);
      } else {
        if (errorPathIndex !== -1) {
          pageErrorNodes.splice(errorPath, 1);
        }
        { !props.aggregatorPanel && setPropValue(modelData, errorPath, []) };
      }
      setPageErrorNodes(pageErrorNodes);
      props.setErrorCounter(pageErrorNodes.length);
      props.setShowError(pageErrorNodes.length ? true : false);
    }
  };

  const hasBinding = (item) => {
    return item?.binding?.path || item?.value?.isFormulaGenerated || item?.value?.isBinding || item?.value?.isVectorGenerated;
  }

  // get the source node object value
  const sourceNodePathName = (item) => {
    const aliaseData = getAliasesData(item?.value?.value, props.inputMetaData);
    const result = props?.nodes?.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    return result;
  };

  // Navigate the binding source and open the control panel
  const handleBindNavigation = (e, item) => {
    const selectedNodeData = sourceNodePathName(item);
    props.openControlPanelClick(e, selectedNodeData);
  };

  // On Right Click open edit/delete popup
  const handleBindingRightClick = (event, item) => {
    event.preventDefault();
    setBoundedPath(item?.path)
    props.setHidePopper(true);
    setTitle(item?.displayName);
    const selectedUnitVal = item?.value?.unit_conversion?.targetUnitValue;
    item?.guiunit?.options.map((val, index) => {
      setUnitValue(prevValue => [...prevValue, { id: index, label: val, selected: selectedUnitVal === val && true }]);
    });
    setAnchorEl(event.target.parentElement);
    setSourceNodeName(sourceNodePathName(item)?.data?.label);
    setBindingItemData(item)
  }


  //get the completed bounded path
  const boundedPathValue = (item) => {
    let splitPath = item.path.split('.');
    splitPath.push('isErrorMessages');
    let errorPath = splitPath.join('.');
    const result = sourceNodePathName(item);
    const aliaseData = getAliasesData(item?.value?.value, props.inputMetaData);
    let errorPathIndex = pageErrorNodes.indexOf(errorPath);
    let isRequired = item?.value?.validation_rules?.find(rule => rule.type === REQUIRED);
    if ((aliaseData?.sourceValue === "" || aliaseData?.sourceValue === EMPTY_VAL || aliaseData?.sourceValue === null) && isRequired !== undefined) {
      if (errorPathIndex === -1) {
        pageErrorNodes.push(errorPath);
      }
      setPropValue(modelData, errorPath, [ERRORS_MESSAGES[t('Required')]]);
    } else if (!props.aggregatorPanel && isNaN(aliaseData?.sourceValue)) {
      setPropValue(modelData, errorPath, [ERRORS_MESSAGES[t('InvalidInput')]]);
    } else if (aliaseData !== "") {
      if (errorPathIndex !== -1) {
        pageErrorNodes.splice(errorPathIndex, 1);
      }
      if (!props.aggregatorPanel) {
        setPropValue(modelData, errorPath, []);
      } else if (props.aggregatorPanel) {
        if (aliaseData?.sourceValue === "" || aliaseData?.sourceValue === EMPTY_VAL || aliaseData?.sourceValue === null) {
          setPropValue(modelData, errorPath, [ERRORS_MESSAGES[t('Required')]]);
          pageErrorNodes.push(errorPath);
        } else if (aliaseData?.sourceValue !== "" && aliaseData?.sourceValue !== undefined && isNaN(aliaseData?.sourceValue)) {
          setPropValue(modelData, errorPath, [ERRORS_MESSAGES[t('InvalidInput')]]);
          pageErrorNodes.push(errorPath);
        }
      }
    }
    props.setErrorCounter(pageErrorNodes.length);
    props.setShowError(pageErrorNodes.length ? true : false);
    return `${result?.data?.label}.${aliaseData?.path}(${aliaseData?.sourceValue ? aliaseData?.sourceValue : EMPTY_VAL} ${aliaseData?.sourceUnit})`
  };

  // Get data from binding component and update the json
  const boundDataCallBack = (data, boundpath, sourceParamValue, sourceParamUnitValue, sourceNodeId, taskName) => {
    if (isNaN(sourceParamValue) && sourceParamValue !== EMPTY_VAL) {
      displayErrorSnackBar(t("BindingDataTypeErrorMsg"));
      return;
    }
    setOpenDataBindingDialog(false);
    let pathWithOutNodeLabel;
    if (taskName !== "" && taskName !== undefined) {
      let taskIndex = boundpath.indexOf(taskName);
      if (taskIndex !== -1) {
        pathWithOutNodeLabel = boundpath.slice(taskIndex + taskName.length);
      }
      let index = pathWithOutNodeLabel.indexOf(".");
      if (index !== -1) {
        pathWithOutNodeLabel = pathWithOutNodeLabel.slice(0, index) + pathWithOutNodeLabel.slice(index + 1); // Removes the character at the found index
      }
    }
    const keyValue = addBindingToMetaData(props.inputMetaData, props.setInputMetaData, pathWithOutNodeLabel, sourceNodeId, sourceParamValue, sourceParamUnitValue);
    const newValue = {
      "value": `[[${keyValue}]]`,
      "unit_conversion": {
        "operator": data?.targetUnitOperatorValue ? data?.targetUnitOperatorValue : "",
        "operand": data?.targetUnitValue ? data?.targetUnitValue : data?.targetUnitValue === 0 ? 0 : "",
        "targetUnitValue": data?.Unit ? data?.Unit : "",
      },
      "isVectorGenerated": false,
      "isBinding": true
    }

    const newPath = boundedPath?.split(".");
    if (sourceParamValue !== EMPTY_VAL) {
      updateBindingDataInJson(newPath, "value", newValue);
    } else {
      updateBindingDataInJson(newPath, "value", newValue, true);
    }
    setUnitValue([]);
    handleIsDirty();
  };

  // Calculate the unit conversion value
  const boundedValue = (item) => {
    if (item?.value?.isVectorGenerated) {
      return item?.value?.value;
    }
    let outPut;
    const aliaseData = getAliasesData(item?.value?.value, props.inputMetaData);
    // Unit Conversion may require in future so ot removeing this code. 
    // if(aliaseData?.sourceValue && aliaseData?.sourceValue !== EMPTY_VAL && !isNaN(item?.value?.unit_conversion?.operand) && item?.value?.unit_conversion?.operator !== undefined && item?.value?.unit_conversion?.operator !== "" && item?.value?.unit_conversion?.operand !== undefined && item?.value?.unit_conversion?.operand !== ""){
    //     try{
    //         outPut = evaluate(aliaseData.sourceValue + item?.value?.unit_conversion?.operator + parseFloat(item?.value?.unit_conversion?.operand));
    //     }catch(error){
    //     };
    // }else{
    outPut = aliaseData?.sourceValue?.toString().length > 0 ? aliaseData?.sourceValue : EMPTY_VAL;
    //}
    return outPut;
  };

  // Open the data bidning dialog
  const handleDataBinding = () => {
    setOpenDataBindingDialog(true);
  };

  const handleBinidngBtnClick = (parameter) => {
    if (parameter?.value !== null && parameter?.value !== undefined && parameter?.value?.value_type !== FLOAT) {
      displayErrorSnackBar(t("BindingDataTypeErrorMsg"));
    } else {
      setBindingItemData({});
      setSourceNodeName("");
      setBoundedPath(parameter?.path)
      handleDataBinding();
      setTitle(parameter?.displayName);
      const selectedUnitVal = parameter?.guiunit?.value;
      parameter?.guiunit?.options.map((val, index) => {
        setUnitValue(prevValue => [...prevValue, { id: index, label: val, selected: selectedUnitVal === val && true }]);
      });
    }
  }

  const updateValue = (value, groupKey, valueKey, category, conditionalDelete = false) => {
    const index = parameter.findIndex((e) => e.groupKey === groupKey);
    const newItems = [...parameter]
    newItems[index][valueKey][category].value = value;
    if (conditionalDelete) {
      newItems[index][valueKey][category].isBinding = false;
      const groupIndex = parameter.sort((a, b) => a.order - b.order).findIndex((e) => e.groupKey === groupKey);
      const paramIndex = Object.entries(parameter[groupIndex]).filter(parameter => parameter[1]?.type === PARAMETER).sort((a, b) => a[1]?.order - b[1]?.order).findIndex((e) => e[0] === valueKey);
      setTimeout(() => {
        setTempText({ value: value, index: paramIndex, groupIndex: groupIndex });
      }, 100);
    }
    setParameter(newItems);
  }

  const onEditBindingHandler = () => {
    setOpenDataBindingDialog(true);
  }

  const onDeleteBindingHandler = () => {
    const path = boundedPath?.split(".");
    const deleteEdgesFunction = getCanvasDetails?.deleteEdgesFunction;
    deleteAlieseJsonData(ALIASES, bindingItemData?.value?.value, props.inputMetaData, deleteEdgesFunction);
    deleteModelDataJson(path, VALUE, modelData);
    const errorCheck = path?.join(".") + ".isErrorMessages";
    const index = pageErrorNodes?.indexOf(errorCheck);
    if (index !== -1) {
      pageErrorNodes?.splice(index, 1);
    }
    props.setErrorCounter(pageErrorNodes.length);
    setUnitValue([]);
    handleIsDirty();
  }

  const generateArresterData = () => {
    let payload = flattenJSON(general_inputs, props?.inputMetaData?.aliases);
    dispatch(setSelectedRecord());
    setIsLoading(true);
    getToken(instance, pythonUtilityApiRequest).then((data) => {
      let token = data?.accessToken;
      getArresterData(token, payload).then((response) => {
        if (response?.data?.error) {
          setIsLoading(false);
          displayErrorSnackBar(response?.data?.error);
        } else {
          setIsLoading(false);
          let arresterTable = response?.data;
          getFilterdData(modelData?.general_inputs, currentSharingFilterData);
          getFilterdData(modelData?.sipl_and_lipl_inputs, currentSharingFilterData);
          dispatch(setCurrentSharingParams(currentSharingFilterData));
          dispatch(setGenerateArresterData(arresterTable));
          dispatch(setToggleTableArresterWindow(true));
        }
      });
    });
  }

  return {
    keyDownHandler,
    getFilterData,
    updateModelJson,
    processedJson,
    displayJson,
    handleEditTextClick,
    handleOutputValues,
    showTextModel,
    handleCancelDialog,
    editInputInfo,
    setShowTextModel,
    updateJson,
    updateBindingDataInJson,
    handleBinidngBtnClick,
    setOpenDataBindingDialog,
    openDataBindingDialog,
    bindingItemData,
    setBindingItemData,
    unitValue,
    setUnitValue,
    title,
    sourceNodeName,
    setSourceNodeName,
    boundDataCallBack,
    hasBinding,
    boundedPathValue,
    boundedValue,
    handleBindNavigation,
    handleBindingRightClick,
    anchorEl,
    setAnchorEl,
    boundedPath,
    handleIsDirty,
    parameter,
    setParameter,
    updateValue,
    tempText,
    setTempText,
    onEditBindingHandler,
    onDeleteBindingHandler,
    formulaExpressionValues,
    generateArresterData,
    isLoading,
    MMT_TASKID,
    InputGroups,
    selectedTaskNodeDetails
  };
};

export default useDataModel;