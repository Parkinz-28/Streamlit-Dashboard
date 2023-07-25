import { useEffect, useState } from "react";
import { GET_NODE_STATUS_ID } from "../../../../../core/services/dataService/workSpace/subscription.js";
import { useSubscription } from "@apollo/client";
import { CLICK_AWAY, NODE_TEXT, DOT } from "../../../../../core/constants";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

const useTaskNode = (props) => {
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [disabled, setDisabled] = useState(true);
  const [initialText, setInitialText] = useState("");
  const [openSnack, setOpenSnack] = useState(false);
  const [border, showBorder] = useState(false);
  const [text, setText] = useState(props?.data?.label);
  const [snackMessage, setSnackMessage] = useState("");
  const [checkRightClick, setCheckRightClick] = useState(false);
  const { t } = useTranslation();

  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const { data: statusData, loading: statusLoading } = useSubscription(
    GET_NODE_STATUS_ID,
    {
      variables: {
        workspace_id:
          workSpaceSliceInfo.workSpaceId || parseInt(props.data.workspaceId),
        task_instance_id: parseInt(props.id),
      },
    }
  );

  useEffect(() => {
    if (!statusLoading && statusData) {
      if (statusData?.task_instance_execution?.length > 0) {
        props?.data?.setTaskNodeStatus(statusData);
      }
    }
  }, [statusData, statusLoading]);

  useEffect(() => {
    setInitialText(text);
  }, []);

  const handleKeyDown = (event) => {
    if (event.keyCode === 13) {
      event.preventDefault();
    }
  };

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };

  const onBlurhandler = (e) => {
    setText(text.trim());
    //Get all edges data and compare labels of all node to text
    let isIntegratorDuplicateNode = false;
    let getInitalNodes = workSpaceSliceInfo?.reactFlowInstance?.getNodes();
    let filteredTaskNodes = getInitalNodes?.filter(
      (node) => node.type !== NODE_TEXT && node?.selected !== true
    );
    let isDuplicate = filteredTaskNodes?.filter(
      (node) =>
        node?.data?.label?.trim().toLowerCase() === text.trim().toLowerCase()
    );
    //if duplicate text found revert value to initial value
    if (isDuplicate.length > 0) {
      if (initialText.trim() !== text.trim()) {
        setSnackMessage(t("NameAlreadyTaken"));
        setOpenSnack(true);
        setText(initialText);
      }
    } else if (
      text?.trim()?.toLowerCase()?.startsWith(t("From")) ||
      text?.trim()?.toLowerCase()?.endsWith(t("OUT")) ||
      text?.trim()?.toLowerCase()?.endsWith(DOT)
    ) {
      if (initialText.trim() !== text.trim()) {
        isIntegratorDuplicateNode = true;
        setSnackMessage(t("DISALLOWEDNAME"));
        setOpenSnack(true);
        setText(initialText);
      }
    }
    //if text is empty revert it to previous value
    if (text.trim() === "") {
      setSnackMessage(t("NodeEmpty"));
      setOpenSnack(true);
      setText(initialText);
    }
    //if name is unique and not empty then set node name
    if (text !== "" && isDuplicate.length <= 0 && !isIntegratorDuplicateNode) {
      props?.data?.setTaskNodeText(text);
    }
    //if someone edit the name save bitton will open
    if (
      text !== initialText &&
      text !== "" &&
      isDuplicate.length <= 0 &&
      !isIntegratorDuplicateNode
    ) {
      props?.data?.setSaveButton(false);
    }
    showBorder(false);
    setDisabled(true);
  };

  const onDoubleClick = () => {
    setDisabled(false);
    showBorder(true);
    setInitialText(text);
    setCheckRightClick(false);
  };

  const onClickEvnt = (e) => {
    e.stopPropagation();
    if (props?.data?.setOpenContext) {
      props?.data?.setOpenContext(false);
    }
  };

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

  return {
    statusData,
    statusLoading,
    open,
    anchorEl,
    handleClickInfoLeave,
    handleClickInfoEnter,
    disabled,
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
    onClickEvnt,
    snackMessage,
    setText,
    text,
    handleKeyDown,
    setCheckRightClick,
    checkRightClick,
  };
};

export default useTaskNode;
