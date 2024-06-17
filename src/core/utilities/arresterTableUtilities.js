import { AC_DC_ARRESTOR_GROUP_IDS, NODES, PROPS, currentSharingParamkeys } from "@core/constants";
import { resolveAlias } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { pythonUtilityApiRequest } from "@core/services/authService/authConfig";
import { useMsal } from "@azure/msal-react";
import { useDispatch, useSelector } from "react-redux";
import { setInitialGeneralData, setCurrentSharingParams, setToggleTableArresterWindow, setSelectedRecord, setGenerateArresterData } from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { getToken } from "@core/services/authService/authService";
import { getArresterData } from "@core/services/executionService/ArresterUtils";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useState } from "react";





//This function is to flatten the object
export const flattenJSON = (modelData,inputMetaDataAliases, initArresterData , isError) => {
  let res = {};
  Object.entries(modelData).forEach(element => {
    const [key, value] = element;
    if (typeof value === 'object') {
      if (value.hasOwnProperty('value')) {
        if (value?.errors && value?.errors.length > 0) {
          isError = true;
          return;
        }
        if (value?.value?.value_type === 'float') {
          if(initArresterData[key]?.isBinding){
            res[key] = { "value": Number(resolveAlias(initArresterData[key]?.value, inputMetaDataAliases))};
          } else {
            res[key] = { "value": Number.parseFloat(initArresterData[key]?.value) };
          }
        } else {
          res[key] = { "value": initArresterData[key]?.value };
        }
      }
      if (value.hasOwnProperty(key)) {
        res[key] = { "value": initArresterData[key]?.value };
      }
    }
  });
  return res;
}

//This function is get the required sipl and lipl input parameters for second window
export const getFilterdData = (modelData, filter, initArresterData) => {
  modelData = JSON.parse(JSON.stringify(modelData));
  Object.entries(modelData).forEach(
    element => {
      if (currentSharingParamkeys.includes(element[0])) {
        filter.push({ ...element[1], groupKey: element[0] });
      }
    }
  )
  filter.forEach(e => e.value.value = initArresterData[e?.groupKey]?.value);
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
      if (value !== undefined && key !== NODES && key !== PROPS) {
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
  if(typeof object === 'string' && object !== null && object !== undefined){
    return orderSelectedObject(JSON.parse(object));
  }
  if(typeof object === 'object' && object !== null && object !== undefined){
  let temp_obj = {};
    let sortKeys =Object.keys(object).sort((a,b) => a.localeCompare(b));;
    for (let key of sortKeys) {
      temp_obj[key] = object[key];
    }
    return JSON.stringify(temp_obj);
  }
}

const useGenerateArresterData = (props) =>{
 const {instance} = useMsal();
 const dispatch = useDispatch();
 const initArresterData = useSelector((store) => store.workspaceStore.canvas.selectedNode.Input.initInputValues);
 const { displayErrorSnackBar } = useSnackBarService();
 const [loading, setLoading] = useState(false);

 const generateArresterData = (general_inputs, inputMetaDataAliases, sipl_and_lipl_inputs) => {
  let payload = flattenJSON(general_inputs, inputMetaDataAliases?.aliases, initArresterData);
  if(payload?.Uc?.value?.toString() === "NaN"){
    payload.Uc.value = 0;
  }
  let currentSharingFilterData = [];
  dispatch(setSelectedRecord());
  setLoading(true);
  getToken(instance, pythonUtilityApiRequest).then((data) => {
    let token = data?.accessToken;
    getArresterData(token, payload).then((response) => {
      if (response?.data?.error) {
        setLoading(false);
        displayErrorSnackBar(response?.data?.error);
      } else {
        setLoading(false);
        let arresterTable = response?.data;
        getFilterdData(general_inputs, currentSharingFilterData, initArresterData);
        getFilterdData(sipl_and_lipl_inputs, currentSharingFilterData, initArresterData);
        dispatch(setCurrentSharingParams(currentSharingFilterData));

        dispatch(
          setInitialGeneralData({general_inputs: general_inputs, sipl_and_lipl_inputs: sipl_and_lipl_inputs, currentSharingParam: currentSharingFilterData, selectedArresterTableRecord: initArresterData?.Arrester_Table, inputMetaData: inputMetaDataAliases, initInputData: JSON.parse(JSON.stringify(initArresterData))
        }));
        dispatch(setGenerateArresterData(arresterTable));
        dispatch(setToggleTableArresterWindow(true));
      }
    });
  });
};

 return{
    setLoading, generateArresterData ,loading
 }
};
export default useGenerateArresterData;
