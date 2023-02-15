import { PARAMETER, NODES, PROPS,NUMBER_REGX,FLOAT_REGX,VECTOR_REGX,STRING_REGX,COMPLEX_REGX,ERRORS_MESSAGES } from "../../core/constants";
import { useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";

const useDataModel = (props) => {
  const { modelData, setdata } = props;
  const [showTextModel, setShowTextModel] = useState(false);
  const [editInputInfo, setEditInputInfo] = useState();

  const processObjectToArray = (modelData) => {
    let output = [];
    Object.entries(modelData).forEach(item => {
      const [key, value] = item;
      if (Object.keys(value).length) {
        output.push(processNode(value, key));
      }
    })
    return output;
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
          case 'Float': errors = isCheckValidInput(value, errorRule, errors); break;
          case 'RangeCheck': errors = isCheckRaange(value, errorRule, errors); break;
        }
      }
      let splitPath = item.path.split('.');
      splitPath.splice(splitPath.length - 1, 1, ['isErrorMessages']);
      let errorPath = splitPath.join('.');
      if (errors.length) {
        setPropValue(modelData, errorPath, errors);
        setProcessedJson(processObjectToArray(modelData));
      } else {
        setPropValue(modelData, errorPath, []);
        setProcessedJson(processObjectToArray(modelData));
      }

    }
  }

  const isCheckRequired = (value, errorRule, errors) => {
    if(!value || value == 0) {
      errors.push(ERRORS_MESSAGES[errorRule.messageKey]);
    }
    return errors;
  }
  const isCheckValidInput = (value, errorRule, errors) => {
    if(value == 0) {
      errors.push(ERRORS_MESSAGES[errorRule.messageKey]);
    } else if(!value.match(NUMBER_REGX) && !value.match(STRING_REGX) && !value.match(FLOAT_REGX) && !value.match(VECTOR_REGX) && !value.match(COMPLEX_REGX)) {
      errors.push(ERRORS_MESSAGES[errorRule.messageKey]);
    }
    return errors;
  }
  
  const isCheckRaange = (value, errorRule, errors) => {
    if(value<errorRule.condition.minValue || value>errorRule.condition.maxValue) {
      errors.push(ERRORS_MESSAGES[errorRule.messageKey].replace('[MIN]',errorRule.condition.minValue).replace('[MAX]',errorRule.condition.maxValue));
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
  }
  const handleEditTextClick = (path, obj) => {
    const info = {
      path: obj.path,
      value: obj.value,
      isEnabled: obj.isEnabled,
      validation_rules: obj.validation_rules
    }
    setEditInputInfo(info);
    setShowTextModel(true);
  }
  const handleCancelDialog = () => {
    setShowTextModel(false);
  }
  const updateJson = (value, path, isValidate = false) => {
    updateModelJson(path, value, isValidate);
  }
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
    updateJson
  };
};

export default useDataModel;