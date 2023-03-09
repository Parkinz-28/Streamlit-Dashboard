import { PARAMETER, NODES, PROPS, ERRORS_MESSAGES, INVALID_VALUE, GROUP, BINDING, VECTOR } from "../../core/constants";
import { useState, useEffect } from "react";
import {checkInputType} from "../../core/utilities/valueTypeValidation";
import { dataModelInputTypeEnum } from "../../core/enums";
import jsonLogic from 'json-logic-js-enhanced';
import { updateModelDataJson } from "../../core/utilities/updateBindingDataUtilities";
import { getVectorType, isVectorSizeValid, trimSpecialchars, resetRowsandColumns } from "../../core/utilities/vectorValidation";

const useDataModel = (props) => {
  const { modelData, setdata } = props;
  const [showTextModel, setShowTextModel] = useState(false);
  const [editInputInfo, setEditInputInfo] = useState();
  const [pageErrorNodes,setPageErrorNodes] = useState([]);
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
          if(!result) {
            let splitPath = item.split('.');
            splitPath.splice(splitPath.length - 1, 1, ['value']);
            let valuePath = splitPath.join('.');
            splitPath.splice(splitPath.length - 2, 2, ['isErrorMessages']);
            let errorPath = splitPath.join('.');
            setPropValue(modelData, valuePath, '');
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

  const validateInput = (item, value) => {
    let errors = [];
    if(getVectorType(value) === 'SCALAR'){ 
      value = trimSpecialchars(value);
    }
    if (item.validation_rules && item.validation_rules.length) {
      for (let errorRule of item.validation_rules) {
        switch (errorRule.type) {
          case 'Required': errors = isCheckRequired(value, errorRule, errors); break;
          case 'InputCheck': errors = isCheckValidInput(value, errorRule, errors); break;
          case 'RangeCheck': errors = isCheckRaange(value, errorRule, errors); break;
        }
      }
    } else if (props.isVectorValidationRequired && props.checkError) {
      if (isVectorSizeValid(value)) {
        errors.push(ERRORS_MESSAGES['DimensionMismatch']);
      } else {
        errors = isCheckRequired(value, { messageKey: "Required" }, errors);
      }
    }
    let splitPath = item.path.split('.');
    splitPath.splice(splitPath.length - 1, 1, ['isErrorMessages']);
    let errorPath = splitPath.join('.');
    let errorPathIndex = pageErrorNodes.indexOf(errorPath);
    if(errorPathIndex === -1 && errors.length) {
      pageErrorNodes.push(errorPath);
    } else if(errorPathIndex !== -1 && !errors.length) {
      pageErrorNodes.splice(errorPath,1);
    }

    setPropValue(modelData, errorPath, errors);
    setPageErrorNodes(pageErrorNodes);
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
    return output;
  };
  
  const handleEditTextClick = (obj) => {
    const info = {
      path: obj.path,
      value: obj.value,
      isEnabled: obj.isEnabled,
      validation_rules: obj.validation_rules,
      value_type: obj.value_type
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