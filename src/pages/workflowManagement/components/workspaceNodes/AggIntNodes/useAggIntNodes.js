import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useSubscription } from "@apollo/client";

import { GET_INTEGRATOR_SUBSCRIPTION_DATA } from "@core/services/dataService/workSpace/subscription.js";
import { setStudyStatus } from "@pages/workflowManagement/useWorkspaceManagementSlice";

const useAggIntNodes = (props) => {
  const dispatch = useDispatch();
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const { data: statusData, loading: statusLoading } = useSubscription(
    GET_INTEGRATOR_SUBSCRIPTION_DATA,
    {
      variables: {
        targetworkspaceid:
          workSpaceSliceInfo.workSpaceId || parseInt(props.data.workspaceId),
        sourcestudyid: props?.data?.study_id,
      },
    }
  );

  useEffect(() => {
    if (
      statusData?.get_integrator_instance_data[0]?.current_status !== undefined
    ) {
      dispatch(
        setStudyStatus(
          statusData?.get_integrator_instance_data[0]?.current_status
        )
      );
    }
  }, [statusData?.get_integrator_instance_data[0]?.current_status]);

  return { statusData, statusLoading };
};


export default useAggIntNodes;