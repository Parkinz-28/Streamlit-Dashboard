import { useEffect, useState,useRef } from "react";
import { useSubscription } from "@apollo/client";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useSearchParams } from 'react-router-dom';

import { GET_NODE_STATUS_ID } from "@core/services/dataService/workSpace/subscription.js";
import { NODE_TEXT, ID, DOT } from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import useAutoSave from "@pages/workflowManagement/useAutoSave";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { updateNodeStatusObject } from "../../store/workspaceSlice";

const useTaskNode = (props) => {
  const { displayErrorSnackBar } = useSnackBarService();
  const { autoSaveRenameTaskNode } = useAutoSave();
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [disabled, setDisabled] = useState(true);
  const [initialText, setInitialText] = useState("");
  const [border, showBorder] = useState(false);
  const [text, setText] = useState(props?.data?.label);
  const [checkRightClick, setCheckRightClick] = useState(false);
  const { t } = useTranslation();
  const textareaRef = useRef(null);
  const [searchParams] = useSearchParams();
  const { getControlPermission } = useControlPermissionService();
  const [statusData, setStatusData] = useState(null);
  const dispatch = useDispatch();

  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );

  const selectedStudyId = useSelector(
    (appStore) => appStore.predefinedTemplatesStore.selectedStudyId
  );

  // useSubscription(
  //   GET_NODE_STATUS_ID,
  //   {
  //     variables: {
  //       workspace_id:
  //         workSpaceSliceInfo.workSpaceId || parseInt(props.data.workspaceId),
  //         task_instance_id: parseInt(props.id),
  //     },
  //     onData: (res) => {
  //       setStatusData(res?.data?.data);
  //       const responseObject = res?.data?.data?.task_instance_execution?.[0]
  //       dispatch(updateNodeStatusObject({ id: responseObject?.task_instance_id, status: responseObject?.execution_status }))
  //     }
  //   }
  // );
  const taskInstanceId = searchParams.get(ID);

  useEffect(() => {
    setInitialText(text);
  }, []);

  const handleKeyDown = (event) => {
    if (event.keyCode === 13) {
      event.preventDefault();
    }
  };

  const onBlurhandler = (e) => {
    //remove extra space between the node name
    const removeExtraSpace = (initialText) => {
      return initialText?.replace(/\s+/g, ' ').trim();
    }

    let trimmedText = removeExtraSpace(text);
    setText(trimmedText);

    let isIntegratorDuplicateNode = false;
    let getInitalNodes = workSpaceSliceInfo?.reactFlowInstance?.getNodes();
    let filteredTaskNodes = getInitalNodes?.filter(
      (node) => node.type !== NODE_TEXT
    );
    let isDuplicate = filteredTaskNodes?.filter(
      (node) =>
        node?.data?.label?.trim().toLowerCase() === trimmedText.trim().toLowerCase()
    );
    //if duplicate text found revert value to initial value
    if (isDuplicate.length > 0) {
      if (initialText.trim().toLowerCase() !== trimmedText.trim().toLowerCase()) {
        displayErrorSnackBar(t("SnackBar.NameAlreadyTaken"))
        setText(initialText);
      }
    } else if (
      text?.trim()?.toLowerCase()?.includes(DOT)
    ) {
      displayErrorSnackBar(t("SnackBar.DISALLOWEDNAME"))
      setText(initialText);
    }
    //if text is empty revert it to previous value
    if (text.trim() === "") {
      displayErrorSnackBar(t("SnackBar.NodeEmpty"))
      setText(initialText);
    }
    //if name is unique and not empty then set node name
    if (text !== "" && isDuplicate.length <= 0 && !isIntegratorDuplicateNode) {
      let trimmedText = removeExtraSpace(text)
      props?.data?.setTaskNodeText(trimmedText);
    }
    //if someone edit the name save bitton will open
    if (
      text !== initialText &&
      text !== "" &&
      isDuplicate.length <= 0 &&
      !isIntegratorDuplicateNode
    ) {
      const textToPass = trimmedText?.trim()?.toLowerCase()?.includes(DOT) ? initialText : trimmedText;
      props?.data?.setTaskNodeText(textToPass);
      autoSaveRenameTaskNode(props?.data?.id, textToPass);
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
  
  const findDuplicateORStationTaggingError = (invalidArray, typeVal) => {
    const metadataObj = invalidArray.find((data) => {
      return data?.type === typeVal;
    }) || {};
    
    return Object.keys(metadataObj).length > 0;
  };

  return {
    findDuplicateORStationTaggingError,
    statusData,
    open,
    anchorEl,
    handleClickInfoLeave,
    handleClickInfoEnter,
    disabled,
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
    taskInstanceId,
    getControlPermission,
  };
};

export default useTaskNode;
