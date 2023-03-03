// Update Binding data in json
export const updateModelDataJson = (path, key, value, modelData)=>{
  console.log(path);
  let targetObj = modelData;
  for (let i = 0; i < path.length ; i++) {
    const key = path[i];
    const key2 = "isErrorMessages"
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