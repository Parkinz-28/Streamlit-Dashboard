import { useEffect, useState,useRef } from "react";
import { useSubscription } from "@apollo/client";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import { GET_NODE_STATUS_ID } from "@core/services/dataService/workSpace/subscription.js";
import { NODE_TEXT, DOT } from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";

const useTaskNode = (props) => {
  const { displayErrorSnackBar } = useSnackBarService();
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [disabled, setDisabled] = useState(true);
  const [initialText, setInitialText] = useState("");
  const [border, showBorder] = useState(false);
  const [text, setText] = useState(props?.data?.label);
  const [checkRightClick, setCheckRightClick] = useState(false);
  const { t } = useTranslation();
  const textareaRef = useRef(null);


  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );

  const selectedStudyId = useSelector(
    (appStore) => appStore.predefinedTemplatesStore.selectedStudyId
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

  
  const adjustTextAccordingToCanvas = () => {
    const textArea = textareaRef.current;
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const getViewportDataOfCanvas = workSpaceSliceInfo.reactFlowInstance.getViewport()

    const position = textArea.getBoundingClientRect();

    const rightPos = position.right + window.scrollX;
    const bottomPos = position.bottom + window.scrollY;

    if (rightPos - viewportWidth > 0) {
      let widthDifference = rightPos - viewportWidth

      workSpaceSliceInfo.reactFlowInstance?.setViewport({
        x: getViewportDataOfCanvas.x - widthDifference,
        y: getViewportDataOfCanvas.y,
        zoom: getViewportDataOfCanvas.zoom,
      });
    }

    if (bottomPos - viewportHeight > 0) {
      let heightDifference = bottomPos - viewportHeight

      props.data.reactFlowInstance?.setViewport({
        x: getViewportDataOfCanvas.x,
        y: getViewportDataOfCanvas.y - heightDifference,
        zoom: getViewportDataOfCanvas.zoom,
      });
    }
  }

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
        displayErrorSnackBar(t("NameAlreadyTaken"))
        setText(initialText);
      }
    } else if (
      text?.trim()?.toLowerCase()?.startsWith(t("From")) ||
      text?.trim()?.toLowerCase()?.endsWith(t("OUT")) ||
      text?.trim()?.toLowerCase()?.includes(DOT)
    ) {
      if (initialText.trim() !== text.trim()) {
        isIntegratorDuplicateNode = true;
        displayErrorSnackBar(t("DISALLOWEDNAME"))
        setText(initialText);
      }
    }
    //if text is empty revert it to previous value
    if (text.trim() === "") {
      displayErrorSnackBar(t("NodeEmpty"))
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
    const textarea = textareaRef.current;
    if (textarea) {
      const selection = window.getSelection();
      selection.removeAllRanges();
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
    border,
    showBorder,
    onBlurhandler,
    onDoubleClick,
    onClickEvnt,
    setText,
    text,
    handleKeyDown,
    setCheckRightClick,
    checkRightClick,
    textareaRef,
    selectedStudyId,
    adjustTextAccordingToCanvas
  };
};

export default useTaskNode;
