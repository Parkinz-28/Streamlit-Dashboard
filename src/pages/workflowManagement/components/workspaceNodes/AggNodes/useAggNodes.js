import { GET_INTEGRATOR_SUBSCRIPTION_DATA } from "../../../../../core/services/dataService/workSpace/subscription.js";
import { useSubscription } from "@apollo/client";
import { useSelector } from "react-redux";

const useAggNodes = (props) => {
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const { data: statusData, loading: statusLoading } = useSubscription(GET_INTEGRATOR_SUBSCRIPTION_DATA, {
    variables: {
      "workspaceid": workSpaceSliceInfo.workSpaceId || parseInt(props.data.workspaceId),
    }
  });
  return { statusData, statusLoading }
};


export default useAggNodes;