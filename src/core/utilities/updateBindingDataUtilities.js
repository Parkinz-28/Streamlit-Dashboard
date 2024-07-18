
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