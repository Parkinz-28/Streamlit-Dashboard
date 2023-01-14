import React, { memo, useRef, useEffect } from "react";
import { makeStyles } from "@mui/styles";
import {
  HvTextArea,
  HvDropDownMenu,
  HvTypography,
  HvContainer,
  HvStack,
} from "@hitachivantara/uikit-react-core";
import { Duplicate, Delete, FontSize } from "@hitachivantara/uikit-react-icons";
import Popper from "@mui/material/Popper";
import usePlaneTextNode from "./usePlaneTextNode";
import { useTranslation } from 'react-i18next'
import useWorkspaceCanvas from "../../workspaceCanvas/useWorkspaceCanvas";
import { BIG, MID, SMALL } from "../../../../../core/constants";

const useStyles = makeStyles((theme) => ({
  nodeWrapper: {
    "& .HvBaseInput-inputRootMultiline": {
      border: "none",
    },
    "& .HvBaseInput-input": {
      border: "none",
      backgroundColor: "transparent",
      fontWeight: "400",
      cursor: "pointer",
    },
    "& .HvBaseInput-inputRoot": {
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

  dropdown: {
    "& .HvIconBase-root": {
      display: "none",
    },
    "& .HvIconBase-s": {
      display: "none",
    },
    "& .HvDropDownMenu-container": {
      visibility: "hidden",
    },
  },
  baseContainer: {
    "& .HvPanel-root": {
      width: "169px",
      padding: "20px",
    },
  },
  panelRight: {
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    width: "153px",
    height: "168px",
    padding: "20px",
    marginLeft: "22px",

    "& .HvTypography-root": {
      cursor: "pointer",
    },
  },
  popper: {
    left: "400px",
  },
  fontSizeSmall: {
    "& .HvBaseInput-input": {
      fontSize: "12px",
      lineHeight: "18px",
    },
  },
  fontSizeMid: {
    "& .HvBaseInput-input": {
      fontSize: "18px",
      lineHeight: "26px",
    },
  },
  fontSizeBig: {
    "& .HvBaseInput-input": {
      fontSize: "32px",
      lineHeight: "42px",
    },
  },
}));

export default memo((props) => {

  const { t } = useTranslation();

  const classes = useStyles();
  const {
    open,
    setOpen,
    editText,
    setEditText,
    anchorEl,
    setAnchorEl,
    textSize,
    setTextSize,
    handleClick,
    onKeyDownInput,
    openPop,
    id,
    count,
    setCount,
  } = usePlaneTextNode(props);

  const inputRef = React.useRef();

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      inputRef.current.focus();
    }, 100);

    return () => {
      clearTimeout(timeout);
    };
  }, []);


  return (
    <React.Fragment>
      <HvTextArea
        id="textArea"
        placeholder={t("AddText")}
        readOnly={count > 0 ? editText : false}
        inputRef={inputRef}
        className={`${classes.nodeWrapper} ${textSize == BIG
          ? classes.fontSizeBig
          : textSize == MID
            ? classes.fontSizeMid
            : textSize == SMALL
              ? classes.fontSizeSmall
              : ""
          }`}

        onBlur={() => {
          setEditText(true);
          setCount(count + 1)
        }}
        onDoubleClick={() => {
          setEditText(false);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          setOpen(!open);
          setAnchorEl(false)
        }}
        onKeyDown={(event) => onKeyDownInput(event)}
      />

      <HvDropDownMenu
        id="dropMenu"
        className={classes.dropdown}
        expanded={open}
        onClick={(e, item) => handleClick(e, item)}
        disablePortal={false}
        aria-label="dropdownMenu-1"
        keepOpened={true}
        classes={{ baseContainer: classes.baseContainer }}
        dataList={[
          { label: t("Copy"), icon: <Duplicate /> },
          { label: t("FontSize"), showNavIcon: true, icon: <FontSize /> },
          { label: t("Delete"), icon: <Delete color={["acce3", "acce1"]} /> },
        ]}
        onToggle={(e, s) => {
          setOpen(s);
          setAnchorEl(false);
        }}
      />

      <Popper
        id={id}
        open={openPop}
        placement="right-start"
        anchorEl={anchorEl}
        className={classes.popper}
      >
        <HvContainer className={classes.panelRight}>
          <HvStack direction="column" withNavigation>
            <HvTypography
              onClick={() => setTextSize(BIG)}
              id="projectName"
              variant="lTitle"
            >
              {t("Big")}
            </HvTypography>
            <HvTypography
              onClick={() => setTextSize(MID)}
              id="projectName"
              variant="xxsTitle"
            >
              {t("Medium")}
            </HvTypography>
            <HvTypography
              onClick={() => setTextSize(SMALL)}
              id="projectName"
              variant="normalText"
            >
              {t("Small")}
            </HvTypography>
          </HvStack>
        </HvContainer>
      </Popper>
    </React.Fragment>
  );
});
