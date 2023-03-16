import { useEffect, useState } from "react";
import { GET_NODE_STATUS_ID } from "../../../../../core/services/dataService/workSpace/subscription.js";
import { useSubscription } from "@apollo/client";
import { CLICK_AWAY } from "../../../../../core/constants";
import { useSelector } from "react-redux";

const useTaskNode = (props) => {
  
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);  
  const [disabled, setDisabled] = useState(true);
  const [initialText, setInitialText] = useState("");
  const [openSnack, setOpenSnack] = useState(false);
  const [border, showBorder] = useState(false);
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const { data: statusData, loading: statusLoading } = useSubscription(GET_NODE_STATUS_ID, {
    variables: {
      "workspace_id": workSpaceSliceInfo.workSpaceId || parseInt(props.data.workspaceId),
      "task_instance_id": parseInt(props.id)
    }
  });
 
  useEffect(() => {
    if (!statusLoading && statusData) {
      if (statusData?.task_instance_execution?.length > 0) {
        props?.data?.setTaskNodeStatus(statusData);
      }
    }
  }, [statusData, statusLoading]);
  
  useEffect(() => {
    setInitialText(props.data.label)
  }, []);
  
  
  useEffect(() => {
    if (props.data.reverseValue === true) {
      props?.data?.setTaskNodeText(initialText)
    }
  }, [initialText, props.data])

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  const onBlurhandler = (e) => {
    showBorder(false)
    setDisabled(true)
    props?.data?.setTaskNodeText(e.target.value.trim());
    if (props.data.findDuplicate) {
      props.data.findDuplicate();
    }
    if (props.data.taskNodeText.trim() === "") {
      props?.data?.setTaskNodeText(initialText)
      setOpenSnack(true)
    }
  }


  const onDoubleClick = () => {
    setDisabled(false);
    showBorder(true)
    setInitialText(props.data.label)
  }

  const onClickEvnt = (e) => {
    e.stopPropagation()
  }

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
  
  return { statusData, statusLoading, open, anchorEl, handleClickInfoLeave, handleClickInfoEnter, disabled,
    setDisabled,
    initialText,
    setInitialText,
    openSnack,
    setOpenSnack,
    border,
    showBorder,
    handleSnackClose,
    onBlurhandler,
    onDoubleClick,
    onClickEvnt };

};

export default useTaskNode;
