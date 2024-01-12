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
  const studyID = useSelector((store) => store.workspaceStore.canvas.workSpace.study_id);
  const { data: statusData, loading: statusLoading } = useSubscription(
    GET_INTEGRATOR_SUBSCRIPTION_DATA,
    {
      variables: {
        workspaceid: workSpaceSliceInfo.workSpaceId || parseInt(props.data.workspaceId),
        aggregatorinstanceid: props?.data?.aggregator_instance_id,
        aggregatortableid: props?.data?.tableId
      }
    }
  );
  useEffect(() => {
    if (
      statusData?.get_aggregator_table_instance_data[0]?.pulled_status !== undefined
    ) {
      dispatch(
        setStudyStatus(
          statusData?.get_aggregator_table_instance_data[0]?.pulled_status
        )
      );
    }
    props?.data?.setTaskNodeStatus(statusData);
  }, [statusData?.get_aggregator_table_instance_data[0]?.pulled_status]);

  return { statusData, statusLoading };
};


export default useAggIntNodes;