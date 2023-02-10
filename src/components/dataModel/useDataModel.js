import { PARAMETER, NODES, PROPS } from "../../core/constants";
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

  const updateModelJson = (path, value, fieldName = 'value') => {
    let sPath = path.split('.');
    let updateModel = modelData;
    sPath.forEach((item, index) => {
      updateModel = updateModel[item];
      if (index + 1 === sPath.length) {

        if (updateModel['value_type'] === "int") {
          if (isNaN(parseInt(value))) {
            updateModel[fieldName] = value;
          }
          else {
            updateModel[fieldName] = parseInt(value);
          }
        } else if (updateModel['value_type'] === "float") {
          if (isNaN(parseFloat(value))) {
            updateModel[fieldName] = value;
          }
          else {
            updateModel[fieldName] = parseFloat(value);
          }
        } else {
          updateModel[fieldName] = value;
        }
      }
    });
    setProcessedJson(processObjectToArray(modelData));
    setdata(modelData);
  };


  const displayJson = processObjectToArray(props.modelData);



  const getFilterData = (data, key) => {
    let output = data.filter(item => { return item.type === key });
    return output;
  }
  const handleEditTextClick = (path, obj) => {
    const info = {
      path: path,
      value: obj.value,
      isEnabled: obj.isEnabled
    }
    setEditInputInfo(info);
    setShowTextModel(true);
  }
  const handleCancelDialog = () => {
    setShowTextModel(false);
  }
  const updateJson = (value, path) => {
    updateModelJson(path, value);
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