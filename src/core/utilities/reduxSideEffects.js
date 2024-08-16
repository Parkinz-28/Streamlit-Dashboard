import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getFileEstimationOnCtrlPanelLoad } from "@pages/workflowManagement/components/store/workspaceSlice";
import { CTL_HARMONICS_TASKID } from "@core/constants";

const useReduxSideEffects = () => {
  const dispatch = useDispatch();
  const taskId = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.taskId
  );
  const OperatingPoint = useSelector(
    (state) => state.workspaceStore.OperatingPoint
  );
  useEffect(() => {
    if (CTL_HARMONICS_TASKID.includes(taskId) && OperatingPoint != null) {
      dispatch(getFileEstimationOnCtrlPanelLoad());
    }
  }, [taskId, OperatingPoint]);
};

export default useReduxSideEffects;
