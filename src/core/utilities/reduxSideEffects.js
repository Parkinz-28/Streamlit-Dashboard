import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getFileEstimationOnCtrlPanelLoad } from "@pages/workflowManagement/components/store/workspaceSlice";

const useReduxSideEffects = () => {
  const isFileEstimationRequired =  useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration?.isFileEstimationRequired);
  const dispatch = useDispatch();
  const taskId = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.taskId
  );
  const OperatingPoint = useSelector(
    (state) => state.workspaceStore.OperatingPoint
  );
  useEffect(() => {
    if (isFileEstimationRequired && OperatingPoint != null) {
      dispatch(getFileEstimationOnCtrlPanelLoad());
    }
  }, [taskId, OperatingPoint]);
};

export default useReduxSideEffects;
