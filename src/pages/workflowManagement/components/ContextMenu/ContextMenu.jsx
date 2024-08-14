import React, { useRef } from "react";
import { makeStyles } from "@mui/styles";
import {
  HvDropDownMenu,
  HvListContainer,
  HvPanel,
  HvListItem,
  HvOverflowTooltip,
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
  COPY_NODE,
  STATION_SELECTION,
  NO_TAG,
  MULTI_SELECTION,
  DELETE_MULTIPLE_TASK,
} from "@core/constants";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
const ContextMenu = (props) => {
  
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
    singleNodeSelectionRubberband,
    setDropDownOpen,
    allSelectedNodes
  } = props;


  const useStyles = makeStyles((theme) => ({
    dropdown: {
      "& .HvIconBase-s": {
        display: "none",
      },
      "& .HvDropDownMenu-container": {
        visibility: "hidden",
      }
    },
    baseContainer: {
      "& .HvPanel-root": {
        minWidth:"200px",
        borderRadius:"4px"
      }
    },
    fontSizeSmall: {
        fontSize: "12px",
        lineHeight: "18px",
    },
    fontSizeMid: {
        fontSize: "18px",
        lineHeight: "26px",
        paddingTop:"7px"
    },
    fontSizeBig: {
        fontSize: "32px",
        lineHeight: "42px"
    },
    stationTagFont: {
      fontFamily: "Open Sans",
      fontSize: "12px",
      fontWeight: "400",
      letterSpacing: " 0.36px",
      textAlign: "left",
      display: "flex"
    },
    stationTooltip:{
      width:150, 
      overflow:"hidden"
    },
    contextSubmenuStyle:{
      maxWidth: "300px",
      left: "25px",
      bottom: "20px",
      boxShadow: "0px 2px 12px 0px rgba(65, 65, 65, 0.12)",
      maxHeight:"50vh",
      borderRadius:"4px",
      minWidth:"180px",
      "& .HvListItem-root":{
        height:contextNode?.type === NODE_TASK ? "30px" : contextNode?.type === NODE_TEXT ? "40px" : "30px",
      }
    },

    borderBottomList:{
      "& li:nth-child(1)": {
        borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
      }
    },
    hidden: {
      display: "none"
    },
    textMargin:{
      marginRight:"4px"
    }
  }));

  const classes = useStyles();
  const { t } = useTranslation();
  const wrapperRef = useRef(null);
  const element = document.getElementById("dropMenu");

  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );

  useCloseIfOutsideWindow(wrapperRef);
  const stationData = useSelector((store) => store.workspaceStore.stationData);

  let nodeDataList = [];
  let sortedStations = []
  const fontSizes = [
    { fontSize: BIG,text:t("Big") },
    { fontSize: MID,text:t("Medium") },
    { fontSize: SMALL,text:t("Small") }
  ] 

  const noTagObject = {
    station_name: NO_TAG,
    station_shortname: NO_TAG
  }

  if (element) {
    element.style.visibility = "hidden";
  }
  sortedStations = [...stationData].sort((a, b) => {
    const stationShortnameA = parseInt(a.station_shortname.substring(1));
    const stationShortnameB = parseInt(b.station_shortname.substring(1));
    return stationShortnameA - stationShortnameB;
  });

  sortedStations.push(noTagObject)

  const isTextNode = contextNode && contextNode?.type === NODE_TEXT
  const isNodeTask = contextNode && contextNode?.type === NODE_TASK
  const isPan = contextNode && contextNode?.type === PAN
  const isMultiSelection = contextNode && contextNode?.type === MULTI_SELECTION
  if (isTextNode) {  
    nodeDataList = [
      { label: t("FontSize"), id: 2, showNavIcon: true, icon: <FontSize /> },
      { label: t("Copy"), id: 1, icon: <Duplicate /> },
      {
        label: t("Delete"),
        id: 3,
        icon: <Delete color={["acce3", "acce1"]} />,
      },
    ];
  } else if (isNodeTask) {

    nodeDataList = [
      { label:t("StationTagging"), id: STATION_SELECTION, showNavIcon: true },
      { label: t("Copy"), id: COPY_NODE, icon: <Duplicate /> },
      {
        label: t("Delete"),
        id: 6,
        icon: <Delete color={["acce3", "acce1"]} />,
      },
    ];
  }
  else if (isPan) {
    nodeDataList = [{ label: t("Paste"), id: 7, icon: <Doc /> }];
  }

  else if(isMultiSelection){
    nodeDataList = [
      { label:t("StationTagging"), id: MULTI_SELECTION, showNavIcon: true},
      {
        label: t("Delete"),
        id: DELETE_MULTIPLE_TASK,
        icon: <Delete color={["acce3", "acce1"]} />,
      },
    ];
  }

//CONTEXT FOR DIFFEREENT FONT SIZE LIST
  let fontSizeLsit = 
      fontSizes.map((data, i) => {
        return (
          <HvListItem
            id={`textNodeFontSize${i}`}
            onPointerDown={(e) => {
              setFontSize(data.fontSize);
              setDropDownOpen(false)
              setSaveButton(false);
            }}
            className={data.fontSize === BIG ? classes.fontSizeBig : data.fontSize === MID ? classes.fontSizeMid : data.fontSize === SMALL}
          >
            {t(data.text)}
          </HvListItem>
        )
      })
      const getFontSizeList= contextNode?.type === NODE_TEXT ? fontSizeLsit : ""
//CONTEXT FOR STATION TAGGING LIST
  let stationTagList =
    sortedStations.map((data,i) => {
    return (  
      <HvListItem
        id={`taskNodeFontSize${i}`}
        className={classes.stationTagFont}
        onClick={() => {tagStationToNodes(data); setOpenContext(false)}}
        selected={allSelectedNodes?.length <= 1 ? (contextNode?.data?.station===undefined && data?.station_shortname === NO_TAG) || data?.station_shortname === contextNode?.data?.station || singleNodeSelectionRubberband?.data?.station === data?.station_shortname :false }
      >
        <span className={classes.textMargin}>{data?.station_shortname}</span>
        {!(data?.station_shortname === data.station_name && data.station_name === NO_TAG) ? (
          <div className={classes.stationTooltip}>
            <HvOverflowTooltip
              data={`(${data?.station_name})`}
            /></div>) : ""}
      </HvListItem>
    )
  })


//POPPER FOR DIFFEREENT FONT SIZE LIST
  const commonPopper = (
    <Popper
      id={popperId}
      open={openPopper}
      placement="right-start"
      anchorEl={anchorEl}
    >
      <HvPanel
        className={classes.contextSubmenuStyle}
      >
        <HvListContainer
          interactive
        >
          {contextNode?.type === NODE_TASK || contextNode?.type === MULTI_SELECTION ? stationTagList : getFontSizeList }
        </HvListContainer>
      </HvPanel>
    </Popper>
  );


  const panClass = !isPan ? classes.borderBottomList : "";
  const rootClass = isMultiSelection ? "" : panClass;

  return (
    <>
      <div
        ref={wrapperRef}
        style={{
          left: `${position?.x - 20}px`,
          top: `${position?.y - 40}px`,
          position: "absolute",
          display:openContext ? "": "none"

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
          classes={{ 
            baseContainer: classes.baseContainer,
            root: rootClass 
          }}          
          dataList={nodeDataList}
          onContainerCreation={() => {}}
          onToggle={(e, s) => {
            if (e?.target.id === "" && e?.target.tagName === t("Div")) {
              setDropDownOpen(false);
            }
            setAnchorEl(false);
          }}
        />}
        {isNodeTask || NODE_TEXT ? commonPopper : ""}
        <ConfirmationDialogView
          confirmationMsg={deleteNodeConfirmation}
          reactFlowInstance={props.reactFlowInstance}
          setConfirmationMsg={setDeleteNodeConfirmation}
          displaySuccessSnackBar={props.displaySuccessSnackBar}
          messageId={workSpaceSliceInfo?.conformationPopUpState?.popupMessage}
          onConfirmation={() => {
            deletNodeConfirmation();
            setOpenContext(false);
            setAnchorEl(false);
          }}
          confirmationDialogClose={deleteNodeConfirmationClose}
          titleId={workSpaceSliceInfo?.conformationPopUpState?.popupTitle}
          delete={workSpaceSliceInfo?.conformationPopUpState?.delete}
          defaultButton={
            workSpaceSliceInfo?.conformationPopUpState?.defaultButton
          }
          showCancelButton={
            workSpaceSliceInfo?.conformationPopUpState?.showCancelButton
          }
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
  dropDownOpen: PropTypes.bool,
  setDropDownOpen: PropTypes.bool,
  allSelectedNodes: PropTypes.array,
  singleNodeSelectionRubberband:PropTypes.object
};

export default React.memo(ContextMenu);
