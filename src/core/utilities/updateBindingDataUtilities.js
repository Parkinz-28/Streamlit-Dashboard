export const updateModelDataJson = (path, key, value, modelData)=>{
  let targetObj = modelData;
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
  };
};