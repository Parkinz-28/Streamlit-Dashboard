import { PARAMETER, NODES, PROPS, ERRORS_MESSAGES, INVALID_VALUE, GROUP, BINDING, VECTOR, STRING, UI_TYPE, VALUE, IS_ERROR_MESSAGE} from "../../core/constants";
import { useState, useEffect } from "react";
import {checkInputType} from "../../core/utilities/valueTypeValidation";
import { dataModelInputTypeEnum, vectorType } from "../../core/enums";
import jsonLogic from 'json-logic-js-enhanced';
import { updateModelDataJson } from "../../core/utilities/updateBindingDataUtilities";
import { getVectorType, isVectorSizeValid, trimSpecialchars, resetRowsandColumns } from "../../core/utilities/vectorValidation";

const useDataModel = (props) => {
  const { modelData, setdata } = props;
  const [showTextModel, setShowTextModel] = useState(false);
  const [editInputInfo, setEditInputInfo] = useState();
  const [pageErrorNodes,setPageErrorNodes] = useState([]);
  const [vectorSizeErrorNodes,setVectorSizeErrorNodes] = useState([]);
  let hasVectorSizeError = false;
  useEffect(() => {
    if (props.checkError) {
      props.setErrorCounter(0);
      if (props.isVectorValidationRequired) {
        resetRowsandColumns();
      }
      checkAllErrors(displayJson);
    }
  }, [props.checkError]);

  const processObjectToArray = (modelData) => {
    if(modelData !== undefined  && modelData !== null){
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
    });

    if (typeof pNode === 'object') pNode['path'] = path;
    return pNode;
  };

  const [processedJson, setProcessedJson] = useState(processObjectToArray(modelData));
  
  const checkAllErrors = (pJson) => {
    Object.values(pJson).forEach((item, index) => {
      if (item.type == GROUP) {
        checkAllParametersErrors(item.nodes, index, Object.keys(pJson).length - 1);
      }
    });
  }

  const checkAllParametersErrors = (param, index, length) => {
    param.forEach((items, ind) => {
      if (items.type == PARAMETER) {
        items.props.forEach((prop, i) => {
          if (prop.ui_type == dataModelInputTypeEnum.Textbox && prop.isEnabled && !prop.binding?.path) {
            if(hasVectorSizeError &&  props.isVectorValidationRequired){
             validateVectorParameter(prop,prop.value);
             return;
            }
            validateInput(prop, prop.value);
          }
        });
        if (length === index && param.length - 1 == ind) {
          props.setTriggerCalulate(true);
        }
      }
    });
  }

  const updateModelJson = (path, value, isValidate = false, rules = null) => {
    if (isValidate) {
      validateInput(path, value);
      return false;
    }
    if (rules && rules.length) {
      rules.forEach((ruleCondation)=>{
        let result = jsonLogic.apply(ruleCondation.condition, { "value": value });
        const target = ruleCondation.target;
        target.forEach((item) => {
          setPropValue(modelData, item, result);
          let splitPath = item.split('.');
          splitPath.splice(splitPath.length - 1, 1, [UI_TYPE]);
          if(!result && getProperty(modelData, splitPath.join('.')) === dataModelInputTypeEnum.Textbox) {
            splitPath.splice(splitPath.length - 1, 1, [VALUE]);
            let valuePath = splitPath.join('.');
            splitPath.splice(splitPath.length - 1, 1, 'binding');
            let bindingPath = splitPath.join('.');
            splitPath.splice(splitPath.length - 2, 2, [IS_ERROR_MESSAGE]);
            let errorPath = splitPath.join('.');
            setPropValue(modelData, valuePath, '');
            setPropValue(modelData, bindingPath, null);
            setPropValue(modelData, errorPath, []);
            let errorPathIndex = pageErrorNodes.indexOf(errorPath);
            if(errorPathIndex !== -1) {
              pageErrorNodes.splice(errorPath,1);
            }
            setPageErrorNodes(pageErrorNodes);
            props.setErrorCounter(pageErrorNodes.length);
            props.setShowError(pageErrorNodes.length ? true : false);
          }
        });
      })
    }
    setPropValue(modelData, path, value);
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

  const validateVectorParameter = (item,value) => {
    let errors = [];

    if(getVectorType(value) === vectorType.INVALID_VECTOR && item.value_type !== STRING){
      errors.push(ERRORS_MESSAGES['InvalidVector']);
    }
    if(checkInputType(value) === VECTOR && item.value_type !== STRING){
      errors.push(ERRORS_MESSAGES['DimensionMismatch']);
    }
      passingErrorsToParameters(item,errors);
  }
  const validateInput = (item, value) => {
    let errors = [];
    if (item.validation_rules && item.validation_rules.length) {
      for (let errorRule of item.validation_rules) {
        switch (errorRule.type) {
          case 'Required': errors = isCheckRequired(value, errorRule, errors); break;
          case 'InputCheck': errors = isCheckValidInput(value, errorRule, errors); break;
          case 'RangeCheck': errors = isCheckRaange(value, errorRule, errors); break;
        }
      }
    } 
    if (props.isVectorValidationRequired && item.value_type !== STRING) {
      let path = item.path.split('.');
      path.splice(path.length - 1, 1, ['isErrorMessages']);
      let errorPath = path.join('.')
      let valueType = getVectorType(value);
      if(valueType === vectorType.SCALAR){ 
        value = trimSpecialchars(value);
      }else if(valueType === vectorType.INVALID_VECTOR){
        errors.push(ERRORS_MESSAGES['InvalidVector']);
      }
      if (isVectorSizeValid(value) && !hasVectorSizeError && props.checkError) {
         //passing error to the parameter where the vector size error was found
        errors.push(ERRORS_MESSAGES['DimensionMismatch']);
        hasVectorSizeError = true;
        checkAllErrors(displayJson);
      }else if(vectorSizeErrorNodes.length && vectorSizeErrorNodes.includes(errorPath) && !props.checkError && checkInputType(value) === VECTOR){
        errors.push(ERRORS_MESSAGES['DimensionMismatch']);
      }
    } 
    passingErrorsToParameters(item,errors);
  }
  const passingErrorsToParameters=(item,errors) =>{
    let splitPath = item.path.split('.');
    splitPath.splice(splitPath.length - 1, 1, ['isErrorMessages']);
    let errorPath = splitPath.join('.');
    let errorPathIndex = pageErrorNodes.indexOf(errorPath);
    if(errorPathIndex === -1 && errors.length) {
      pageErrorNodes.push(errorPath);
    } else if(errorPathIndex !== -1 && !errors.length) {
      if(vectorSizeErrorNodes.length && props.checkError){
        vectorSizeErrorNodes.splice(errorPath,1);
      }
      pageErrorNodes.splice(errorPath,1);
    }
    if(errors[0] ===  ERRORS_MESSAGES['DimensionMismatch'] && !vectorSizeErrorNodes.includes(errorPath) && pageErrorNodes.includes(errorPath)){
      vectorSizeErrorNodes.push(errorPath);
    }
    setPropValue(modelData, errorPath, errors);
    setPageErrorNodes(pageErrorNodes);
    setVectorSizeErrorNodes(vectorSizeErrorNodes);
    props.setErrorCounter(pageErrorNodes.length);  
    props.setShowError(pageErrorNodes.length?true:false);
    setProcessedJson(processObjectToArray(modelData));
  }
  const isCheckRequired = (value, errorRule, errors) => {
    if(value?.length === 0 || value == null || value == undefined) {
      errors.push(ERRORS_MESSAGES[errorRule.messageKey]);
    }
    return errors;
  }

  const isCheckValidInput = (value, errorRule, errors) => {
    if(checkInputType(value)  != errorRule?.condition?.type) {
      errors.push(ERRORS_MESSAGES[errorRule.messageKey]);
    }
    return errors;
  }
  
  const isCheckRaange = (value, errorRule, errors) => {
    if (isNaN(value)) {
      errors.push(INVALID_VALUE);
    }
    else {
      if (parseFloat(value) < errorRule?.condition?.minValue || (value === "" && errorRule?.condition?.minValue !== undefined)) {
        errors.push(ERRORS_MESSAGES[errorRule.messageKey][0].replace('[MIN]', errorRule?.condition?.minValue));
      }
      if (parseFloat(value) > errorRule?.condition?.maxValue || (value === "" && errorRule?.condition?.maxValue !== undefined)) {
        errors.push(ERRORS_MESSAGES[errorRule.messageKey][1].replace('[MAX]', errorRule?.condition?.maxValue));
      }
      if (parseFloat(value) === errorRule?.condition?.excluded || (value === "" && errorRule?.condition?.excluded !== undefined)) {
        errors.push(ERRORS_MESSAGES[errorRule.messageKey][2].replace('[VALUE]', errorRule?.condition?.excluded))
      }
    }
    return errors;
  }

  const setPropValue = (obj, path, value) => {
    const getProperty = (obj, parts, value) => {
      if (parts == undefined || parts.length == 0)
        return null;
      if (parts.length == 1) {
        obj[parts[0]] = value;
        return obj[parts[0]];
      }
      else {
        if (obj[parts[0]])
          return getProperty(obj[parts[0]], parts.slice(1), value);
      }
    }
    const parts = path.split('.');
    return getProperty(obj, parts, value);
  }

  
  const displayJson = processObjectToArray(props.modelData);

  const getFilterData = (data, key) => {
    let output = data.filter(item => { return item.type === key });
    output = output.sort((a,b)=>{return a['order']-b['order']});
    return output;
  };
  
  const handleEditTextClick = (obj, displayName) => {
    const info = {
      path: obj.path,
      value: obj.value,
      isEnabled: obj.isEnabled,
      validation_rules: obj.validation_rules,
      value_type: obj.value_type,
      displayName: displayName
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

  const updateBindingDataInJson = (path, key, value)=>{
    updateModelDataJson(path, key, value, modelData);
    if(props.errorCounter > 0) {
      props.setErrorCounter(props.errorCounter-1)
    }
  };

  return {
    getFilterData,
    updateModelJson,
    processedJson,
    displayJson,
    handleEditTextClick,
    showTextModel,
    handleCancelDialog,
    editInputInfo,
    setShowTextModel,
    updateJson,
    updateBindingDataInJson
  };
};

export default useDataModel;