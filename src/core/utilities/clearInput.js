import { convertVectorToArray } from "./misc";

// clean the Input json data before save draft
export const cleanInput = (obj) => {
  Object.entries(obj).forEach(item => {
    const [key, value] = item;
    if(value['type'] === "Group"){
      delete value.nodes;
      delete value.path;
      delete value.isErrorMessages;
      cleanInput(value);
    }
    else if(value['type'] === "Parameter"){
      delete value.props;
      delete value.path;
      delete value.isErrorMessages;
      cleanInput(value);
    }
    else if(value['type'] === "Property"){
      if ((value?.value?.toString().includes(",") || value?.value?.toString().includes(";")) && (value["value_type"] === "float" || value["value_type"] === "complex")) {
        if(typeof value.value === 'string')
          value.value = convertVectorToArray(value.value);
        return value.value
      } else if (value["value_type"] === "float" && !value?.value?.toString().includes('Inf')) {
        return value.value = parseFloat(value.value);
      }
      else {
        return value.value;
      }
      delete value.nodes;
      delete value.path;
      delete value.isErrorMessages;
    }
  });
  return obj;
};