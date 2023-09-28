import React from 'react';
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
  HvCheckBox,
} from "@hitachivantara/uikit-react-core";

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
    borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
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
  },
  versionName: {
    lineHeight: "16px",
    height: "16px",
    marginLeft: "45px",
    marginTop: "0",
    marginBottom: "4px",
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
    lineHeight: "16px",
    height: "16px",
    marginLeft: "36px",
    width: "200px",
  },
  iconStyle: {
    marginRight: "5px",
    width: "45px",
    paddingTop: "10px",
  },
  descriptionStyle: {
    textOverflow: "ellipsis",
    overflow: "hidden",
    whiteSpace: "nowrap",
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
    "& .HvCheckBox-container":{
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
  filterContainer:{
    display: "flex"
  },
  filterButton:{
    paddingRight: "4px"
  }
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
  return (
    <aside className={classes.panelStyle}>
      <HvPanel className={classes.panelStyle}>
        {resourceLoading ? (
          <HvLoading className={classes.loaderContainer} />
        ) : (
          <>
            <div className={classes.headerStyle}>
              <div className={classes.headerContent}>
                <img alt='' src={ICONS.COMPUTINGTASK} className={classes.iconStyle} />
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
              Object.values(resourceData.fn_get_list_of_filters).map((data)=>
            (  
              <div className={classes.filterButton}>
              <HvCheckBox
                  label={data?.filter_type}
                  className={`${Array.isArray(symmetricalAsymmtrical) && symmetricalAsymmtrical.find(sym => data?.filter_type.includes(sym)) === data?.filter_type ? classes.FilterColor : classes.defaultFilterColor}`}
                  onClick={(e) => { symmetricalAsymmtricalButton(e,data?.filter_type)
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
                      key = {index}
                      onChange={() => {
                        accordionChange(data?.name)
                      }}
                      expanded={ isExpand !== undefined && isExpand[data?.name] === true ? false :true}                     
                    >
                      <HvListContainer
                        interactive
                        condensed
                        className={classes.listPostion}
                        key = {index}
                      >
                        {data?.tasks?.length !== 0 ? (
                          data?.tasks
                            ?.filter((insideData) => {
                              if(Array.isArray(symmetricalAsymmtrical) && symmetricalAsymmtrical.every(item => item === undefined)){
                                return insideData
                              }
                             else if(Array.isArray(insideData.filter_type)){
                               if (
                                  (Array.isArray(symmetricalAsymmtrical)) ||
                                  insideData?.filter_type === null
                                ) {
                                if(symmetricalAsymmtrical.some(value => insideData.filter_type.includes(value))){
                                  return insideData;
                                }
                              }} else
                              return insideData;
                            })
                            .map((insideData, index) => (
                              <>
                                <HvListItem
                                  draggable
                                  key = {index}
                                  startAdornment={
                                    <img
                                      alt=''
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
                                  className={`${classes.listStyle} ${
                                    (insideData?.task_type === INTEGRATOR[1] &&
                                      integratorNode?.length === 1) ||
                                    (insideData?.task_type === AGGREGATOR[1] &&
                                      aggregatorNode?.length === 1)
                                      ? classes.disableNode
                                      : ""
                                  }`}
                                >
                                  <HvTooltip
                                    title={
                                      insideData.task_name.length >
                                        MAX_TASK_NAME && (
                                        <HvTypography>
                                          {insideData.task_name
                                            ? insideData.task_name
                                            : t("NoTaskFound")}
                                        </HvTypography>
                                      )
                                    }
                                  >
                                    <HvTypography
                                      className={`${classes.taskName} ${classes.descriptionStyle}`}
                                    >
                                      {insideData.task_name
                                        ? insideData.task_name
                                        : t("NoTaskFound")}{" "}
                                    </HvTypography>
                                  </HvTooltip>
                                  {insideData.description !== "" && (
                                    <div
                                      className={classes.descriptionListStyle}
                                      onMouseMove={() =>
                                        setTooltipVisibility(true)
                                      }
                                    >
                                      <HvTooltip
                                        placement="bottom-start"
                                        title={
                                          tooltipVisibility &&
                                          insideData.description.length >
                                            MAX_TASK_DESCRIPTION_LENGTH && (
                                            <HvTypography>
                                              {insideData.description}
                                            </HvTypography>
                                          )
                                        }
                                      >
                                        <HvTypography
                                          variant="vizText"
                                          className={classes.descriptionStyle}
                                        >
                                          {insideData.description}
                                        </HvTypography>
                                      </HvTooltip>
                                    </div>
                                  )}
                                  <HvTypography
                                    variant="normalText"
                                    className={classes.versionName}
                                  >
                                    {insideData?.task_type === AGGREGATOR[1] ||
                                    insideData?.task_type === INTEGRATOR[1]
                                      ? ""
                                      : insideData.version
                                      ? `${t("version")} ${insideData.version}`
                                      : t("NoTaskFound")}{" "}
                                  </HvTypography>
                                </HvListItem>
                              </>
                            ))
                        ) : (
                          <div className={classes.headerContent}>
                            <Info />
                            <HvLabel>{`${t("NoTaskFound")} ${
                              data?.name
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
