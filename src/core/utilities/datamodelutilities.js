function createParameters(dataModel, output,taskName) {

    for (const key in dataModel) {
      let path = taskName;
      const element = dataModel[key];
      if (typeof element === "object") {
        path += "." + key;
        if (element.type === "Group") {
         
          createParameters(element, output,path);
        }
        else if (element.type === "Parameter") {
          for (const propKey in element) {
            if (typeof element[propKey] === "object") {
              if (propKey === 'guiunit') {
                if (output[key] === undefined) {
                  output[key] = { 'guiunit': element[propKey].guiunit }
                }
                else {
                  output[key].guiunit = element[propKey].value;
                }
              }
              else if (propKey === 'value'
                || element[propKey].ui_type == "Dropdown"
                || element[propKey].ui_type == "Checkbox") {
                if (output[key] === undefined) {
                  output[key] = { 'value': element[propKey].value,path }
                }
                else {
                  output[key].value = element[propKey].value;
                }
              }
  
            }
          }
        }
      }
  
    }
  }
  
  
  let output = {};
  let taskName = "task1";
  createParameters(json, output,taskName);
  console.log(output);
  