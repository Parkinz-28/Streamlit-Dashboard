import { useState } from "react";
import { initiateCalculation } from "@pages/workflowManagement/components/store/workspaceSlice";
import { useDispatch } from "react-redux";
import { useSearchParams } from "react-router-dom";
import useNewCalculation from "./useNewCalculation";

function useReCalculate() {
  const dispatch = useDispatch();
  const [, setSearchParams] = useSearchParams();
  const { initiateNewCalculation } = useNewCalculation();

  const [preparingForRecalculation, setPreparingForRecalculation] = useState(false);

  const initiateRecalculation = async () => {
    // set the state that the recalculation pre requisite apis are being processed currently
    // this will be for parent to block the selection of any other node while this is happening (as redux can only support one selected node)
    setPreparingForRecalculation(true);

    // initiate the new calculation request flow
    try {
      await initiateNewCalculation();
      // trigger the calculation
      dispatch(initiateCalculation({ aliasError: false, triggerCalculate: true, setSearchParams: setSearchParams }));
      setPreparingForRecalculation(false);
    } catch (err) {
      setPreparingForRecalculation(false);
      throw new Error(err);
    }
  };

  return {
    initiateRecalculation,
    preparingForRecalculation
  };
}

export default useReCalculate;
