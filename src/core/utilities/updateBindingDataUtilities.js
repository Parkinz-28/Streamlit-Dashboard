import { IS_ERROR_MESSAGE, EMPTY_VAL, TARGETUNITVALUE } from "@core/constants";
import { evaluate } from '@core/utilities/misc';


const compareAndMeregeObjects = (obj1, obj2, isUpdateDropdown, keyObj) => {
  if(isUpdateDropdown){
    if(obj1.hasOwnProperty(keyObj)){
      obj1[keyObj] = obj2;
    }
  }else{
  for (let key in obj2) {
    if (obj2.hasOwnProperty(key)) {
      if (!obj1.hasOwnProperty(key) || obj1[key] !== obj2[key]) {
        obj1[key] = obj2[key];
      }
    }
  }
}
  return obj1;
}

// // Update Binding data in json
// export const updateModelDataJson = (path, key, value, modelData,isUpdateDropdown) => {
//   let targetObj = modelData;
//   for (let i = 0; i < path.length; i++) {
//     const key = path[i];
//     const key2 = IS_ERROR_MESSAGE;
//     if (!targetObj.hasOwnProperty(key)) {
//       targetObj[key] = {};
//     }
//     if (targetObj.hasOwnProperty(key2)) {
//       delete targetObj[key2];
//     }
//     if (i === path.length - 1 && targetObj.hasOwnProperty(key) && value?.isBinding) {
//       // if (value?.isBinding) {
//         delete targetObj[key]?.[key2]
//       // }
//     }
//     targetObj = targetObj[key];
//   }
//   if (targetObj.hasOwnProperty(key) && !isUpdateDropdown) {
//     targetObj[key] = compareAndMeregeObjects(targetObj[key], value, isUpdateDropdown, key);
//   } else if(!isUpdateDropdown){
//     targetObj[key] = compareAndMeregeObjects(targetObj[key], value, isUpdateDropdown, key);
//   }else if(isUpdateDropdown){
//     targetObj[key] = compareAndMeregeObjects(targetObj[key], value, isUpdateDropdown, TARGETUNITVALUE);
//   }
//   if (key === 'value' && targetObj[key].isBinding === true) {
//     if (targetObj.hasOwnProperty(IS_ERROR_MESSAGE)) {
//       delete targetObj[IS_ERROR_MESSAGE];
//     }
//   }
// };

export const getEvaluatedValue = (item) => {
  if (item?.unit_conversion?.sourceValue === EMPTY_VAL) {
    return item?.unit_conversion?.sourceValue;
  }
  return evaluate(item?.unit_conversion?.sourceValue + item?.unit_conversion?.operator + parseFloat(item?.unit_conversion?.operand));
}

// Delete Binding data in json
export const deleteModelDataJson = (path, key, modelData) => {
  let targetObj = modelData;
  for (let i = 0; i < path.length; i++) {
    const key = path[i];
    const key2 = IS_ERROR_MESSAGE;
    targetObj = targetObj[key];
    if (targetObj.hasOwnProperty(key2)) {
      delete targetObj[key2];
    }
  }
  if (targetObj.hasOwnProperty(key)) {
    delete targetObj["value"]["isBinding"];
    delete targetObj["value"]["unit_conversion"];
    targetObj["value"]["value"] = null;
  };
};

// Delete Aliese from metadata
export const deleteAlieseJsonData = (path, key, metaData, deleteEdgesFunction,multipleBinding) => {
  key = key.replace("[[", "").replace("]]", "")
  let targetObj = metaData;
  path = path?.split(".");
  for (let i = 0; i < path.length; i++) {
    const key = path[i];

    if (!targetObj.hasOwnProperty(key)) {
      targetObj[key] = {};
    }
    targetObj = targetObj[key];
  }
  if (targetObj.hasOwnProperty(key)) {
    const sourceId = targetObj[key].sourceNodeId
    if (sourceId && deleteEdgesFunction && !multipleBinding) {
      deleteEdgesFunction(sourceId)
    }
    delete targetObj[key]
  };
}