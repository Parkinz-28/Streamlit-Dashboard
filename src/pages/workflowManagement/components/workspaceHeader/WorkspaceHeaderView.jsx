import React from 'react';
import PropTypes from "prop-types";
import {
  HvButton,
  HvDropdown,
  HvOverflowTooltip,
  HvContainer,
  HvTypography,
  HvDropDownMenu,
  HvBanner,
  HvGrid,
  HvBannerContent,
  HvTimeAgo,
  theme,
  HvBadge
} from "@hitachivantara/uikit-react-core";
import { Add, Delete, DocExcel, Deploy, Forwards, Home, Info, Fail} from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import {Breadcrumbs} from '@mui/material';
import useWorkspaceHeader from "./useWorkspaceHeader";
import NewVersionPopup from "../newVersionPopup/NewVersionPopup";
import { ICONS } from "@assets/icons/icons.js";
import { CURRENT, OUTDATED, SAVE_TEMPLATE, EXPORT_CANVAS, DELETE_VERSIONS, ARCHIVED, AGGREGATOR, ROLE_PRIVILEGES, NODE_TASK, VERSION_HISTORY, CANVAS_OBSOLETE_WARNING, NEW_VERSION, OWNER, EDITOR, NODE_UPGRADE } from "@core/constants.js";
import PredefinedTemplatesPopup from "@components/predefinedTemplates/PredefinedTemplates";
import ExportCanvas from './dialog/ExportCanvas';
import SaveTemplatePopup from '@components/saveTemplates/SaveTemplatePopup';
import { useDispatch, useSelector } from 'react-redux';
import { setOutdatePopup, setOutdatedPopupStatus } from '@pages/workflowManagement/workspaceManagementSlice';
import PublishDialogView from '../gatorTaskControlPanel/dialog/PublishModel/PublishDialogView';
import { LoaderView } from '@components';
import { checkPrivileges } from '@core/utilities/privileges';
import { setOpenOutdatedContextPopup } from '../store/workspaceSlice';
import TaskUpgrade from './dialog/TaskUpgrade';
import { HvButtonWrapper, HvTypographyWrapper } from '@core/controls/Wrappers';
import { AccessData } from '@core/controlAccessIds';
import useControlPermissionService from '@core/controls/useControlPermissionService';
import { css } from "@emotion/css";

const styles = {
  appBorder: css({
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
    minHeight: "55px",
    display: "flex",
    alignItems: "center",
    backgroundColor: theme.colors.atmo1,
    maxWidth: "100%",
    position: "relative",
    padding: "16px",
    zIndex: "10"
  }),
  notificationIcon: css({
    "& .HvBadge-badge": {
      backgroundColor: theme.colors.primary,
      zIndex: "1",
      position: 'relative',
      right: '8px',
  }
  }),
  dotIcon: css({
    minWidth: "8px",
    minHeight: "8px",
    marginLeft: "10px"
  }),
  noBoxShadow: css({
    boxShadow: "none",
  }),
  studyTabStyle: css({
    "& button.HvMultiButton-button": {
      minWidth: "auto",
    },
    "& button.HvMultiButton-button.HvMultiButton-selected": {
      border: `1px solid ${theme.colors.secondary}`,
    },
  }),
  loaderContainer: css({
    display: "flex",
    justifyContent: "center",
    left: "50%",
    textAlign: "center",
    position: "absolute",
  }),
  dropHeader: css({
    border: "0 !important",
    minWidth: 160,
    "& :hover": {
      border: 0,
    },
    "& .HvBaseDropdown-selection": {
      "& .HvTypography-body": {
        fontSize: 18,
        lineHeight: 2,
      },
    },
  }),
  dropdownListContainer: css({
    "& .HvDropdownList-listContainer": {
      padding: 11,
      "& .HvListContainer-root":{
        maxHeight: "none"
      }
    },
    maxHeight: 300,
    overflow: "auto",
  }),
  dropRootList: css({
    minWidth: 140,
  }),
  labelSelected: css({
    fontSize: 18,
  }),
  breadcrumbs:css({
    width:"100%",
    flex: 1
  }),
  workspaceDetailsLeft: css({
    width:"100%",
    height:"32px",
    "& .MuiBreadcrumbs-li:not(:first-of-type, :last-of-type)" : {
      maxWidth:"calc(100% - 250px)"
    },
    "& .MuiBreadcrumbs-separator":{
      margin:"0px"
    },
    "& .MuiButton-root:hover": {
      backgroundColor: "rgba(65, 65, 65, 0.2)",
    },
  }),
  workspaceDetailsRight: css({
    height:"32px",
    display: "flex",
    justifyContent: "flex-end",
  }),
  multiButtonRoot: css({
    marginLeft: 15,
  }),
  multiButtonClass: css({
    padding: "0 15px !important",
  }),
  workspaceSave: css({
    marginRight: 5
  }),
  versionDropRootList: css({
    marginRight:"8px",
    maxWidth: 260,
    minWidth: 250,
    "& .HvBaseDropdown-rootDisabled": {
      marginBottom: 5
    },
  }),
  versionDropDownRoot: css({
    height: "32px",
    maxWidth: 245
  }),
  versionDropDownLabel: css({
    float: "left",
    margin: "8px 5px 5px 0"
  }),
  versionIcons: css({
    float: "right",
    marginRight: 1,
  }),
  versionApproved: css({
    color: theme.colors.positive
  }),
  versionOutdated: css({
    color: theme.colors.secondary_60
  }),
  deleteIcon: css({
    minWidth:"max-content",
    "& .HvListItem-disabled": {
      color: theme.colors.secondary_60,
      "& .HvTypography-selectedNavText ": {
        color: theme.colors.secondary_60
      },
    },
    "& .HvListItem-gutters": {
      display: "flex",
      alignItems: "center"
    },
    "& .HvListItem-startAdornment": {
      padding: "0px"
    }
  }),
  deleteVersionTextStyle: css({
    "& .HvFocus-focusDisabled": {
      color: theme.colors.secondary_60
    },
  }),
  saveTemplateStyle: css({
    display:"flex",
    "& .HvFocus-focusDisabled": {
      color: theme.colors.secondary_60
    },
  }),
  disableVersion: css({
    float: "left",
    margin: "8px 5px 5px 0",
    color: theme.colors.secondary_60
  }),
  publishButton: css({
    width: 100,
    flex: "0 0 auto"
  }),
  publishedButton: css({
    width: 100,
    color: theme.colors.positive
  }),
  buttonStyle: css({
    fontSize: "20px",
    fontWeight: 400,
    lineHeight: "30px",
    color: theme.colors.secondary,
    
  }),
  titleMaxWidth:css({
    maxWidth: "-webkit-fill-available"
  }),
  obsoleteDropdown: css({
    maxWidth: 260,
    minWidth: 250,
    marginRight:"8px",
    "& .HvBaseDropdown-selection": {
      display: "block"
    },
    "& .HvBaseDropdown-rootDisabled": {
      marginBottom: 5
    },
    "& .HvBaseDropdown-header": {
      border: `1px solid ${theme.colors.negative}`
    }
  }),
  obsoleteIcon: css({
    float: 'right',
    marginRight: '-6px',
    position: 'relative',
    top: '7px',
    left: '8px'
  }),
  obsoleteVersionText: css({
    color: theme.colors.negative
  }),
  loaderDisplay: css({
    padding: "0 2px 0 2px"
  }),
  filterDropDown: css({
    width: "auto",
    borderRadius: "2px",
    height: '32px',
    Padding: '0px 0px 0px 8px',
    "& .HvBaseDropdown-header": {
      border: "none"
    },
    "& .HvBaseDropdown-header:hover": {
      border: "none",
      background: "rgba(65, 65, 65, 0.2)",
    },
    "& .HvDropdown-placeholder": {
      fontFamily: "Open Sans",
      fontSize: "20px",
      fontWeight: "400",
      lineHeight: "30px",
      letterSpacing: "0.36px",
      textAlign: "left"
    }
  }),
  banner:css({
    minWidth: "100%",
    "& .HvBannerActionContainer-closeAction": {
      display: "none",
    },
    "& .HvBannerActionContainer-actionsInnerContainer":  {
      marginTop: "0px"
    },
  }),
  bannerTop:css({
    position:'relative',
    zIndex: 0
  }),
  homeButton:css({
    padding:"0px",
    minWidth:"0px",
    "& .HvButton-startIcon":{
      marginLeft: "0px"
    } 
  }),
  divider:css({
    "& li:nth-child(3)": {
      borderBottom: `1px solid ${theme.colors.atmo3}`,
      paddingBottom: "2px"
    },
  }),
  autoSavedText: css({
    fontSize: "10px",
    color: theme.colors.secondary_60,
    display: "flex",
    alignItems: "center",
    marginRight: "5px",
    lineHeight: "14px",
    letterSpacing: "0.36px",
  }),
  lastSavedText: css({
    marginRight: "4px"
  }),
  splitter: css({
    borderLeft: `2px solid ${theme.colors.atmo3}`,
    margin: "0 10px",
    padding: 0,
    minWidth: 2,
  }),
  formatTimeSentenceCase:css({
    textTransform: "lowercase"
  })
};

const WorkspaceHeaderView = (props) => {
  const classes = styles;
  const {
    handleStudyTabsChange,
    selectedStudyData,
    studyShortName,
    handleVersionChange,
    onCanvasMenuOptionClick,
    openSaveTemplatePopup,
    onNewTemplatePopupClose,
    openExportCanvasPopup,
    closeExporCanvasWindow,
    showTemplatePopup,
    workSpaceNodes, 
    openPublishDialog,
    handlePublishDialog,
    loader,
    setLoader,
    navigateToLandingPage,
    isCanvasLocked,
    isContextOutdated,
    isEyeCanvasPublished,
    isProjectArchived,
    isWorkspaceOutdated,
    isViewerRole,
    currWorkspaceIsEyeCanvas,
    allVersions,
    majorVersion,
    showVersionPopup,
    autoUpdateTime,
    invalidTaskDuplicateNodes,
    isWorkSpaceInitialized,
    isNodeUpgradeAvailable,
    setOpenTaskUpgradeDialog,
    openTaskUpgradeDialog
  } = useWorkspaceHeader(props);
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const isWorkSpaceContainsTaskOnly = workSpaceNodes?.filter(
    (item) =>
      item?.type === NODE_TASK
  ).length;
  const isWorkSpaceContainsAggIntOnly = workSpaceNodes?.filter(
    (item) =>
      item?.type === AGGREGATOR[0]
  ).length;
  const projectRole = useSelector((store) => store.permissionsStore?.projectRole);
  const { getControlPermission, getControlPermissionWithoutContextOutdated, userRolePermissions }=useControlPermissionService();
  const hasAccessPermission = getControlPermissionWithoutContextOutdated(AccessData.canvasAccess.accessId);
  const { isAdministrator, isSuperAdmin, isStandard } = userRolePermissions;
  const projectName = useSelector(
    (state) => state?.workspaceStore?.selectedProject?.projectName
  );

  const showTemplatePopupStyle = () => {
    return showTemplatePopup ? classes.disableVersion : classes.versionDropDownLabel
  }
  const versionApprovedOutdatedStyle = (Status, ContextOutdated) => {
    const isCurrent = statusCheck(Status, CURRENT);
    const isOutdated = statusCheck(Status, OUTDATED);
    if (isCurrent && !ContextOutdated) {
      return classes.versionApproved
    } else if (isOutdated) {
      return classes.versionOutdated
    } else if (isCurrent && ContextOutdated) {
      return classes.obsoleteVersionText
    } else {
      return "";
    }
  }

  const statusCheck = (Status, ActualStatus) => {
    return Status === ActualStatus
  }

  const publishedOrPreview = (Status) => {
    if (statusCheck(Status, CURRENT)) {
      return ICONS.PUBLISHED
    } else if (statusCheck(Status, OUTDATED)) {
      return ICONS.PREVIEW
    } else {
      return "";
    }
  }

  const VersionControlIcon = ({ Status, Label, OutputStatus, ContextOutdated }) => {
    return (
      <div className={classes.versionDropDownRoot}>
        <HvTypography
          className={`${showTemplatePopupStyle()} ${versionApprovedOutdatedStyle(Status, ContextOutdated)}`}
        >
          {Label}
        </HvTypography>
        <HvTypography
          variant="label"
          className={`${showTemplatePopupStyle()} ${versionApprovedOutdatedStyle(Status, ContextOutdated)}`}
        >
          {OutputStatus.toString().toUpperCase()}
        </HvTypography>
        {
          ContextOutdated && statusCheck(Status, CURRENT) ?
            <img alt="" src={ICONS.OBSOLETEROCKET} className={classes.obsoleteIcon} />
            :
            <img alt="" src={publishedOrPreview(Status)} className={classes.versionIcons} />
        }
      </div>
    );
  };
  const isOwnerOrEditor = [OWNER, EDITOR]
  const isPublished = useSelector((store) => store.workspaceStore.isPublished);
  const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const canDeleteVersion = getControlPermissionWithoutContextOutdated(AccessData.deleteVersionLabel.accessId);
  const newVersionAccess = getControlPermissionWithoutContextOutdated(AccessData.newVersionBtn.accessId);
  const canSaveTemplate =
    isSuperAdmin ||
    (isOwnerOrEditor.includes(projectRole) &&
      ((isAdministrator || isStandard) &&
      isProjectArchived)) ||
    getControlPermissionWithoutContextOutdated(
      AccessData.saveTemplateLabel.accessId
    );

  const hideNodeUpgrade = (isPublished || isContextOutdated || isProjectArchived ||
    isWorkspaceOutdated || isEyeCanvasPublished || isCanvasLocked || outdatedPopup);

  const disableExportCanvas =
    (workSpaceNodes?.length === 0 ||
      (isWorkSpaceContainsAggIntOnly === 0 &&
        isWorkSpaceContainsTaskOnly === 0) ||
      (!isSuperAdmin &&
        !getControlPermissionWithoutContextOutdated(
          AccessData.exportCanvas.accessId
        ))) &&
      !(isOwnerOrEditor.includes(projectRole) &&
      ((isAdministrator || isStandard) &&
      isProjectArchived))

  const dropdownList = [
    ...newVersionAccess ? [{
      label: <HvTypography id="new-version-btn" >{t("newVersion")}</HvTypography>,
      id: "new-version-btn",
      icon: <Add />,
      name: NEW_VERSION
    }]:[],
    {
      label: <HvTypography id="version-history-label" >{t("VersionHistoryLabel") }</HvTypography>,
      id: "version-history-label",
      icon: (
        <img alt="" src={ICONS.HISTORY}></img>
      ),
      name: VERSION_HISTORY,
    },
    ...canDeleteVersion ? [{
      label: (
        <HvTypography
        variant="selectedNavText"
        className={classes.deleteVersionTextStyle}
        >
          {t("DeleteVersion")}
        </HvTypography>
      ),
      id: "delete-version-label",
      icon: <Delete color="negative" />,
      disabled: allVersions?.length === 1 || isPublished || isWorkspaceOutdated || isEyeCanvasPublished,
      name: DELETE_VERSIONS,
    }]:[],
    ...canSaveTemplate ? [{
      label: (
        <HvTypography
        
        className={classes.saveTemplateStyle}
        >
          {t("SaveTemplate")}
        </HvTypography>
      ),
      id: "save-template-label",
      icon: (
        <img
        alt=""
        src={isContextOutdated ? ICONS.SAVETEMPLATEDISABLE : ICONS.SAVETEMPLATE}
        style={{ width: 32, height: 32 }}
        ></img>
      ),
      disabled: isWorkspaceOutdated,
      name: SAVE_TEMPLATE,
    }]: [],
    ...!disableExportCanvas ? [{
      label:<HvTypography > {t("ExportCanvas")}</HvTypography>,
      id: "export-canvas",
      icon: <DocExcel color="secondary" />,
      name: EXPORT_CANVAS
    }] : [],
    ...isNodeUpgradeAvailable && !hideNodeUpgrade ? [{
      label: <HvTypography id="node-upgrade-label" className={classes.saveTemplateStyle}>{t("NodeUpgradeLabel")}
        <img alt="" src={ICONS.DOT} className={classes.dotIcon}/>
      </HvTypography>,
      icon: (
        <img alt="" src={ICONS.UPGRADE}/>
      ),
      name: NODE_UPGRADE
    }] : [],
  ];

  const getPrivilegesData = useSelector((appSlice) => appSlice.appPrivileges);
  const isEditWorkSpacePriv = checkPrivileges(getPrivilegesData, ROLE_PRIVILEGES.EDIT_WORKSPACE, props?.selectedStudies?.project[0]?.project_id !== undefined ? props?.selectedStudies?.project[0]?.project_id : 0);

  const dropdownListForViewerRole = [
    {
      label: <HvTypography>{t("VersionHistoryLabel")}</HvTypography>,
      id: "version-history-label",
      icon: (
        <img alt="" src={ICONS.HISTORY}></img>
      ),
      name: VERSION_HISTORY,
    }
  ];

  const getVersionDropdownStyle = () => {
    let style;
    if (isPublished && isWorkspaceOutdated && !currWorkspaceIsEyeCanvas) {
      style = `${classes.obsoleteDropdown}`
    } else if (props.isProjectArchived && !outdatedPopup) {
      style = `${classes.workspaceSave} ${classes.versionDropRootList}`
    } else {
      style = `${classes.versionDropRootList}`
    }
    return style;
  }
  const getLabel = (item) => {
    if(item.short_name.length !== item.name.length) return item.short_name + " " + `(${item.name})`
    return item.name
  }

  return (
    <>
      <HvContainer className={classes.appBorder} disableGutters={true}>
        <HvGrid container>
          <HvGrid item xs={12} md={5} lg={4} zeroMinWidth>
            <div className={classes.workspaceDetailsLeft}>
              <Breadcrumbs separator={<Forwards />} aria-label="breadcrumb" className={classes.breadcrumbs} >
                <HvButton className={classes.homeButton} onClick={() => props?.onHomeClick()} variant="secondaryGhost" startIcon={<Home />} id="home-icon"/>
                <HvButton className={classes.titleMaxWidth} onClick={() => navigateToLandingPage()} variant="secondaryGhost" id="projectCanvas-name" >
                  <HvOverflowTooltip variant='sTitle' className={classes.buttonStyle} data = {projectName} placement= "top" id="projectCanvas-name"></HvOverflowTooltip>
                </HvButton>
                <HvDropdown
                id="study-dropdown"
                  className={classes.filterDropDown}
                  hasTooltips={true}
                  variableWidth
                  labels={{select:studyShortName}}
                  values={selectedStudyData.map((item, index) =>
                  ({
                    ...item,
                    key: index,
                    id: index + 1,
                    label:getLabel(item),
                    value: item.short_name,
                    selected: studyShortName.toUpperCase() === item.short_name.toUpperCase()
                  })
                  )}
                  onChange={handleStudyTabsChange}
                  singleSelectionToggle={false}
                />
              </Breadcrumbs>
            </div>
          </HvGrid>
          <HvGrid item xs={12} md={7} lg={8}>
            <div className={classes.workspaceDetailsRight}>
              {!props.isProjectArchived && !outdatedPopup && !isPublished && isEditWorkSpacePriv && !isCanvasLocked ? (
                <>
                 {autoUpdateTime &&
                 <HvTypographyWrapper {...AccessData.lastSavedInfo} className={classes.autoSavedText} id= "last-saved-info">
                    <span className={classes.lastSavedText}>{`${t("LastSaved")}`}</span>
                    <span className={classes.formatTimeSentenceCase}>
                      <HvTimeAgo
                        justText={true}
                        locale="en"
                        timestamp={new Date(autoUpdateTime)?.getTime() ?? null}
                      />
                      </span>
                 </HvTypographyWrapper> }
                </>
              ) 
               :
                (
                  ""
                )
              }
              <HvDropdown
                id="version-dropdown"
                disabled={showTemplatePopup || (!isWorkSpaceInitialized && isProjectArchived)}
                className={getVersionDropdownStyle()}
                classes={{
                  rootList: classes.dropdownListContainer,
                }}
                singleSelectionToggle={false}
                onChange={handleVersionChange}
                values={allVersions?.map((data) => {
                  return {
                    label: (
                      <VersionControlIcon
                        Status={data?.current_status}
                        Label={`Version ${data?.version_num}`}
                        OutputStatus={`${data?.display_name}`}
                        ContextOutdated={data?.workspace?.is_context_outdated}
                      />
                    ),
                    version: data.version_num,
                    selected: majorVersion === data.version_num,
                  };
                })}
                hasTooltips={true}
              ></HvDropdown>
              <HvDropDownMenu
                disabled={ !isProjectArchived && showTemplatePopup || !isWorkSpaceInitialized }
                dataList={isViewerRole ? dropdownListForViewerRole : dropdownList}
                id={"app-bar-drop-down-menu"}
                classes={{
                  root:classes.divider,
                  menuList: classes.deleteIcon,
                  container: classes.dropDownMenu,
                }}
                onClick={(e, item) => onCanvasMenuOptionClick(item)}
                onToggle={() => props.setDropDownOpen(!props.dropDownOpen)}
                disablePortal={true}
                keepOpened={false}
                onContainerCreation={() => { }}
              />
              {isNodeUpgradeAvailable && !hideNodeUpgrade && <HvBadge id="badge1" label={1} className={classes.notificationIcon}/>}

              {(!isProjectArchived) || (!props.isProjectArchived && isEditWorkSpacePriv && !outdatedPopup) ? (
                <>
                   <div {...AccessData.publishStudyBtn}
                    className={classes.splitter}
                  />
                  {!isPublished || isEyeCanvasPublished === true ? (
                    <HvButtonWrapper {...AccessData.publishStudyBtn} 
                      andAccess={showTemplatePopup || isCanvasLocked}
                      startIcon={<Deploy color="atmo1" />}
                      id={"publish-study-btn"}
                      className={classes.publishButton}
                      variant="positive"
                      aria-label="Play"
                      onClick={handlePublishDialog}
                    >
                      {t("Publish")}
                    </HvButtonWrapper>
                  ) : (
                    <HvButton
                      startIcon={<img src={ICONS.PUBLISHED} />}
                      id={"publish-study-btn"}
                      variant="positiveGhost"
                      aria-label="Published"
                      onClick={handlePublishDialog}
                    >
                      {t("Published")}
                    </HvButton>
                  )}
                </>
              ) : ''}
            </div>
          </HvGrid>
        </HvGrid>
      </HvContainer>
      {(!isContextOutdated && (workspaceOutdated === ARCHIVED || outdatedPopup)) && (
        <HvBanner
          open
          classes={{
            root: classes.banner,
            anchorOriginTopCenter: classes.bannerTop
          }}
          offset={0}
          variant={"error"}
          showIcon
          customIcon={<Fail color={["brand", "secondary"]} size="s" id="Fail-Icon-Obsolete" aria-label="Error" />}
          label={t("Outdated_Canvas")}
          actions={[{ id: "Update", label: "Update" }]}
          actionsPosition="bottom-right"
          onAction={() => {
            dispatch(setOutdatePopup(true));
            dispatch(setOutdatedPopupStatus(true));
          }}
        />
      )}
      {(isContextOutdated && (workspaceOutdated === ARCHIVED || !outdatedPopup)) && (
        <HvBanner
          open
          classes={{
            root: classes.banner,
            anchorOriginTopCenter: classes.bannerTop
          }}
          id="workspace-banner"
          offset={0}
          variant={isEyeCanvasPublished === true ? "default" : "error"}
          showIcon
          customIcon={isEyeCanvasPublished !== true ? <Fail id="fail" color={["brand", "secondary"]} size="s" aria-label="Error" /> : <Info size="s" aria-label="Info" />}
          label={CANVAS_OBSOLETE_WARNING}
          actions={[{ id: "Update", label: isEyeCanvasPublished === true ? "Info" : "Update" }]}
          actionsPosition="bottom-right"
          onAction={() => {
            dispatch(setOpenOutdatedContextPopup(true));
          }}
        />
      )}
      {invalidTaskDuplicateNodes?.length > 0 &&
        <HvBannerContent
          classes={{
            root: classes.banner,
            anchorOriginTopCenter: classes.bannerTop
          }}
          customIcon={<Fail color={["brand", "secondary"]} size="s" aria-label="Error" />}
          showIcon
          content={t("NodeNameAlreadyExists")}
          variant={'error'}
        />
      }
      { showVersionPopup &&
        <NewVersionPopup
          closAggregatorPanel={props.closAggregatorPanel}
          isAggregatorPanelOpen={props.isAggregatorPanelOpen}
        />
      }    
      {openSaveTemplatePopup && (
        <SaveTemplatePopup
          open={openSaveTemplatePopup}
          onNewTemplatePopupClose={onNewTemplatePopupClose}
        />
      )}
      {hasAccessPermission && isEditWorkSpacePriv && showTemplatePopup && <PredefinedTemplatesPopup/>}
      {openExportCanvasPopup && !disableExportCanvas && (
        <ExportCanvas
          openDialog={openExportCanvasPopup}
          closeDialog={closeExporCanvasWindow}
          studyID={props.studyId}
        />
      )}
      {openTaskUpgradeDialog && <TaskUpgrade open={openTaskUpgradeDialog} setOpenTaskUpgradeDialog={setOpenTaskUpgradeDialog}/>}
      {openPublishDialog && (
        <PublishDialogView
          openPublishDialog={openPublishDialog}
          closeDialog={handlePublishDialog}
          setLoader={setLoader}
        />
      )}
      <LoaderView loader={loader} />
    </>
  );
};
WorkspaceHeaderView.propTypes = {
  isProjectArchived: PropTypes.bool,
  dropDownOpen: PropTypes.bool,
  setDropDownOpen: PropTypes.func,
  onHomeClick:PropTypes.func
};
WorkspaceHeaderView.defaultProps = {
  isProjectArchived: false,
};

export default React.memo(WorkspaceHeaderView);
