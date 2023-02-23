import { PARAMETER, NODES, PROPS, ERRORS_MESSAGES, INVALID_VALUE, GROUP } from "../../core/constants";
import { useState, useEffect } from "react";
import {checkInputType} from "../../core/utilities/valueTypeValidation";
import { dataModelInputTypeEnum } from "../../core/enums";

const useDataModel = (props) => {
  const { modelData, setdata } = props;
  const [showTextModel, setShowTextModel] = useState(false);
  const [editInputInfo, setEditInputInfo] = useState();

  useEffect(() => {
    if (props.checkError) {
      props.setErrorCounter(0);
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
      if (typeof value !== 'string' && !value.length) {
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
          if (prop.ui_type == dataModelInputTypeEnum.Textbox && prop.validation_rules && prop.validation_rules.length) {
            validateInput(prop, prop.value);
          }
        });
        if (length === index && param.length - 1 == ind) {
          props.setTriggerCalulate(true);
        }
      }
    });
  }

  const updateModelJson = (path, value, isValidate = false) => {
    if (isValidate) {
      validateInput(path, value);
      return false;
    }
    setPropValue(modelData, path, value);
    setProcessedJson(processObjectToArray(modelData));
    setdata(modelData);
  };

  const validateInput = (item, value) => {
    if (item.validation_rules && item.validation_rules.length) {
      let errors = [];
      for (let errorRule of item.validation_rules) {
        switch (errorRule.type) {
          case 'Required': errors = isCheckRequired(value, errorRule, errors); break;
          case 'InputCheck': errors = isCheckValidInput(value, errorRule, errors); break;
          case 'RangeCheck': errors = isCheckRaange(value, errorRule, errors); break;
        }
      }
      let splitPath = item.path.split('.');
      splitPath.splice(splitPath.length - 1, 1, ['isErrorMessages']);
      let errorPath = splitPath.join('.');
      if (errors.length) {
        let count = props.errorCounter + 1;
        props.setErrorCounter(count);  
        props.setShowError(true);
        setPropValue(modelData, errorPath, errors);
      } else {
        setPropValue(modelData, errorPath, []);
      }
      setProcessedJson(processObjectToArray(modelData));
    }
  }

  const isCheckRequired = (value, errorRule, errors) => {
    if(value.length === 0) {
      errors.push(ERRORS_MESSAGES[errorRule.messageKey]);
    }
    return errors;
  }

  const isCheckValidInput = (value, errorRule, errors) => {
    if(checkInputType(value) == INVALID_VALUE) {
      errors.push(ERRORS_MESSAGES[errorRule.messageKey]);
    }
    return errors;
  }
  
  const isCheckRaange = (value, errorRule, errors) => {
    if (parseFloat(value) < errorRule?.condition?.minValue || (value === "" && errorRule?.condition?.minValue !== undefined)) {
      errors.push(ERRORS_MESSAGES[errorRule.messageKey][0].replace('[MIN]', errorRule?.condition?.minValue));
    }
    if (parseFloat(value) > errorRule?.condition?.maxValue || (value === "" && errorRule?.condition?.maxValue !== undefined)) {
      errors.push(ERRORS_MESSAGES[errorRule.messageKey][1].replace('[MAX]', errorRule?.condition?.maxValue));
    }
    if (parseFloat(value) === errorRule?.condition?.excluded || (value === "" && errorRule?.condition?.excluded !== undefined)) {
      errors.push(ERRORS_MESSAGES[errorRule.messageKey][2].replace('[VALUE]', errorRule?.condition?.excluded))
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

  const handleEditTextClick = (path, obj) => {
    const info = {
      path: obj.path,
      value: obj.value,
      isEnabled: obj.isEnabled,
      validation_rules: obj.validation_rules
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
    let targetObj = modelData;
    console.log(path.length);
    for (let i = 0; i < path.length ; i++) {
      const key = path[i];
      if (!targetObj.hasOwnProperty(key)) {
        targetObj[key] = {};
      }
      targetObj = targetObj[key];
    }
    if (targetObj.hasOwnProperty(key)) {
      targetObj[key] = value;
    } else {
      targetObj[key] = value;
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