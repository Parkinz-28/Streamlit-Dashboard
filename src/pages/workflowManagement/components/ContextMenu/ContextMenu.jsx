import React, { useRef } from "react";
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
  Play
} from "@hitachivantara/uikit-react-icons";
import Popper from "@mui/material/Popper";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import useAutoSave from "@pages/workflowManagement/useAutoSave";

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
  COPY_NODES,
  CALCULATE,
  RECALCULATE,
} from "@core/constants";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { AccessData } from "@core/controlAccessIds";
import { css } from "@emotion/css";
import { taskExecutionStatus } from "@core/enums";

const ContextMenu = (props) => {
  const {
    contextNode,
    popperId,
    openPopper,
    anchorEl,
    setAnchorEl,
    setFontSize,
    position,
    setOpenContext,
    openContext,
    handleDropdownClick,
    useCloseIfOutsideWindow,
    dropDownOpen,
    tagStationToNodes,
    singleNodeSelectionRubberband,
    setDropDownOpen,
    allSelectedNodes
  } = props;
  const { t } = useTranslation();
  const { autoSaveCanvasTextNode } = useAutoSave();
  const currentState = useSelector((state) => state.workspaceStore.nodeStatusObject);

  const calculateContextOptions = (id) => {
    const isArresterNode = !!props.contextNode?.data?.additional_configuration?.arresterConfiguration
    let status = currentState[id] ?? props.contextNode?.data?.current_status ?? props.contextNode?.data?.default_status
    if (props?.contextNode?.data?.additional_configuration?.isNonCalculatableTask) return []
    if (((status === taskExecutionStatus.Success || status === taskExecutionStatus.Failed)) && !isArresterNode  ) return [{ label: t("ControlPanel.Recalculate"), id: RECALCULATE, icon: <Play /> }]
    if (status === taskExecutionStatus.New || status === taskExecutionStatus.Draft) return [{ label: t("Global.Calculate"), id: CALCULATE, icon: <Play /> }]
    if (status === taskExecutionStatus.Initiated || status === taskExecutionStatus.Queued || status === taskExecutionStatus.Calculating) return [{ label: t("Global.Calculate"), id: CALCULATE, icon: <Play />, disabled: true }]
    return []
  }

  const styles = {
    dropdown: css({
      "& .HvBaseDropdown-inputExtensionOpen": {
        visibility: "hidden",
      },
    }),
    disableRightClick:css({
      /* Added CSS to hide the right click option on canvas */
      "& .HvBaseDropdown-inputExtensionOpen":{
        height:'0px'
      },
      "& .HvBaseDropdown-anchor":{
       width:'0px'
      },
      "& .HvButton-root": {
        visibility: "hidden",
      },
    }),
    baseContainer: css({
      "& .HvPanel-root": {
        minWidth:"200px",
        borderRadius:"4px"
      },
      "& .HvBaseDropdown-inputExtensionOpen": {
        visibility: "hidden",
      },    
      zIndex: "1"
    }),
    fontSizeSmall: css({
        fontSize: "12px",
        lineHeight: "18px",
    }),
    fontSizeMid: css({
        fontSize: "18px",
        lineHeight: "26px",
        paddingTop:"7px"
    }),
    fontSizeBig: css({
        fontSize: "32px",
        lineHeight: "42px"
    }),
    stationTagFont: css({
      fontFamily: "Open Sans",
      fontSize: "12px",
      fontWeight: "400",
      letterSpacing: " 0.36px",
      textAlign: "left",
      display: "flex"
    }),
    stationTooltip:css({
      width:150, 
      overflow:"hidden"
    }),
    contextSubmenuStyle:css({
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
    }),

    borderBottomList:css({
      "& li:nth-child(1)": {
        display:"flex",
      },
      "& li:nth-child(2)": {
        display: (calculateContextOptions(props?.contextNode?.data?.id ?? -1)).length && "flex",
      },
    }),
    hidden: css({
      display: "none"
    }),
    textMargin:css({
      marginRight:"4px"
    })
  };

  const classes = styles;
  const wrapperRef = useRef(null);
  const element = document.getElementById("dropMenu");

  const { getControlPermission } = useControlPermissionService();
  const hasAccessPermission = getControlPermission(AccessData.canvasAccess.accessId);

  useCloseIfOutsideWindow(wrapperRef);
  const stationData = useSelector((store) => store.workspaceStore.stationData);

  let nodeDataList = [];
  let sortedStations = []
  const fontSizes = [
    { fontSize: BIG,text:t("ContextMenu.Big") },
    { fontSize: MID,text:t("ContextMenu.Medium") },
    { fontSize: SMALL,text:t("ContextMenu.Small") }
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
      { label: t("ContextMenu.FontSize"), id: 2, showNavIcon: true, icon: <FontSize /> },
      { label: t("ContextMenu.Copy"), id: 1, icon: <Duplicate /> },
      {
        label: t("Global.Delete"),
        id: 3,
        icon: <Delete color={["brand", "secondary"]} />,
      },
    ];
  } else if (isNodeTask) {

    nodeDataList = [
      ...(calculateContextOptions(props?.contextNode?.data?.id ?? -1)),
      { label:t("ContextMenu.StationTagging"), id: STATION_SELECTION, showNavIcon: true },
      { label: t("ContextMenu.Copy"), id: COPY_NODE, icon: <Duplicate /> },
      {
        label: t("Global.Delete"),
        id: 6,
        icon: <Delete color={["brand", "secondary"]} />,
      },
    ];
  }
  else if (isPan) {
    nodeDataList = [{ label: t("Paste"), id: 7, icon: <Doc /> }];
  }

  else if(isMultiSelection){
    nodeDataList = [
      { label:t("ContextMenu.StationTagging"), id: MULTI_SELECTION, showNavIcon: true},
      { label: t("ContextMenu.Copy"), id: COPY_NODES, icon: <Duplicate /> },
      {
        label: t("Global.Delete"),
        id: DELETE_MULTIPLE_TASK,
        icon: <Delete color={["brand", "secondary"]} />,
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
              setDropDownOpen(false);
              autoSaveCanvasTextNode(contextNode?.id, contextNode?.position.x, contextNode?.position.y, contextNode?.data?.textValue, data.fontSize);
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


  const rootClass = !isPan ? classes.borderBottomList : "";

  return (
    <>
      <div
        className={classes.disableRightClick}
        ref={wrapperRef}
        onContextMenu={(e) => {e.preventDefault();}}
        role="menu"
        aria-label="Context Menu"
        aria-hidden={openContext ? "false" : "true"}
        tabIndex={0}
        style={{
          left: `${position?.x - 20}px`,
          top: `${position?.y - 40}px`,
          position: "absolute",
          display:openContext ? "": "none"
        }}
      >
      {hasAccessPermission && dropDownOpen && <HvDropDownMenu
          id="dropMenu"
          className={classes.dropdown}
          expanded={openContext}
          onClick={(e, item) => handleDropdownClick(e, item)}
          disablePortal={true}
          aria-label="dropdownMenu-1"
          keepOpened={true}
          classes={{ 
            baseContainer: classes.baseContainer,
            menuList: rootClass 
          }}          
          dataList={nodeDataList}
          onContainerCreation={() => {}}
          onToggle={(e, s) => {
            if (e?.target.id === "" && e?.target.tagName === t("ContextMenu.Div")) {
              setDropDownOpen(false);
            }
            setAnchorEl(false);
          }}
        />}
        {isNodeTask || NODE_TEXT ? commonPopper : ""}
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
