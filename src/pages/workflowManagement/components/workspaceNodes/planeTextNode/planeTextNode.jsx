import React, { memo, useState, useEffect } from "react";
import { makeStyles } from "@mui/styles";
import { HvTextArea } from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { BIG, MID, SMALL } from "../../../../../core/constants";

const useStyles = makeStyles((theme) => ({
  nodeWrapper: {
    width: "300px",
    "& .HvBaseInput-inputRootMultiline": {
      border: "none",
    },
    "& .HvBaseInput-input": {
      border: "none",
      backgroundColor: "transparent",
      fontWeight: "400",
      cursor: "pointer",
      whiteSpace: "normal",
    },
    "& .HvBaseInput-inputRoot": {
      MozUserSelect: "none",
      WebkitUserSelect: "none",
      msUserSelect: "none",
      border: `none`,
      "&:hover": {
        border: `none`,
      },
    },
    "& .HvBaseInput-inputRootFocused:hover": {
      backgroundColor: "transparent",
      border: "none",
    },
    "& .HvBaseInput-inputRootFocused": {
      border: "none",
      outline: "none",
      boxShadow: "none",
    },
    "& .HvBaseInput-root:hover": {
      border: "none",
    },
    "& .HvBaseInput-root:focus-within": {
      border: "none",
    },
  },

  fontSizeSmall: {
    width: "300px",
    "& .HvBaseInput-input": {
      fontSize: "12px",
      lineHeight: "18px",
    },
  },
  fontSizeMid: {
    width: "440px",
    "& .HvBaseInput-input": {
      fontSize: "18px",
      lineHeight: "26px",
      fontWeight: "400",
    },
  },
  fontSizeBig: {
    width: "770px",
    "& .HvBaseInput-input": {
      fontSize: "32px",
      lineHeight: "42px",
      fontWeight: "400",
    },
  },
}));

const PlaneTextNode = (props) => {
  const { t } = useTranslation();
  const [editText, setEditText] = useState(false);
  const [disabled, setDisabled] = useState(true);

  const onKeyDownInput = (event) => {
    if (event.key === "Enter" || event.key === "Escape") {
      setEditText(true);
    }
  };

  const classes = useStyles();

  const inputRef = React.useRef();

  useEffect(() => {
    const timeout = setTimeout(() => {
      inputRef.current.focus();
    }, 100);

    if (props.data.textValue === "") {
      setEditText(false);
    } else {
      setEditText(true);
    }

    return () => {
      clearTimeout(timeout);
    };
  }, []);

  return (
    <React.Fragment>
      <HvTextArea
        id="textArea"
        placeholder={t("AddText")}
        readOnly={props.data.isProjectArchived ? disabled : editText}
        inputRef={inputRef}
        rows={0}
        maxCharQuantity={50}
        blockMax
        hideCounter={true}
        onChange={(e) => props.data.textNodeHandler(e, props.data)}
        defaultValue={props?.data?.textValue ? props.data.textValue : ""}
        className={`${classes.nodeWrapper} ${props?.data?.fontSize == BIG
            ? classes.fontSizeBig
            : props?.data?.fontSize == MID
              ? classes.fontSizeMid
              : props?.data?.fontSize == SMALL
                ? classes.fontSizeSmall
                : ""
          }`}
        onBlur={() => setEditText(true)}
        onContextMenu={(e) => e.preventDefault()}
        onDoubleClick={() => {
          setEditText(false);
        }}
        onKeyDown={(event) => onKeyDownInput(event)}
      />
    </React.Fragment>
  );
};

PlaneTextNode.propTypes = {
  setNodeText: PropTypes.func,
  textValue: PropTypes.string,
  fontSize: PropTypes.string,
  textNodeHandler: PropTypes.func,
};

export default memo(PlaneTextNode);
