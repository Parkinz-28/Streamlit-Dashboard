import React from 'react';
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
  theme
} from "@hitachivantara/uikit-react-core";

import { ICONS } from "@assets/icons/icons";
import useWorkSpaceDrawer from "./useWorkSpaceDrawer";
import {
  AGGREGATOR,
  INTEGRATOR,
  MAX_TASK_DRAWER_NAME_LENGTH,
  MIN_REVISION_NUMBER
} from "@core/constants";
import { css } from '@emotion/css';
import DescriptionInfoToolTipDrawer from "./DescriptionInfoToolTipDrawer";

const styles = {
  headerStyle: css({
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "8px",
    alignItems: 'center',
    height: 32
  }),
  headerContent: css({
    display: "flex",
    alignItems: "center",
    height: 32
  }),
  listPostion: css({
    padding: "3px 3px",
    "& .HvListItem-gutters": {
      padding: 0,
      userSelect: "none",
    },
    "& .HvListItem-interactive:not(.HvListItem-disabled):not(.HvListItem-selected):hover": {
      borderRadius: 2
    }
  }),
  accodionStyle: css({
    marginBottom: 8,
    overflow:"hidden",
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
  }),
  listStyle: css({
    display: "flex",
    justifyContent: "space-between",
    height: "60px",
    "&:focus": {
      background: theme.colors.atmo1,
      boxShadow: `0 0 0 1px ${theme.colors.cat16}, 0 0 0 3px rgba(29,155,209,.3)`,
      outlineColor: theme.colors.cat16,
      outlineStyle: "solid",
      outlineWidth: "2px",
      outlineOffset: "-1px",
    },
  }),
  taskName: css({
    fontWeight: "bold",
    margin: "0",
    textOverflow: "ellipsis",
    overflow: "hidden",
    whiteSpace: "nowrap",
  }),
  versionName: css({
    marginLeft: 5,
    paddingTop: 1.1,
    paddingRight: 4,
    fontSize: 10
  }),
  loaderContainer: css({
    display: "flex",
    justifyContent: "center",
    top: "50%",
    left: "45%",
    textAlign: "center",
    position: "absolute",
    backgroundColor: theme.colors.atmo1,
  }),
  closeBtnStyle: css({
    "& .HvIconBase-s": {
      "&:hover": {
        backgroundColor: theme.colors.atmo3,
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
  }),
  rootStyle: css({
    "&:hover": {
      backgroundColor: "unset"
    }
  }),
  panelStyle: css({
    height: "calc(100vh - 130px)",
    width: "calc(103vh / 2)",
    borderTop: `1px solid ${theme.colors.atmo3}`,
    "& .HvPanel-root": {
      padding: "0px 16px 16px 16px",
      boxShadow: `8px 12px 6px 9px ${theme.colors.atmo1}`
    },
    userSelect: "none",
    WebkitUserSelect: "none",
    zIndex: 1
  }),
  drawerContent: css({
    padding: 0,
    overflow: "auto",
    marginTop: "99px",
  }),
  drawerContent1: css({
    padding: 0,
    overflow: "auto",
    marginTop: "71px",
  }),
  descriptionListStyle: css({
    display: "flex",
    alignItems: "center"
  }),
  listItem: css({
    display: "flex",
    alignItems: "center"
  }),
  iconStyle: css({
    marginRight: "8px",
    marginLeft: 4
  }),
  tseIconStyle: css({
    marginRight: "8px",
    marginLeft: 4
  }),
  iconStyleHeader: css({
    height: 32
  }),
  descriptionStyle: css({
    width:"86%"
  }),
  disableNode: css({
    cursor: "none",
    pointerEvents: "none",
    opacity: 0.5,
  }),
  defaultFilterColor: css({
    "& .HvCheckBox-container:hover": {
      borderRadius: "15px",
      paddingLeft: "0px",
    },
    "& .MuiButtonBase-root": {
      display:"none !important",
    },
    "& .HvCheckBox-label": {
      padding: "0px 6px 0px 6px",
      lineHeight: "27px",
      fontSize: "15px",
      border: ` 2px solid ${theme.colors.atmo2}`,
      borderRadius: "15px",
    },
    "& .HvCheckBox-container": {
      transition: "none"
    }
  }),
  FilterColor: css({
    backgroundColor: theme.colors.secondary,
    borderRadius: "15px",
    "& .HvCheckBox-container:hover": {
      backgroundColor: theme.colors.secondary,
      borderRadius: "15px",
      paddingLeft: "0px",
    },
    "& .HvIconBase-s": {
      width: "0px",
    },
    "& .MuiCheckbox-root":{
      display:"none !important"
    },
    "& .HvCheckBox-label": {
      padding: "0px 6px 0px 6px",
      lineHeight: "28px",
      fontSize: "15px",
      color: "white",
      border: `2px solid ${theme.colors.secondary}`,
      borderRadius: "15px",
    },
    "& .HvCheckBox-container": {
      transition: "none",
    },
  }),
  filterContainer: css({
    display: "flex"
  }),
  filterButton: css({
    paddingRight: "4px"
  }),
  rapNameVersion: css({
    display: "flex",
  }),
  headingStyle: css({
    marginLeft: 8,
    lineHeight: "24px",
    fontSize: "16px",
  }),
  fixedHeaderStyle: css({
    position: "fixed",
    zIndex: 1000,
    background: theme.colors.atmo1,
    width: "calc(100vh / 2)",
    paddingTop: "16px"
  }),
  isoDrawerHeaderStyle1: css({
    position: "fixed",
    zIndex: 1000,
    background: theme.colors.atmo1,
    width: "calc(98vh / 2)",
    paddingTop: "16px"
  }),
  longTaskNames:css({
    width:150
  })
};

const WorkspaceDrawer = (props) => {
  const classes = styles;
  const { t } = useTranslation();
  const {
    handleCloseDrawer,
    resourceData,
    resourceLoading,
    onDragStart,
    handleDragEnd,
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
      imageSrc = ICONS[nodeIcons]
      return imageSrc;
    } else {
      imageSrc = ICONS.COMPUTINGTASK
      return imageSrc;
    }
  };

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
                    <img alt='' src={ICONS.COMPUTINGTASK} draggable={false}/>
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
                    startIcon={<Close color="secondary_60" id="closeBtn" size="S" />}
                    icon
                    variant="secondaryGhost"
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
                          symmetricalAsymmtricalButton(e, data?.filter_type);
                        }}
                      />
                    </div>
                  )
                  )}
              </div>
            </div>
            <HvContainer disableGutters className={symmetricalAsymmtrical && symmetricalAsymmtrical.length === 0 ? classes.drawerContent1 : classes.drawerContent}  >
              {Object.keys(resourceData).length !== 0 &&
                Object.values(resourceData.view_study_groups).map(
                  (data, index) => (
                    <HvAccordion
                      id={"item1" + [index]}
                      label={data?.name}
                      headingLevel={3}
                      className={classes.accodionStyle}
                      key={index}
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
                        key={index}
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
                            .map((insideData, index) => {
                              let revisionNumber = insideData.revision !== MIN_REVISION_NUMBER ? t("RevisionNumber", { number: insideData.revision }) : "";
                              return (
                                <div key={insideData?.task_id}>
                                  <HvListItem
                                    draggable
                                    disableGutters
                                    startAdornment={
                                      <div className={classes.listItem}>
                                        <img
                                          alt=''
                                          src={
                                            getTaskIcon(insideData?.node_icons)
                                          }
                                          className={insideData?.node_icons ? classes.tseIconStyle : classes.iconStyle}
                                        ></img>
                                        <div className={classes.rapNameVersion}>
                                          <HvTypography
                                            component="span"
                                            className={`${classes.taskName} ${insideData.task_name?.length >
                                              MAX_TASK_DRAWER_NAME_LENGTH &&
                                              classes.longTaskNames
                                              }`}
                                          >
                                            <HvOverflowTooltip
                                              data={
                                                insideData.task_name
                                                  ? insideData.task_name
                                                  : t("NoTaskFound")
                                              }
                                            />
                                          </HvTypography>
                                          <HvTypography
                                            variant="body"
                                            className={classes.versionName}
                                          >
                                            {insideData?.task_type ===
                                              AGGREGATOR[1] ||
                                              insideData?.task_type ===
                                              INTEGRATOR[1]
                                              ? ""
                                              : insideData.version
                                                ? `${"v"}${insideData.version} ${revisionNumber}`
                                                : t("NoTaskFound")}{" "}
                                          </HvTypography>
                                        </div>
                                      </div>
                                    }
                                    onDragStart={(event) => {
                                      getTaskIcon(insideData?.node_icons)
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
                                    {insideData.description !== "" && (
                                      <div
                                        className={classes.descriptionListStyle}
                                      >
                                        <DescriptionInfoToolTipDrawer
                                          data={insideData}
                                        />
                                      </div>
                                    )}
                                  </HvListItem>
                                </div>
                              )})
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