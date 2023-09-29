import axios from "axios";
import { COLUMNSIPL, CORDCURRENTSIPL, CURRENTSHARE_URL } from "core/constants";

export const getCurrentShare = (currentSharingParam, token) => {
  const url = process.env.REACT_APP_PYUTILITY + CURRENTSHARE_URL;
  const headers = {
    "Content-Type": "application/json",
    'Authorization': `Bearer ${token}`
  };
  let payload = {
    ArresterType: { value: currentSharingParam[0]?.ArresterType?.value },
    columnsSIPL: { value: currentSharingParam[1]?.value?.value!== "" ? parseFloat(currentSharingParam[1]?.value?.value) : 0 },
    energyFactor: { value: parseFloat(currentSharingParam[3]?.value?.value) },
    CordCurrentSIPL: {
      value: currentSharingParam[2]?.value?.value !== "" ? parseFloat(currentSharingParam[2]?.value?.value) : 0
    },
  };
  const instance = axios.post(url, payload, {
    headers: headers,
  });

  return instance.then((res) => res);
};

export const checkEmptyval = (currentSharingParam) => {
  let flag = false;
  let filter_param = currentSharingParam.filter((params) => params.groupKey === COLUMNSIPL|| params.groupKey === CORDCURRENTSIPL);
  if(filter_param[0].value.value === "" && filter_param[1].value.value === ""){
    flag = true;
  }else{
    filter_param.forEach(element => {
      if((element.groupKey === COLUMNSIPL && element?.value?.value === "") ||  element?.isErrorMessages?.length > 0){
        flag = true;
      }
    });
  }
  return flag;
};
