import { IS_ERROR_MESSAGE, EMPTY_VAL } from "../constants";


const compareAndMeregeObjects = (obj1, obj2)=>{
  for (var key in obj2){
    if(obj2.hasOwnProperty(key)){
      if(!obj1.hasOwnProperty(key) || obj1[key] !== obj2[key]){
        obj1[key] = obj2[key];
      }
    }
  }
  return obj1;
}

// Update Binding data in json
export const updateModelDataJson = (path, key, value, modelData)=>{
  let targetObj = modelData;
  for (let i = 0; i < path.length ; i++) {
    const key = path[i];
    const key2 = IS_ERROR_MESSAGE;
    if (!targetObj.hasOwnProperty(key)) {
      targetObj[key] = {};
    }
    if(targetObj.hasOwnProperty(key2)){
      delete targetObj[key2];
    }
    if (i === path.length - 1 && targetObj.hasOwnProperty(key)) {
      if(value?.isBinding){
        delete targetObj[key]?.[key2]
      }
    }
    targetObj = targetObj[key];
  }
  if (targetObj.hasOwnProperty(key)) {
    targetObj[key] = compareAndMeregeObjects(targetObj[key], value);
  } else {
    targetObj[key] = compareAndMeregeObjects(targetObj[key], value);
  };
  if (key === 'value' && targetObj[key].isBinding === true) {
    if (targetObj.hasOwnProperty(IS_ERROR_MESSAGE)) {
      delete targetObj[IS_ERROR_MESSAGE];
    }
  }
};

export const getEvaluatedValue = (item) => {
  if (item?.unit_conversion?.sourceValue === EMPTY_VAL) {
    return item?.unit_conversion?.sourceValue;
  }
  return eval(item?.unit_conversion?.sourceValue + item?.unit_conversion?.operator + parseFloat(item?.unit_conversion?.operand));  
}

// Delete Binding data in json
export const deleteModelDataJson = (path, key, modelData) => {
  let targetObj = modelData;
  for (let i = 0; i < path.length ; i++) {
    const key = path[i];
    const key2 = IS_ERROR_MESSAGE;
    if (!targetObj.hasOwnProperty(key)) {
      targetObj[key] = {};
    }
    if(targetObj.hasOwnProperty(key2)){
      delete targetObj[key2];
    }
    targetObj = targetObj[key];
  }
  if (targetObj.hasOwnProperty(key)) {
    delete targetObj["value"]["isBinding"];
    delete targetObj["value"]["unit_conversion"];
    targetObj["value"]["value"] = null;
  };
};

// Delete Aliese from metadata
export const deleteAlieseJsonData = (path, key, metaData,selectedId,allEdges,reactFlowInstance) => {
  key = key.replace("[[","").replace("]]","")
  let targetObj = metaData;
  path = path?.split(".");
  for (let i = 0; i < path.length ; i++) {
    const key = path[i];
  
    if (!targetObj.hasOwnProperty(key)) {
      targetObj[key] = {};
    }
    targetObj = targetObj[key];
  }
  if (targetObj.hasOwnProperty(key)) {
    const createEdgeID = `t${selectedId.id}-s${targetObj[key].sourceNodeId}`
    const filterdArray = allEdges.filter((edge) => edge.id !== createEdgeID)
    
    const deletedEdgeDetails = allEdges.filter((edge) => (edge.id === createEdgeID))
    
    if (deletedEdgeDetails[0].count <= 1) {
      reactFlowInstance.setEdges(filterdArray)
    }
    else {
      const newObj = {
        id: deletedEdgeDetails[0].id,
        type: deletedEdgeDetails[0].type,
        count: +deletedEdgeDetails[0].count - 1,
        source: deletedEdgeDetails[0].source,
        target: deletedEdgeDetails[0].target,
        markerEnd: deletedEdgeDetails[0].markerEnd,
        isSaved: true
      }
      reactFlowInstance?.setEdges((edges) => edges.map((edge) => (edge.id === deletedEdgeDetails[0].id ? newObj : edge)));
    }

    
    delete targetObj[key]
  };
}