import React, { useRef } from "react";
import { makeStyles } from "@mui/styles";
import {
  HvDropDownMenu,
  HvTypography,
  HvContainer,
  HvStack,
} from "@hitachivantara/uikit-react-core";
import {
  Duplicate,
  Delete,
  FontSize,
  Doc,
} from "@hitachivantara/uikit-react-icons";
import Popper from "@mui/material/Popper";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";

import {
  SMALL,
  BIG,
  MID,
  NODE_TEXT,
  NODE_TASK,
  PAN,
  ANY_STATION,
  COPY_NODE,
  STATION_SELECTiON
} from "@core/constants";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
const ContextMenu = (props) => {


  const useStyles = makeStyles((theme) => ({
    dropdown: {
      "& .HvDropDownMenu-baseContainer": {
        left: "652px",
        top: "329px",
        position: "relative",
      },
  
      "& .HvBaseDropdown-containerl": {
        left: "652px",
        top: "329px",
        position: "relative",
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
        padding: "20px",
        maxWidth:"500px",
        minWidth:"169px"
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
      "& .HvStack-sm": {
        gap:"12px"
      }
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
    stationTagFont: {
      fontFamily: "Open Sans",
      fontSize: "12px",
      fontWeight: "400",
      lineHeight: "20px",
      letterSpacing: " 0.36px",
      textAlign: "left",
    },
    stationPopperStyle:{
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
      minWidth: "153px",
      height: "170px",
      padding: "20px",
      marginLeft: "22px",
  
      "& .HvTypography-root": {
        cursor: "pointer",
      },
    }
  }));
  


  const {
    contextNode,
    popperId,
    openPopper,
    anchorEl,
    setAnchorEl,
    setFontSize,
    setSaveButton,
    position,
    setOpenContext,
    openContext,
    handleDropdownClick,
    deleteNodeConfirmation,
    setDeleteNodeConfirmation,
    deletNodeConfirmation,
    deleteNodeConfirmationClose,
    useCloseIfOutsideWindow,
    dropDownOpen,
    tagStationToNodes,
    selectedStationName
  } = props;

  const classes = useStyles();
  const { t } = useTranslation();

  const element = document.getElementById("dropMenu");
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const wrapperRef = useRef(null);
  useCloseIfOutsideWindow(wrapperRef);
  const stationData = useSelector((store) => store.workspaceStore.stationData);

  if (element) {
    element.style.visibility = "hidden";
  }

  let nodeDataList = [];

  if (contextNode && contextNode.type === NODE_TEXT) {
    nodeDataList = [
      { label: t("Copy"), id: 1, icon: <Duplicate /> },
      { label: t("FontSize"), id: 2, showNavIcon: true, icon: <FontSize /> },
      {
        label: t("Delete"),
        id: 3,
        icon: <Delete color={["acce3", "acce1"]} />,
      },
    ];
  } else if (contextNode && contextNode.type === NODE_TASK) {
    nodeDataList = [
      { label:selectedStationName.station ==ANY_STATION?t("AnyStation"): !selectedStationName.station&&!selectedStationName.stationName?t("SelectStation"):`${selectedStationName.station} (${selectedStationName.stationName})`, id: STATION_SELECTiON, showNavIcon: true },
      { label: t("Copy"), id: COPY_NODE, icon: <Duplicate /> },
      {
        label: t("Delete"),
        id: 6,
        icon: <Delete color={["acce3", "acce1"]} />,
      },
    ];
  }
  else if (contextNode && contextNode.type === PAN) {
    nodeDataList = [{ label: t("Paste"), id: 7, icon: <Doc /> }];
  }

  const fontSizes = [
    { fontSize: BIG, variant: "lTitle",text:t("Big") },
    { fontSize: MID, variant: "xxsTitle",text:t("Medium") },
    { fontSize: SMALL, variant: "normalText",text:t("Small") }
  ]

  const anyStationData = {
    station_name: ANY_STATION,
    station_shortname: ANY_STATION
  }


  const sortedStations = [...stationData].sort((a, b) => {
    const stationShortnameA = parseInt(a.station_shortname.substring(1));
    const stationShortnameB = parseInt(b.station_shortname.substring(1));
    return stationShortnameA - stationShortnameB;
  });

//POPPER FOR DIFFEREENT FONT SIZE LIST
  let fontSizePopper = <HvContainer className={classes.panelRight}>
    <HvStack direction="column" withNavigation>
      {fontSizes.map((data, i) => {
        return (
          <HvTypography
            onClick={() => {
              setFontSize(data.fontSize);
              setSaveButton(false);
            }}
            id={`textNodeFontSize1${i}`}
            variant={data.variant}
            className="textNodeFontSize"
          >
            {t(data.text)}
          </HvTypography>
        )
      })}
    </HvStack>
  </HvContainer>
//POPPER FOR STATION TAGGING LIST
  let stationTagPopper = <HvContainer className={classes.stationPopperStyle}>
    <HvStack style={{overflowY: "auto",maxHeight: "120px"}} direction="column" withNavigation>
      <HvTypography
        id="textNodeFontSize0"
        variant="xxsTitle"
        className={classes.stationTagFont}
      >
        {t("SelectStation")}
      </HvTypography>
      {sortedStations.map((data) => {
        return (
          <HvTypography
            id="textNodeFontSize1"
            variant="xxsTitle"
            className={classes.stationTagFont}
            onClick={() => tagStationToNodes(data)}
          >
            {`${data.station_shortname} (${data.station_name})`}
          </HvTypography>
        )
      })}

      <HvTypography
        id="textNodeFontSize0"
        variant="xxsTitle"
        className={classes.stationTagFont}
        onClick={() => tagStationToNodes(anyStationData)}
      >
        {t("AnyStation")}
      </HvTypography>
    </HvStack>
  </HvContainer>

  const commonPopper = (
    <Popper
      id={popperId}
      open={openPopper}
      placement="right-start"
      anchorEl={anchorEl}
      className={classes.popper}
    >
     {contextNode?.type === NODE_TEXT ? fontSizePopper : stationTagPopper}
    </Popper>
  );


  return (
    <>
      <div
        ref={wrapperRef}
        style={{
          left: `${position?.x - 20}px`,
          top: `${position?.y - 40}px`,
          position: "absolute",
        }}
      >
      { dropDownOpen && <HvDropDownMenu
          id="dropMenu"
          className={classes.dropdown}
          expanded={openContext}
          onClick={(e, item) => handleDropdownClick(e, item)}
          disablePortal={true}
          aria-label="dropdownMenu-1"
          keepOpened={true}
          classes={{ baseContainer: classes.baseContainer }}
          dataList={nodeDataList}
          onToggle={(e, s) => {
            e.preventDefault();
            setOpenContext(s);
            setAnchorEl(false);
          }}
        />}
        {contextNode && contextNode.type === NODE_TASK || NODE_TEXT ? commonPopper : ""}
        <ConfirmationDialogView
          confirmationMsg={deleteNodeConfirmation}
          reactFlowInstance={props.reactFlowInstance}
          setConfirmationMsg={setDeleteNodeConfirmation}
          displaySuccessSnackBar={props.displaySuccessSnackBar}
          messageId={workSpaceSliceInfo?.conformationPopUpState?.popupMessage}
          onConfirmation={deletNodeConfirmation}
          confirmationDialogClose={deleteNodeConfirmationClose}
          titleId={workSpaceSliceInfo?.conformationPopUpState?.popupTitle}
          defaultButton={
            workSpaceSliceInfo?.conformationPopUpState?.defaultButton
          }
          showCancelButton={
            workSpaceSliceInfo?.conformationPopUpState?.showCancelButton
          }
          unlinkDependency={props.unlinkDependency}
        />
      </div>
    </>
  );
};

ContextMenu.propTypes = {
  handleDropdownClick: PropTypes.func,
  position: PropTypes.object,
  openContext: PropTypes.bool,
  setOpenContext: PropTypes.func,
  setAnchorEl: PropTypes.func,
  setFontSize: PropTypes.func,
  openPopper: PropTypes.bool,
  popperId: PropTypes.string,
  anchorEl: PropTypes.oneOfType([PropTypes.object, PropTypes.bool]),
  nodeType: PropTypes.string,
  contextNode: PropTypes.object,
  dropDownOpen: PropTypes.bool
};

export default React.memo(ContextMenu);
