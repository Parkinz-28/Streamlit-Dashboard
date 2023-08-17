import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCurrentShare } from "./CurrentSharingUtils";
import { ERROR, ENERGYFACTOR } from "core/constants";
import {
  setInsertValueButtonDisable,
  updateArresterInputValue,
  updateCurrentSharingParams,
} from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { pythonUtilityApiRequest } from "core/services/authService/authConfig";
import { getToken } from "core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { displaySnackBar } from "components/snackBar/store/snackBarSlice";

const useCurrentSharing = (props) => {
  const dispatch = useDispatch();
  const { instance } = useMsal();
  const [energyFactor, setEnergyFactor] = useState();
  const currentSharingParam = useSelector(
    (store) => store.arresterTableStore.currentSharingParam
  );
  useEffect(() => {
    getToken(instance, pythonUtilityApiRequest).then((data) => {
      let token = data?.accessToken;
      getCurrentShare(currentSharingParam, token).then((response) => {
        if (response?.data?.error) {
          dispatch(displaySnackBar({
            message: response?.data?.error,
            variant: ERROR
          }));
    
        } else {
          setEnergyFactor(response?.data?.energyFactor?.value);
        }
      });
    });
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
  };
};

export default useCurrentSharing;
