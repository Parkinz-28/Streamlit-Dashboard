import { GET_INTEGRATOR_SUBSCRIPTION_DATA } from "../../../../../core/services/dataService/workSpace/subscription.js";
import { useSubscription } from "@apollo/client";
import { useSelector } from "react-redux";

const useAggIntNodes = (props) => {
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const { data: statusData, loading: statusLoading } = useSubscription(GET_INTEGRATOR_SUBSCRIPTION_DATA, {
    variables: {
      "targetworkspaceid": workSpaceSliceInfo.workSpaceId || parseInt(props.data.workspaceId),
      "sourcestudyid": props?.data?.study_id
    }
  });
  return { statusData, statusLoading };
};


export default useAggIntNodes;