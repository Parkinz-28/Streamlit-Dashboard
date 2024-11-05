import React from "react";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { MID, SMALL, MAX_TEXT_LIMIT,ARCHIVED } from "@core/constants";
import usePlaneTextNode from "./usePlaneTextNode";
import { useSelector } from "react-redux";
import { AccessData } from '@core/controlAccessIds';
import useControlPermissionService from "@core/controls/useControlPermissionService";

const PlaneTextNode = (props) => {

  const {
    onKeyDownInput,
    editText,
    getRows,
    textareaRef,
    onBlurTextNode,
    onDoubleClickText,
  } = usePlaneTextNode(props);

  const { t } = useTranslation();

  let textFontSize = props.data.fontSize
  let valueOfText = props.data.textValue
  const { getControlPermission } = useControlPermissionService();
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === ARCHIVED);
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
  const hasAccessPermission = getControlPermission(AccessData.canvasAccess.accessId);

  const minWidthMap = {
    small: "70px",
    mid: "100px",
    big: "170px",
  };
  const fontSizeMap = {
    small: "12px",
    mid: "18px",
    big: "32px",
  };
  const lineHeightMap = {
    small: "18px",
    mid: "26px",
    big: "42px",
  };

  let dynamicCSSToTextArea = {
    resize: 'none',
    whiteSpace: "normal",
    overflow: "hidden",
    fontWeight: "400px",
    border: "none",
    backgroundColor: "transparent",
    fontFamily: "unset",
    minHeight: textFontSize === SMALL || !textFontSize ? "40px" : textFontSize === MID ? "60px" : "90px", 
    minWidth: minWidthMap[textFontSize] || "70px",
    fontSize:  fontSizeMap[textFontSize] || "12px",
    lineHeight: lineHeightMap[textFontSize] || "18px", 
  }


  return (
    <React.Fragment>
      <textarea
        id="textArea"
        placeholder={t("AddText")}
        readOnly={
          editText
        }
        rows={getRows()}
        style={dynamicCSSToTextArea}
        ref={textareaRef}
        maxLength={MAX_TEXT_LIMIT}
        onChange={(e) => {
          const trimmedValue = e.target.value.trim();
          if (trimmedValue === "") {
            e.target.value = "";
          }
          props.data.textNodeHandler(e, props.data);
        }}
        defaultValue={valueOfText ? props.data.textValue : ""}
        onBlur={() => onBlurTextNode()}
        onContextMenu={(e) => e.preventDefault()}
        onDoubleClick={() => isProjectArchived || isPublished || isViewerRole || workspaceOutdated === ARCHIVED || !hasAccessPermission ? null : onDoubleClickText()}
        onKeyDown={(event) => onKeyDownInput(event)}
        onClick={(e) => e.preventDefault()}
      />
    </React.Fragment>
  );
};

PlaneTextNode.propTypes = {
  setNodeText: PropTypes.func,
  textValue: PropTypes.string,
  fontSize: PropTypes.string,
  textNodeHandler: PropTypes.func,
  data: PropTypes.shape({
    isPublished: PropTypes.bool,
    isProjectArchived: PropTypes.bool
  })
};

export default React.memo(PlaneTextNode);
