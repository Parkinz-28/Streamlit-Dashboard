import { IS_ERROR_MESSAGE } from "../constants";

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
    targetObj = targetObj[key];
  }
  if (targetObj.hasOwnProperty(key)) {
    targetObj[key] = value;
  } else {
    targetObj[key] = value;
  };
};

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
    delete targetObj[key];
    targetObj["value"]["value"] = null;
  };
};