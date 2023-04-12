import { PARAMETER, NODES, PROPS, ERRORS_MESSAGES, GROUP, BINDING, FLOAT,COMPLEX, UI_TYPE, VALUE, IS_ERROR_MESSAGE} from "../../core/constants";
import { useState, useEffect } from "react";
import { dataModelInputTypeEnum } from "../../core/enums";
import jsonLogic from 'json-logic-js-enhanced';
import { updateModelDataJson } from "../../core/utilities/updateBindingDataUtilities";
import { isVectorSizeValid, resetRowsandColumns } from "../../core/utilities/vectorValidation";
import { hasCommaOrSemiColon, getValidationRuleErrors, isDimensionErrorExist } from "../../core/utilities/dataModelUtilities";
import { checkVector } from "../../core/utilities/misc";
import { convertVectorArrayToString, hasAnEntry } from "../../core/utilities/misc";

const useDataModel = (props) => {
  const { modelData, setdata } = props;
  const [showTextModel, setShowTextModel] = useState(false);
  const [editInputInfo, setEditInputInfo] = useState();
  const [pageErrorNodes,setPageErrorNodes] = useState([]);
  const [vectorSizeErrorNodes,setVectorSizeErrorNodes] = useState([]);
  let isVectorSizeErrorFound=false;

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
    isVectorSizeErrorFound=false;
    setPageErrorNodes([]);
    Object.values(pJson).forEach((item, index) => {
      if (item.type == GROUP) {
        checkAllParametersErrors(item.nodes, index, Object.keys(pJson).length - 1);
      }
      if(isVectorSizeErrorFound){
        updateVectorSizeValidationError()
      }  
    });
  }

  const isEnabledTextBox = (prop) => {
    return prop.ui_type == dataModelInputTypeEnum.Textbox && prop.isEnabled
  }

  const checkAllParametersErrors = (param, index, length) => {
    param.forEach((items, ind) => {
      if (items.type == PARAMETER) {
        items.props.forEach((prop, i) => {
          let isEnableTextbox = isEnabledTextBox(prop);
          if (isEnableTextbox) {
              let ruleErrors= getValidationRuleErrors(prop,props.isVectorValidationRequired,props.checkError);
              if(props.isVectorValidationRequired){
                  const stringValue=convertVectorArrayToString(prop?.value);
                  if(isEligibleVectorProperty(prop)){
                    const isVectorSizeValidFlag = isVectorSizeValid(stringValue) && props.checkError; 
                    if(isVectorSizeValidFlag){
                      isVectorSizeErrorFound=true;
                    }
                  }
              }
              passingErrorsToParameters(prop,ruleErrors);
          }
        });
        if (length === index && param.length - 1 == ind) {
          props.setTriggerCalulate(true);
        }
      }
    });
  }

  const isEligibleVectorProperty = (prop)=>{
    return isEnabledTextBox(prop)
    && (prop.value_type === FLOAT || prop.value_type === COMPLEX)
    && hasAnEntry(prop.value)
    && hasCommaOrSemiColon(prop.value)
  }
  
  const updateVectorSizeValidationError = () =>{
    Object.values(displayJson).forEach((item, index) => {
      if (item.type == GROUP) {
        let param = item.nodes;
        param.forEach((items) => {
          if (items.type == PARAMETER) {
            items.props.forEach((prop, i) => {
              if(prop.hasOwnProperty('value') && prop?.ui_type === 'Textbox'){
                if (isEligibleVectorProperty(prop)) {
                  passingErrorsToParameters(prop,[ERRORS_MESSAGES['DimensionMismatch']]);
                }
              }
            })
          }
        });
      }
    });
  } 

  const updateModelJson = (path, value, isValidate = false, rules = null) => {
    if (isValidate) {
      if(hasAnEntry(value)) path.value=value;
      let ruleErrors=isDimensionErrorExist(displayJson,path);
      const validationruleErrors= getValidationRuleErrors(path,props.isVectorValidationRequired);
      ruleErrors=[...ruleErrors,...validationruleErrors];
      passingErrorsToParameters(path,ruleErrors);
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

  const passingErrorsToParameters=(item,errors) =>{
    let splitPath = item.path.split('.');
    splitPath.splice(splitPath.length - 1, 1, ['isErrorMessages']);
    let errorPath = splitPath.join('.');
    let errorPathIndex = pageErrorNodes.indexOf(errorPath);
    if(errorPathIndex === -1 && errors.length) {
      pageErrorNodes.push(errorPath);
    } else if(errorPathIndex !== -1 && !errors.length) {
      pageErrorNodes.splice(errorPathIndex,1);
    }
    setPropValue(modelData, errorPath, errors);
    setPageErrorNodes(pageErrorNodes);
    setVectorSizeErrorNodes(vectorSizeErrorNodes);
    props.setErrorCounter(pageErrorNodes.length);  
    props.setShowError(pageErrorNodes.length?true:false);
    setProcessedJson(processObjectToArray(modelData));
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
    let value = checkVector(obj);
    const info = {
      path: obj.path,
      value: value,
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
    path.splice(path.length - 1, 1, [IS_ERROR_MESSAGE]);
    let errorPath = path.join('.');
    let errorPathIndex = pageErrorNodes.indexOf(errorPath);
    if(errorPathIndex !== -1) {
      pageErrorNodes.splice(errorPath,1);
    }
    setPageErrorNodes(pageErrorNodes);
    props.setErrorCounter(pageErrorNodes.length);
    props.setShowError(pageErrorNodes.length ? true : false);
    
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