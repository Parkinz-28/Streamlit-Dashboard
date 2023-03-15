import { PARAMETER, GUIUNIT, VALUE, GROUP, OBJECT, DROPDOWN, CHECKBOX } from '../constants';

export function createParameters(dataModel, output,taskName) {

    for (const key in dataModel) {
      let path = taskName;
      const element = dataModel[key];
      if (typeof element === OBJECT) {
        path += "." + key;
        if (element.type === GROUP) {
         
          createParameters(element, output,path);
        }
        else if (element.type === PARAMETER) {
          for (const propKey in element) {
            if (typeof element[propKey] === OBJECT) {
              if (propKey === GUIUNIT) {
                if (output[key] === undefined) {
                  output[key] = { GUIUNIT : element[propKey].guiunit }
                }
                else {
                  output[key].guiunit = element[propKey].value;
                }
              }
              else if (propKey === VALUE
                || element[propKey].ui_type == DROPDOWN
                || element[propKey].ui_type == CHECKBOX) {
                if (output[key] === undefined) {
                  output[key] = { VALUE : element[propKey].value,path, "value_type": element[propKey].value_type }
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
