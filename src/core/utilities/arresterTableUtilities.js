import { AC_DC_ARRESTOR_GROUP_IDS, currentSharingParamkeys } from "core/constants";

//This function is to flatten the object
export const flattenJSON = (modelData, isError) => {
  let res = {};
  Object.entries(modelData).forEach(element => {
    if (typeof element[1] === 'object') {
      if (element[1].hasOwnProperty('value')) {
        if (element[1].isErrorMessages && element[1].isErrorMessages.length > 0) {
          isError = true;
          return;
        }
        if (element[1]?.value?.value_type === 'float') {
          res[element[0]] = { "value": Number.parseFloat(element[1]?.value?.value) };
        } else {
          res[element[0]] = { "value": element[1]?.value?.value };
        }
      }
      if (element[1].hasOwnProperty(element[0])) {
        res[element[0]] = { "value": element[1]?.[element[0]]?.value };
      }
    }
  });
  return res;
}

//This function is get the required sipl and lipl input parameters for second window
export const getFilterdData = (modelData, filter) => {
  Object.entries(modelData).forEach(
    element => {
      if (currentSharingParamkeys.includes(element[0])) {
        filter.push({ ...element[1], groupKey: element[0] });
      }
    }
  )
  filter = filter.sort((a, b) => {
    const sort = currentSharingParamkeys;
    return ((sort.indexOf(a.groupKey) - sort.indexOf(b.groupKey)));
  })
}

export const processObjectToArray = (modelData) => {
  if (modelData !== undefined && modelData !== null) {
    let output = [];
    Object.entries(modelData).forEach(item => {
      const [key, value] = item;
      if (value !== undefined) {
        if (Object.keys(value).length && typeof value === 'object') {
          output.push({ ...value, groupKey: key });
        }
      }
    });

    return output.sort((a, b) => a.order - b.order);
  }
};

export const arresterTaskIdExists = (groupId) => {
  return AC_DC_ARRESTOR_GROUP_IDS.includes(groupId)
}

export const orderSelectedObject = (object) => {
  if(typeof object === 'string'){
    return orderSelectedObject(JSON.parse(object));
  }
  if(typeof object === 'object'){
  let temp_obj = {};
    let sortKeys = Object.keys(object);
    sortKeys.sort();
    for (let key of sortKeys) {
      temp_obj[key] = object[key];
    }
    delete temp_obj?.nodes;
    delete temp_obj?.path;
    return JSON.stringify(temp_obj);
  }
}
