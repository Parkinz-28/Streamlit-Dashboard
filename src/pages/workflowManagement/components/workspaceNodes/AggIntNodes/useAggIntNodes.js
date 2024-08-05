import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useSubscription } from "@apollo/client";
import { ID } from "@core/constants";
import { GET_INTEGRATOR_SUBSCRIPTION_DATA } from "@core/services/dataService/workSpace/subscription.js";
import { setStudyStatus } from "@pages/workflowManagement/workspaceManagementSlice";

const useAggIntNodes = (props) => {
  const dispatch = useDispatch();
  const [searchParam] = useSearchParams();

  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const { data: statusData } = useSubscription(
    GET_INTEGRATOR_SUBSCRIPTION_DATA,
    {
      variables: {
        workspaceid: workSpaceSliceInfo.workSpaceId || parseInt(props.data.workspaceId),
        aggregatorinstanceid: props?.data?.aggregator_instance_id,
        aggregatortableid: props?.data?.tableId,
        p_station_name: props?.data?.station,
        node_id: props?.data?.id
      }
    }
  );
  const gatorId = searchParam?.get(ID);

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
  }, [statusData?.get_aggregator_table_instance_data[0]?.pulled_status]);

  return { statusData, gatorId };
};

export default useAggIntNodes;
