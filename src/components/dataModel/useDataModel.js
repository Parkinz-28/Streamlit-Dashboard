import { PARAMETER, NODES, PROPS } from "../../core/constants";
import { useState } from "react";

const useDataModel = (props) => {
  const { modelData, setdata } = props;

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

  const updateModelJson = (path, value) => {
    let sPath = path.split('.');
    let updateModel = modelData;
    sPath.forEach((item, index) => {
      updateModel = updateModel[item];
      if (index + 1 === sPath.length) {
        if (updateModel['value_type'] === "int") {
          updateModel['value'] = parseInt(value);
        } else if (updateModel['value_type'] === "float") {
          updateModel['value'] = parseFloat(value);
        } else {
          updateModel['value'] = value;
        }
      }
    })
    setProcessedJson(processObjectToArray(modelData));
    setdata(modelData);
  };

  const [processedJson, setProcessedJson] = useState(processObjectToArray(modelData));
  const displayJson = processObjectToArray(props.modelData);


  const getFilterData = (data, key) => {
    let output = data.filter(item => { return item.type === key });
    return output;
  }

  return {
    getFilterData,
    updateModelJson,
    processedJson,
    displayJson
  };
};

export default useDataModel;