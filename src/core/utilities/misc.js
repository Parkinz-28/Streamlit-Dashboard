import { workspaceStageType } from "../enums";
import { EXPORT_GROUP, TENDER_GROUP, EXECUTION_GROUP } from "../constants";

export function createEnum(values) {
    const enumObject = {};
    for (const val of values) {
        enumObject[val] = val;
    }
    return Object.freeze(enumObject);
}


export const getRolesByTitleCase = (string) => {
    const splitStr = string.toLowerCase().split("_");
    for(let i = 0; i < splitStr.length; i++){
        splitStr[i] = splitStr[i].charAt(0).toUpperCase() + splitStr[i].substring(1);
    }
    return splitStr.join(' ');
}

export const getSelectedGroup = (label) => {
    switch(label){
        case EXPORT_GROUP:
          return workspaceStageType.EXPERT_GROUP
        case TENDER_GROUP:
          return workspaceStageType.TENDER
        case EXECUTION_GROUP:
          return workspaceStageType.EXECUTION
        default:
            return ""
      }
}

export const removeLeadingZeros = (num) => {
  for (var i = 0; i < num.length; i++) {
    if (num.charAt(i) != '0') {
       let res = num.substr(i);
       return res;
    }
  }
  return num;
}