import axios from "axios";
import { CURRENTSHARE_URL } from "core/constants";

export const getCurrentShare = (currentSharingParam) => {
    const url = process.env.REACT_APP_PYUTILITY + CURRENTSHARE_URL;
    const headers = {
        'Content-Type': 'application/json',
    }
    let payload = {
        "ArresterType": { "value": currentSharingParam[0]?.ArresterType?.value},
        "columnsSIPL": { "value": parseInt(currentSharingParam[1]?.value?.value)},
        "energyFactor": { "value": parseInt(currentSharingParam[3]?.value?.value)},
        "CordCurrentSIPL": { "value": parseInt(currentSharingParam[2]?.value?.value)}

    }
    const instance = axios.post(url, payload, {
        headers: headers
    });

    return instance.then(res => res);
};

export const checkEmptyval = (currentSharingParam) => {
    let flag; 
    for (let element of currentSharingParam) {
      if(element?.displayName != 'Arrester Type'){
        if(element?.value?.value === ""){
          flag = true;
          break;
        } else{
          flag = false;
        }
      }
    }
    return flag;
  };
  