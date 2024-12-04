import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";

import { checkEmptyval, getCurrentShare } from "./CurrentSharingUtils";
import { ENERGYFACTOR } from "@core/constants";
import {
  setInsertValueButtonDisable,
  updateArresterInputValue,
  updateCurrentSharingParams,
} from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { pythonUtilityApiRequest } from "@core/services/authService/authConfig";
import { getToken } from "@core/services/authService/authService";
import useSnackBarService from "@core/utilities/useSnackBarService";
import useMetaDataService from "@core/utilities/useMetaDataService";

const useCurrentSharing = (props) => {
  const { displayErrorSnackBar } = useSnackBarService();
  const inputMetaData = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.InputMetadata
  );
  const { resolveValue } = useMetaDataService(inputMetaData);
  const dispatch = useDispatch();
  const { instance } = useMsal();
  const [energyFactor, setEnergyFactor] = useState(0);
  const currentSharingParam = useSelector(
    (store) => store.arresterTableStore.currentSharingParam
  );
  const [displayEnergyFactor,setDisplayEnergyFactor] = useState(false);
  const [displayEnergyFactorErrorMessage,setDisplayEnergyFactorErrorMessage] = useState("");
  useEffect(() => {
    if(!checkEmptyval(currentSharingParam)){
      setDisplayEnergyFactor(true);
      const [_arresterType,_columnsSIPL,_cordCurrentSIPL,_energyFactor] = currentSharingParam;
      getToken(instance, pythonUtilityApiRequest).then((data) => {
        let token = data?.accessToken;
        const payload = {
          ArresterType: { value: _arresterType?.value?.value },
          columnsSIPL: { value: _columnsSIPL?.value?.value!== "" ? parseFloat(resolveValue(_columnsSIPL?.value?.value)) : 0 },
          energyFactor: { value: parseFloat(_energyFactor?.value?.value) },
          CordCurrentSIPL: {
            value: _cordCurrentSIPL?.value?.value !== "" ? parseFloat(resolveValue(_cordCurrentSIPL?.value?.value)) : 0
          }
        }

        getCurrentShare(payload, token).then((response) => {
          if (response?.data?.error) {
            displayErrorSnackBar(response?.data?.error);
          } else {
              let errorMessage = response?.data?.energyFactor?.energyFactorError;
              if(errorMessage !== undefined){
                setDisplayEnergyFactorErrorMessage(errorMessage ? errorMessage : "");
              }else{
                setEnergyFactor(response?.data?.energyFactor?.value);
              }
          }
        });
      });
  }
  }, []);
  
  const onYesClick = () => {
    if (energyFactor != undefined) {
      dispatch(
        updateArresterInputValue({
          key: ENERGYFACTOR,
          inputvalue: energyFactor,
          itemKey: "value",
          index: 3,
        })
      );
      dispatch(
        updateCurrentSharingParams({
          key: ENERGYFACTOR,
          itemKey: "value",
          inputvalue: energyFactor,
        })
      );
    }
    dispatch(setInsertValueButtonDisable(true));
    props.setEnergyFactor(energyFactor);
    props.handleCloseCurrentSharing();
  };

  const handleOnCloseClick = () => {
    props.handleCloseCurrentSharing();
    setDisplayEnergyFactorErrorMessage("");
    setEnergyFactor(0);
  }
  return {
    energyFactor,
    onYesClick,
    displayEnergyFactorErrorMessage,
    displayEnergyFactor,
    handleOnCloseClick
  };
};

export default useCurrentSharing;
