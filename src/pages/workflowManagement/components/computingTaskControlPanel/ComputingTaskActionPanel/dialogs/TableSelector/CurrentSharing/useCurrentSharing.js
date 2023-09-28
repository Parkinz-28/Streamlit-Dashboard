import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";

import { checkEmptyval, getCurrentShare } from "./CurrentSharingUtils";
import { ENERGYFACTOR } from "core/constants";
import {
  setInsertValueButtonDisable,
  updateArresterInputValue,
  updateCurrentSharingParams,
} from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { pythonUtilityApiRequest } from "core/services/authService/authConfig";
import { getToken } from "core/services/authService/authService";
import useSnackBarService from "core/utilities/useSnackBarService";

const useCurrentSharing = (props) => {
  const { displayErrorSnackBar } = useSnackBarService();
  const dispatch = useDispatch();
  const { instance } = useMsal();
  const [energyFactor, setEnergyFactor] = useState();
  const currentSharingParam = useSelector(
    (store) => store.arresterTableStore.currentSharingParam
  );
  const [displayEnergyFactor,setDisplayEnergyFactor] = useState(false);
  const [displayEnergyFactorErrorMessage,setDisplayEnergyFactorErrorMessage] = useState("");
  useEffect(() => {
    if(!checkEmptyval(currentSharingParam)){
      getToken(instance, pythonUtilityApiRequest).then((data) => {
        let token = data?.accessToken;
        getCurrentShare(currentSharingParam, token).then((response) => {
          if (response?.data?.error) {
            displayErrorSnackBar(response?.data?.error);
            setDisplayEnergyFactor(false);
          } else {
              setDisplayEnergyFactor(true);
              let errorMessage = response?.data?.energyFactor?.energyFactorError;
              setDisplayEnergyFactorErrorMessage(errorMessage ? errorMessage : "");
              setEnergyFactor(response?.data?.energyFactor?.value);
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
  return {
    energyFactor,
    onYesClick,
    displayEnergyFactorErrorMessage,
    displayEnergyFactor
  };
};

export default useCurrentSharing;
