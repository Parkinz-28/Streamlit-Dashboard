import { useEffect, useState } from "react";
import { GET_NODE_STATUS_ID } from "../../../../../core/services/dataService/workSpace/subscription.js";
import { useSubscription } from "@apollo/client";

const useTaskNode = (props) => {
  
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const { data: statusData, loading: statusLoading } = useSubscription(GET_NODE_STATUS_ID, {
    variables: {
      "workspace_id": parseInt(props.data.workspaceId),
      "task_instance_id": parseInt(props.id)
    }
  });
 
  useEffect(() => {
    console.log(props.data)
    if (!statusLoading && statusData) {
      console.log("status", statusData);
      if (statusData?.task_instance_execution?.length > 0) {
        console.log("setTaskStatus", statusData)
        props?.data?.setTaskNodeStatus(statusData);
      }
    }
  }, [statusData, statusLoading]);
  
  /**
   * 
   * @param {*} event 
   * Event to display the node information on mouse over
   */
  const handleClickInfoEnter = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen(true);
  };

  /**
   * 
   * @param {*} event 
   * Event to hide the node information on mouse exit
   */
  const handleClickInfoLeave = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen(false);
  };
  
  return { statusData, statusLoading, open, anchorEl, handleClickInfoLeave, handleClickInfoEnter };
};

export default useTaskNode;
