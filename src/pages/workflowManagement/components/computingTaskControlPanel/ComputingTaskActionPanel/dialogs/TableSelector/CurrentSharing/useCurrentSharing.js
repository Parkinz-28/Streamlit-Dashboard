import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCurrentShare } from "./CurrentSharingUtils";
import { ERROR, CLICK_AWAY, ENERGYFACTOR } from "core/constants";
import {
  setInsertValueButtonDisable,
  updateArresterInputValue,
  updateCurrentSharingParams,
} from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { pythonUtilityApiRequest } from "core/services/authService/authConfig";
import { getToken } from "core/services/authService/authService";
import { useMsal } from "@azure/msal-react";

const useCurrentSharing = (props) => {
  const dispatch = useDispatch();
  const { instance } = useMsal();
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState("default");
  const [snackMessage, setSnackMessage] = useState("");
  const [energyFactor, setEnergyFactor] = useState();
  const currentSharingParam = useSelector(
    (store) => store.arresterTableStore.currentSharingParam
  );
  useEffect(() => {
    getToken(instance, pythonUtilityApiRequest).then((data) => {
      let token = data?.accessToken;
      getCurrentShare(currentSharingParam, token).then((response) => {
        if (response?.data?.error) {
          setVariant(ERROR);
          setSnackMessage(response?.data?.error);
          setOpenSnack(true);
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
  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };
  return {
    handleSnackClose,
    openSnack,
    variant,
    snackMessage,
    energyFactor,
    onYesClick,
  };
};

export default useCurrentSharing;
