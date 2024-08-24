import React, { useEffect, useRef, useState } from 'react';
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { Close, Info } from "@hitachivantara/uikit-react-icons";
import {
  HvLabel,
  HvPanel,
  HvAccordion,
  HvListContainer,
  HvListItem,
  HvButton,
  HvLoading,
  HvTypography,
  HvContainer,
  HvTooltip,
  HvOverflowTooltip,
  HvCheckBox,
} from "@hitachivantara/uikit-react-core";

import { ICONS } from "@assets/icons/icons";
import useWorkSpaceDrawer from "./useWorkSpaceDrawer";
import {
  AGGREGATOR,
  INTEGRATOR,
} from "@core/constants";
import { current } from '@reduxjs/toolkit';
import { PermDeviceInformationOutlined } from '@mui/icons-material';

const useStyles = makeStyles((theme) => ({
  headerStyle: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "8px",
    alignItems: 'center',
    height: 32
  },
  headerContent: {
    display: "flex",
    alignItems: "center",
    height: 32
  },
  listPostion: {
    padding: "0px 3px",
    "& .HvListItem-gutters": {
      padding: 0,
      userSelect: "none",
    },
    "& .HvListItem-interactive:not(.HvListItem-disabled):not(.HvListItem-selected):hover": {
      borderRadius: 2
    }
  },
  accodionStyle: {
    marginBottom: 8,
    "& .HvAccordion-label.focus-visible": {
      boxShadow: "unset",
    },
    "& .HvAccordion-label": {
      flexDirection: "row-reverse",
      justifyContent: "space-between",
      paddingLeft: 8,
    },
    "& .HvAccordion-label:hover": {
      borderRadius: 2
    }
  },
  listStyle: {
    height: "60px",
    "&:focus": {
      background: `${theme.hv.palette.atmosphere.atmo1}`,
      boxShadow: `0 0 0 1px ${theme.hv.viz.palette.categorical.cviz16}, 0 0 0 3px rgba(29,155,209,.3)`,
      outlineColor: `${theme.hv.viz.palette.categorical.cviz16}`,
      outlineStyle: "solid",
      outlineWidth: "2px",
      outlineOffset: "-1px",
    },
  },
  taskName: {
    fontWeight: "bold",
    paddingTop: "9px",
    margin: "0",
    textOverflow: "ellipsis",
    overflow: "hidden",
    whiteSpace: "nowrap",
  },
  versionName: {
    marginLeft: 5,
    paddingTop: 9,
    paddingRight: 4,
    fontSize: 10
  },
  loaderContainer: {
    display: "flex",
    justifyContent: "center",
    top: "50%",
    left: "45%",
    textAlign: "center",
    position: "absolute",
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
  },
  closeBtnStyle: {
    "& .HvIconBase-s": {
      "&:hover": {
        backgroundColor: theme.hv.palette.atmosphere.atmo3,
      },
      "& .HvButton-ghost:hover": {
        backgroundColor: "unset"
      }
    },
    "& .HvButton-root": {
      padding: 0,
    },
    "& .HvButton-startIcon": {
      marginLeft: "20px",
      marginRight: "20px",
    },
  },
  rootStyle: {
    "&:hover": {
      backgroundColor: "unset"
    }
  },
  panelStyle: {
    height: "calc(100vh - 101px)",
    width: "calc(103vh / 2)",
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    "& .HvPanel-root": {
      padding: "0px 16px 16px 16px",
      boxShadow: `8px 12px 6px 9px ${theme.hv.palette.atmosphere.atmo1}`
    },
    userSelect: "none",
    WebkitUserSelect: "none",
  },
  drawerContent: {
    padding: 0,
    overflow: "auto",
    marginTop: "99px",
  },
  drawerContent1: {
    padding: 0,
    overflow: "auto",
    marginTop: "71px",
  },
  descriptionListStyle: {
    lineHeight: 16,
    height: 16,
    width: "100%",
    whiteSpace: "initial"
  },
  iconStyle: {
    marginRight: "8px",
    paddingTop: "8px",
    marginLeft: 4
  },
  tseIconStyle: {
    marginRight: "8px",
    paddingTop: "10px",
    marginLeft: 4
  },
  iconStyleHeader: {
    height: 32
  },
  descriptionStyle: {
    overflow: "hidden",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    paddingRight: 5,
    whiteSpace: "pre-wrap"
  },
  disableNode: {
    cursor: "none",
    pointerEvents: "none",
    opacity: 0.5,
  },
  defaultFilterColor: {
    "& .HvCheckBox-container:hover": {
      borderRadius: "15px",
      paddingLeft: "0px",
    },
    "& .HvIconBase-s": {
      width: "0px",
    },
    "& .HvCheckBox-label": {
      padding: "0px 6px 0px 6px",
      lineHeight: "27px",
      fontSize: "15px",
      border: ` 2px solid ${theme.hv.palette.accent.acce9}`,
      borderRadius: "15px",
    },
    "& .HvCheckBox-container": {
      transition: "none"
    }
  },
  FilterColor: {
    backgroundColor: `${theme.hv.palette.accent.acce1}`,
    borderRadius: "15px",
    "& .HvCheckBox-container:hover": {
      backgroundColor: `${theme.hv.palette.accent.acce1}`,
      borderRadius: "15px",
      paddingLeft: "0px",
    },
    "& .HvIconBase-s": {
      width: "0px",
    },
    "& .HvCheckBox-label": {
      padding: "0px 6px 0px 6px",
      lineHeight: "28px",
      fontSize: "15px",
      color: "white",
      border: `2px solid ${theme.hv.palette.accent.acce1}`,
      borderRadius: "15px",
    },
    "& .HvCheckBox-container": {
      transition: "none",
    },
  },
  filterContainer: {
    display: "flex"
  },
  filterButton: {
    paddingRight: "4px"
  },
  rapNameVersion: {
    display: "flex"
  },
  headingStyle: {
    marginLeft: 8,
    lineHeight: "24px",
    fontSize: "16px",
  },
  fixedHeaderStyle: {
    position: "fixed",
    zIndex: 1000,
    background: `${theme.hv.palette.atmosphere.atmo1}`,
    width: "calc(100vh / 2)",
    paddingTop: "16px"
  },
  isoDrawerHeaderStyle1: {
    position: "fixed",
    zIndex: 1000,
    background: `${theme.hv.palette.atmosphere.atmo1}`,
    width: "calc(98vh / 2)",
    paddingTop: "16px"
  },
}));

const WorkspaceDrawer = (props) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const {
    handleCloseDrawer,
    resourceData,
    resourceLoading,
    onDragStart,
    handleDragEnd,
    tooltipVisibility,
    setTooltipVisibility,
    isExpand,
    accordionChange,
    symmetricalAsymmtricalButton,
    symmetricalAsymmtrical,
  } = useWorkSpaceDrawer(props);

  const aggregatorNode = props?.nodes?.filter((item) => {
    return item?.data?.taskType === AGGREGATOR[1];
  });
  const integratorNode = props?.nodes?.filter((item) => {
    return item?.data?.taskType === INTEGRATOR[1];
  });

  let imageSrc = ""

  function createDragImage(imageSrc) {
    const dragImage = new Image();
    dragImage.src = imageSrc;
    dragImage.width = 50; // Set the desired width for the drag image
    return dragImage;
  }

  const getTaskIcon = (nodeIcons) => {
    if (nodeIcons) {
      imageSrc = ICONS.TSEDRAWERNODES
      return ICONS.TSEDRAWERNODES;
    } else {
      imageSrc = ICONS.COMPUTINGTASK
      return ICONS.COMPUTINGTASK;
    }
  };

  const taskDescriptionRefs = useRef([[]]);
  const tooltipDivRefs = useRef([[]]);

  const [renderCount, setRenderCount] = useState(0);

  function getArrayDimensions(arr) {
    let dimensions = [];

    function findDimensions(array, depth) {
      if (Array.isArray(array)) {
        dimensions[depth] = dimensions[depth] || 0;
        dimensions[depth] = Math.max(dimensions[depth], array.length);
        array.forEach(subArray => findDimensions(subArray, depth + 1));
      }
    }

    findDimensions(arr, 0);
    return dimensions;
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      const handleResize = (i, j) => {
        const taskDescriptionElement = taskDescriptionRefs.current[i][j];
        if (taskDescriptionElement) {
          const scrollHeight = parseInt(taskDescriptionElement.scrollHeight, 10);
          const elementHeight = parseInt(taskDescriptionElement.clientHeight, 10);
          setTooltipVisibility(scrollHeight > elementHeight);
  
          console.log(`Element height: ${elementHeight} and Scroll height: ${scrollHeight}`);
        }
      };
  
      console.log("Before return:");
      console.log(tooltipDivRefs.current);
  
  
      for (let i = 0; i < tooltipDivRefs.current.length; i++) {
  
        for (let j = 0; j < tooltipDivRefs.current[i].length; j++) {
          const tooltipDivRef = tooltipDivRefs.current[i][j];
          console.log(tooltipDivRef);
          if (tooltipDivRef) {
            tooltipDivRef.addEventListener("mousemove", () => handleResize(i, j));
          }
        }
  
      }
    },500);

    return () => {
      clearTimeout(timer);
      for (let i = 0; i < tooltipDivRefs.current.length; i++) {
        for (let j = 0; j < tooltipDivRefs.current[i].length; j++) {
          const tooltipDivRef = tooltipDivRefs.current[i][j];
          console.log(tooltipDivRef);
          if (tooltipDivRef) {
            tooltipDivRef.removeEventListener("mousemove", () => handleResize(i, j));
          }
        }
      }
      console.log("After return:");
      console.log(tooltipDivRefs.current);
    }
  }, []);

  return (
    <aside className={classes.panelStyle}>
      <HvPanel id="panelScrollId" className={classes.panelStyle} >
        <style>
          {`
            #panelScrollId::-webkit-scrollbar-track{
            margin-top: 7.5rem;
          
            }`}
        </style>
        {resourceLoading ? (
          <HvLoading className={classes.loaderContainer} />
        ) : (
          <>
            <div className={symmetricalAsymmtrical && symmetricalAsymmtrical.length === 0 ? classes.fixedHeaderStyle : classes.isoDrawerHeaderStyle1}>
              <div className={classes.headerStyle}>
                <div className={classes.headerContent}>
                  <div className={classes.iconStyleHeader} >
                    <img alt='' src={ICONS.COMPUTINGTASK} />
                  </div>
                  <HvTypography variant="xxsTitle" className={classes.headingStyle}>
                    {t("TaskDrawer")}
                  </HvTypography>
                </div>
                <HvTooltip
                  placement="bottom"
                  title={
                    <HvTypography position="bottom">{t("Close")}</HvTypography>
                  }
                >
                  <HvButton
                    startIcon={<Close id="closeBtn" iconSize="S" />}
                    category="ghost"
                    className={classes.closeBtnStyle}
                    classes={{ root: classes.rootStyle }}
                    onClick={handleCloseDrawer}
                  />
                </HvTooltip>
              </div>
              {/* Hiding the search box and it
            it will used in feature.
             <HvInput
              className={appStyles.inputDefaultStyle}
              type="search"
              aria-label="Select country"
              placeholder="Search"
              onChange={(e) => {
                setSearchFilter(e.target.value);
              }}
            /> */}
              <div className={classes.filterContainer}>
                {Object.keys(resourceData).length !== 0 &&
                  Object.values(resourceData.fn_get_list_of_filters).map((data) =>
                  (
                    <div className={classes.filterButton}>
                      <HvCheckBox
                        label={data?.filter_type}
                        className={`${Array.isArray(symmetricalAsymmtrical) && symmetricalAsymmtrical?.find(sym => data?.filter_type.includes(sym)) === data?.filter_type ? classes.FilterColor : classes.defaultFilterColor}`}
                        onClick={(e) => {
                          symmetricalAsymmtricalButton(e, data?.filter_type)
                        }}
                      />
                    </div>
                  )
                  )}
              </div>
            </div>
            <HvContainer className={symmetricalAsymmtrical && symmetricalAsymmtrical.length === 0 ? classes.drawerContent1 : classes.drawerContent}  >
              {Object.keys(resourceData).length !== 0 &&
                Object.values(resourceData.view_study_groups).map(
                  (data, index1) => (


                    <HvAccordion
                      id={"item1" + [index1]}
                      label={data?.name}
                      headingLevel={3}
                      className={classes.accodionStyle}
                      key={index1}
                      onChange={() => {
                        props.setDropDownOpen(false);
                        props.setDropDownOpenHeader(false);
                        accordionChange(data?.name)
                      }}
                      expanded={isExpand !== undefined && isExpand[data?.name] === true ? true : false}
                    >
                      <HvListContainer
                        interactive
                        condensed
                        className={classes.listPostion}
                        key={index1}
                      >
                        {data?.tasks?.length !== 0 ? (
                          data?.tasks
                            ?.filter((insideData) => {
                              if (Array.isArray(symmetricalAsymmtrical) && symmetricalAsymmtrical?.every(item => item === undefined)) {
                                return insideData
                              }
                              else if (Array.isArray(insideData.filter_type)) {
                                if (
                                  (Array.isArray(symmetricalAsymmtrical)) ||
                                  insideData?.filter_type === null
                                ) {
                                  if (symmetricalAsymmtrical?.some(value => insideData.filter_type.includes(value))) {
                                    return insideData;
                                  }
                                }
                              } else
                                return insideData;
                            })
                            .map((insideData, index2) => (
                              <>
                                <HvListItem
                                  draggable
                                  key={index2}
                                  startAdornment={
                                    <img
                                      alt=''
                                      src={
                                        getTaskIcon(insideData?.node_icons)
                                      }
                                      className={insideData?.node_icons ? classes.tseIconStyle : classes.iconStyle}
                                    ></img>
                                  }
                                  onDragStart={(event) => {
                                    props.setDropDownOpen(false);
                                    props.setDropDownOpenHeader(false);
                                    event.dataTransfer.setData("text/plain", "");
                                    event.dataTransfer.setDragImage(createDragImage(imageSrc), 0, 0);

                                    onDragStart(event, JSON.stringify(insideData));
                                    handleDragEnd();
                                  }}
                                  className={`${classes.listStyle} ${(insideData?.task_type === INTEGRATOR[1] &&
                                    integratorNode?.length === 1) ||
                                    (insideData?.task_type === AGGREGATOR[1] &&
                                      aggregatorNode?.length === 1)
                                    ? classes.disableNode
                                    : ""
                                    }`}
                                >
                                  <div className={classes.rapNameVersion}>
                                    <HvTypography component="span"
                                      className={`${classes.taskName}`}
                                    >
                                      <HvOverflowTooltip data={insideData.task_name
                                        ? insideData.task_name
                                        : t("NoTaskFound")}
                                      />
                                    </HvTypography>
                                    <HvTypography
                                      variant="normalText"
                                      className={classes.versionName}
                                    >
                                      {insideData?.task_type === AGGREGATOR[1] ||
                                        insideData?.task_type === INTEGRATOR[1]
                                        ? ""
                                        : insideData.version
                                          ? `${"v"}${insideData.version}`
                                          : t("NoTaskFound")}{" "}
                                    </HvTypography>
                                  </div>

                                  {insideData.description !== "" && (

                                    <div
                                      className={classes.descriptionListStyle}
                                      ref={(el) => {
                                        
                                        if (!tooltipDivRefs.current[index1]) {
                                          tooltipDivRefs.current[index1] = [];
                                        }
                                        tooltipDivRefs.current[index1][index2] = el}}
                                    >
                                      <HvTooltip
                                        placement="bottom-start"
                                        title={
                                          tooltipVisibility &&
                                          (
                                            <HvTypography>
                                              {insideData.description}
                                            </HvTypography>
                                          )
                                        }
                                      >
                                        <HvTypography
                                          variant="vizText"
                                          className={classes.descriptionStyle}
                                          ref={(el) => {
                                            if (!taskDescriptionRefs.current[index1]) {
                                              taskDescriptionRefs.current[index1] = [];
                                            }
                                            taskDescriptionRefs.current[index1][index2] = el}}
                                        >
                                          {insideData.description}
                                        </HvTypography>
                                      </HvTooltip>
                                    </div>
                                  )}
                                </HvListItem>
                              </>

                            ))
                        ) : (
                          <div className={classes.headerContent}>
                            <Info />
                            <HvLabel>{`${t("NoTaskFound")} ${data?.name
                              }`}</HvLabel>
                          </div>
                        )}
                      </HvListContainer>
                    </HvAccordion>
                  )
                )}
            </HvContainer>
          </>
        )}
      </HvPanel>
    </aside>
  );
};
WorkspaceDrawer.propTypes = {
  setDropDownOpen: PropTypes.bool,
  setDropDownOpenHeader: PropTypes.bool
};
export default React.memo(WorkspaceDrawer);