import axios from "axios";
import { ARRESTER_TYPE, CURRENTSHARE_URL } from "core/constants";

export const getCurrentShare = (currentSharingParam, token) => {
  const url = process.env.REACT_APP_PYUTILITY + CURRENTSHARE_URL;
  const headers = {
    "Content-Type": "application/json",
    'Authorization': `Bearer ${token}`
  };
  let payload = {
    ArresterType: { value: currentSharingParam[0]?.ArresterType?.value },
    columnsSIPL: { value: parseFloat(currentSharingParam[1]?.value?.value) },
    energyFactor: { value: parseFloat(currentSharingParam[3]?.value?.value) },
    CordCurrentSIPL: {
      value: parseFloat(currentSharingParam[2]?.value?.value),
    },
  };
  const instance = axios.post(url, payload, {
    headers: headers,
  });

  return instance.then((res) => res);
};

export const checkEmptyval = (currentSharingParam) => {
  let flag;
  for (let element of currentSharingParam) {
    if (element?.displayName != ARRESTER_TYPE) {
      if (element?.value?.value === "" || element?.value?.value === null || element?.isErrorMessages?.length > 0) {
        flag = true;
        break;
      } else {
        flag = false;
      }
    }
  }
  return flag;
};
