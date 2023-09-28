import React, { useState, useEffect, useRef } from 'react';
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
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
  HvGrid,
  HvCard,
} from "@hitachivantara/uikit-react-core";

import { defaultAppStyles } from "core/themes/defaultAppStyles";
import { ICONS } from "assets/icons/icons";
import useWorkSpaceDrawer from "./useWorkSpaceDrawer";
import {
  MAX_TASK_DESCRIPTION_LENGTH,
  MAX_TASK_NAME,
  AGGREGATOR,
  INTEGRATOR,
} from "core/constants";

const useStyles = makeStyles((theme) => ({
  headerStyle: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "10px",
  },
  headerContent: {
    display: "flex",
    alignItems: "center",
  },
  listPostion: {
    "& .HvListItem-gutters": {
      padding: 0,
      userSelect: "none",
    },
  },
  accodionStyle: {
    marginTop: "1px",
    marginBottom: "10px",
    "& .HvAccordion-label": {
      flexDirection: "row-reverse",
      justifyContent: "space-between",
      textTransform: "uppercase",
    },
  },
  listStyle: {
    height: "60px",
    margin: "4px",
    "&:focus": {
      background: `${theme.hv.palette.atmosphere.atmo1}`,
      boxShadow: `0 0 0 1px ${theme.hv.viz.palette.categorical.cviz16}, 0 0 0 4px rgba(29,155,209,.3)`,
      outlineColor: `${theme.hv.viz.palette.categorical.cviz16}`,
      outlineStyle: "solid",
      outlineWidth: "0px",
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
    },
    "& .HvButton-root": {
      padding: 0,
    },
    "& .HvButton-startIcon": {
      marginLeft: "20px",
      marginRight: "-20px",
    },
  },
  panelStyle: {
    height: "calc(100vh - 101px)",
    width: "calc(100vh / 2)",
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    "& .HvPanel-root": {
      padding: "12px",
    },
    userSelect: "none",
    WebkitUserSelect: "none",
  },
  drawerContent: {
    padding: 0,
    overflow: "auto",
  },
  descriptionListStyle: {
    display: "flex",
    lineHeight: 16,
    height: 16,
    // width: "100%",
    whiteSpace: "initial",
    //textOverflow: "ellipsis",
  },
  iconStyle: {
    marginRight: "5px",
    width: "34px",
    paddingTop: "8px",
  },
  descriptionStyle: {
    //maxLines: 3,
    //lineClamp: 2,
    //position: "relative",
    display: "-webkit-box !important",
    WebkitLineClamp: "2 !important",
    // whiteSpace: "normal",
    WebkitBoxOrient: "vertical !important",
    textWrap: "wrap"
    // maxHeight: "2.5em",
    // lineHeight: "1.5em",

    //flex: "1 1 auto"
    // wordBreak: "break-all",
    // whiteSpace: "nowrap",
    // overflow: "hidden",
    // textOverflow: "ellipsis",
    // width: "100%",
    //lineClamp: 2,
    // position: "contents"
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
  }
}));

const WorkspaceDrawer = (props) => {
  const classes = useStyles();
  const appStyles = defaultAppStyles();
  const { t } = useTranslation();
  const [isOverflowed, setIsOverflow] = useState(false);
  const textElementRef = useRef();
  useEffect(() => {
    console.log(textElementRef?.current?.scrollWidth)
    //setIsOverflow(textElementRef.current.scrollWidth > textElementRef.current.clientWidth);
  }, [textElementRef]);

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
  return (
    <aside className={classes.panelStyle}>
      <HvPanel className={classes.panelStyle}>
        {resourceLoading ? (
          <HvLoading className={classes.loaderContainer} />
        ) : (
          <>
            <div className={classes.headerStyle}>
              <div className={classes.headerContent}>
                <img src={ICONS.COMPUTINGTASK} className={classes.iconStyle} />
                <HvTypography variant="xxsTitle">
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
                  category="semantic"
                  className={classes.closeBtnStyle}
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
                      className={`${Array.isArray(symmetricalAsymmtrical) && symmetricalAsymmtrical.find(sym => data?.filter_type.includes(sym)) === data?.filter_type ? classes.FilterColor : classes.defaultFilterColor}`}
                      onClick={(e) => {
                        symmetricalAsymmtricalButton(e, data?.filter_type)
                      }}
                    />
                  </div>
                )
                )}
            </div>

            <HvContainer className={classes.drawerContent}>
              {Object.keys(resourceData).length !== 0 &&
                Object.values(resourceData.view_study_groups).map(
                  (data, index) => (
                    <HvAccordion
                      id={"item1" + [index]}
                      label={data?.name}
                      headingLevel={3}
                      className={classes.accodionStyle}
                      onChange={() => {
                        accordionChange(data?.name)
                      }}
                      expanded={isExpand !== undefined && isExpand[data?.name] === true ? true : false}
                    >
                      <HvListContainer
                        interactive
                        condensed
                        className={classes.listPostion}
                      >
                        {data?.tasks?.length !== 0 ? (
                          data?.tasks
                            ?.filter((insideData) => {
                              if (Array.isArray(symmetricalAsymmtrical) && symmetricalAsymmtrical.every(item => item === undefined)) {
                                return insideData
                              }
                              else if (Array.isArray(insideData.filter_type)) {
                                if (
                                  (Array.isArray(symmetricalAsymmtrical)) ||
                                  insideData?.filter_type === null
                                ) {
                                  if (symmetricalAsymmtrical.some(value => insideData.filter_type.includes(value))) {
                                    return insideData;
                                  }
                                }
                              } else
                                return insideData;
                            })
                            .map((insideData) => (
                              <>
                                <HvListItem
                                  draggable
                                  startAdornment={
                                    <img
                                      src={
                                        insideData?.task_type === AGGREGATOR[1]
                                          ? ICONS.AGGNODE
                                          : insideData?.task_type ===
                                            INTEGRATOR[1]
                                            ? ICONS.INTNODE
                                            : ICONS.COMPUTINGTASK
                                      }
                                      className={classes.iconStyle}
                                    ></img>
                                  }
                                  onDragStart={(event) => {
                                    onDragStart(
                                      event,
                                      JSON.stringify(insideData)
                                    );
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
                                  <div style={{ display: "flex" }}>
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
                                          ? `${"v"} ${insideData.version}`
                                          : t("NoTaskFound")}{" "}
                                    </HvTypography>
                                  </div>

                                  {insideData.description !== "" && (

                                    <div
                                      //  className={classes.descriptionListStyle}
                                      style={{ position: "relative", display: "flex" }}
                                      onMouseMove={() =>
                                        setTooltipVisibility(true)
                                      }
                                    >
                                      {/* <HvTooltip
                                        // disableHoverListener={!isOverflowed}
                                        placement="bottom-start"
                                        title={
                                          tooltipVisibility &&
                                          (
                                            <HvTypography>
                                              {insideData.description}
                                            </HvTypography>
                                          )
                                        }
                                      > */}

                                      <HvTypography
                                        variant="vizText"
                                        component="div"
                                        // ref={textElementRef}
                                        // className={classes.descriptionStyle}
                                        style={{
                                          display: "grid",


                                        }}
                                      >

                                        <HvOverflowTooltip placement="top" className={classes.descriptionStyle}
                                          data={insideData?.description}
                                        />

                                      </HvTypography>
                                      {/* </HvTooltip> */}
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

export default React.memo(WorkspaceDrawer);
