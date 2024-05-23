import React from "react";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { BIG, MID, SMALL, MAX_TEXT_LIMIT } from "@core/constants";
import usePlaneTextNode from "./usePlaneTextNode";

const PlaneTextNode = (props) => {

  const {
    onKeyDownInput,
    editText,
    getRows,
    textareaRef,
    onBlurTextNode,
    onDoubleClickText,
    isCanvasLocked
  } = usePlaneTextNode(props);

  const { t } = useTranslation();

  let textFontSize = props.data.fontSize
  let valueOfText = props.data.textValue

  const bigFontWidth=textFontSize === BIG ? "170px" : "70px";
  const bigFontSize=textFontSize === BIG ? "32px" : "12px";
  const bigFontLineheight=textFontSize === BIG ? "42px" : "18px"

  let dynamicCSSToTextArea = {
    resize: 'none',
    whiteSpace: "normal",
    overflow: "hidden",
    fontWeight: "400px",
    border: "none",
    backgroundColor: "transparent",
    fontFamily: "unset",
    minHeight: textFontSize === SMALL || !textFontSize ? "40px" : textFontSize === MID ? "60px" : "90px",
    minWidth: textFontSize === MID ? "100px" : bigFontWidth,
    fontSize:  textFontSize === MID ? "18px" : bigFontSize,
    lineHeight: textFontSize === MID ? "26px" : bigFontLineheight,
  }

  const { data: { isProjectArchived, isPublished } } = props

  return (
    <React.Fragment>
      <textarea
        id="textArea"
        placeholder={t("AddText")}
        readOnly={
          editText
          || isPublished
          || isProjectArchived
          || isCanvasLocked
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
        onDoubleClick={() => onDoubleClickText()}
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
