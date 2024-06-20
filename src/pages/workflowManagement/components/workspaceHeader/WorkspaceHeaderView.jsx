import React from 'react';
import PropTypes from "prop-types";
import {
  HvButton,
  HvDropdown,
  HvMultiButton,
  HvContainer,
  HvTypography,
  HvDropDownMenu,
  HvTooltip,
  HvLoading
} from "@hitachivantara/uikit-react-core";
import { CompletedStep, Add, Delete, DocExcel, Deploy, Backwards } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";

import useWorkspaceHeader from "./useWorkspaceHeader";
import NewVersionPopup from "../newVersionPopup/NewVersionPopup";
import { ICONS } from "@assets/icons/icons.js";
import { CURRENT, OUTDATED, SAVE_TEMPLATE, EXPORT_CANVAS, DELETE_VERSIONS, ARCHIVED, AGGREGATOR, ROLE_PRIVILEGES, NODE_TASK, VERSION_HISTORY, CANVAS_OBSOLETE_WARNING } from "@core/constants.js";
import PredefinedTemplatesPopup from "@components/predefinedTemplates/PredefinedTemplates";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import ExportCanvas from './dialog/ExportCanvas';
import SaveTemplatePopup from '@components/saveTemplates/SaveTemplatePopup';
import { useDispatch, useSelector } from 'react-redux';
import { setOutdatePopup, setOutdatedPopupStatus, setSavedWorkspace } from '@pages/workflowManagement/workspaceManagementSlice';
import PublishDialogView from '../gatorTaskControlPanel/dialog/PublishModel/PublishDialogView';
import { LoaderView } from '@components';
import { checkPrivileges } from '@core/utilities/privileges';
import HistoryDialogView from '@components/HistoryDialog/HistoryDialogView';
import { setOpenOutdatedContextPopup } from '../store/workspaceSlice';

const useStyles = makeStyles((theme) => ({
  appBorder: {
    borderTop: `2px solid ${theme.hv.palette.atmosphere.atmo2}`,
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
    height: 55,
    display: "flex",
    alignItems: "center",
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    maxWidth: "100%",
    position: "relative",
    padding: 0
  },
  noBoxShadow: {
    boxShadow: "none",
  },
  studyTabStyle: {
    "& button.HvMultiButton-button": {
      minWidth: "auto",
    },
    "& button.HvMultiButton-button.HvMultiButton-selected": {
      border: `1px solid ${theme.hv.palette.accent.acce1}`,
    },
  },
  loaderContainer: {
    display: "flex",
    justifyContent: "center",
    left: "50%",
    textAlign: "center",
    position: "absolute",
  },
  dropHeader: {
    border: "0 !important",
    minWidth: 160,
    "& :hover": {
      border: 0,
    },
    "& .HvBaseDropdown-selection": {
      "& .HvTypography-normalText": {
        fontSize: 18,
        lineHeight: 2,
      },
    },
  },
  dropdownListContainer: {
    "& .HvDropdownList-listContainer":{
      padding:11
    },
    maxHeight: 300,
    overflow: "auto",
  },
  dropRootList: {
    minWidth: 140,
  },
  labelSelected: {
    fontSize: 18,
  },
  workspaceDetailsLeft: {
    display: "flex",
    alignItems: "center",
    position: "absolute"
  },
  workspaceDetailsRight:{
    display:"flex",
    alignItems:"center",
    right: 30,
    position: "absolute"
  },
  multiButtonRoot: {
    marginLeft: 15,
  },
  multiButtonClass: {
    padding: "0 15px !important",
  },
  workspaceSave: {
    marginRight: 5
  },
  versionDropRootList: {
    maxWidth: 260,
    minWidth:250,
    "& .HvDropdown-dropdown": {
      marginTop: 5
    },
    "& .HvBaseDropdown-selection": {
      display:"block"
    },
    "& .HvBaseDropdown-rootDisabled": {
      marginBottom: 5
    },
  },
  versionDropDownRoot: {
    height: "32px",
    maxWidth: 245
  },
  versionDropDownLabel: {
    float: "left",
    margin: "8px 5px 5px 0"
  },
  versionIcons: {
    float: "right",
    marginRight:1,
  },
  versionApproved: {
    color: theme.hv.palette.semantic.sema1
  },
  versionOutdated:{
    color: theme.hv.palette.atmosphere.atmo5
  },
  deleteIcon: {
    width: "11rem",
    "& .HvListItem-disabled": {
      color: theme.hv.palette.atmosphere.atmo5,
      "& .HvTypography-selectedNavText ": {
        color: theme.hv.palette.atmosphere.atmo5
      },
    },
    "& .HvListItem-gutters": {
      display: "flex",
      alignItems: "center"
    },
    "& .HvListItem-startAdornment": {
      padding: "0px"
    }
  },
  deleteVersionTextStyle: {
    "& .HvFocus-focusDisabled": {
      color: theme.hv.palette.atmosphere.atmo5
    },
  },
  saveTemplateStyle: {
    "& .HvFocus-focusDisabled": {
      color: theme.hv.palette.atmosphere.atmo5
    },
  },
  disableVersion: {
    float: "left",
    margin: "8px 5px 5px 0",
    color: `${theme.hv.palette.atmosphere.atmo8}`
  },
  outdatedPopupIcon: {
    marginRight: 15,
    marginLeft:5,
    position: 'relative',
    top: '3px'
  },
  outdatedPopupButton: {
    minWidth: 152,
    background: `${theme.hv.palette.semantic.sema9}`,
    borderRadius:0,
    padding:"0px 8px 0px 0px",
    "&:hover":{
      background: `${theme.hv.palette.semantic.sema9}`
    }
  },
  publishButton: {
    width:100,
    backgroundColor: theme.hv.palette.semantic.sema1,
    "&:hover": {
      backgroundColor: theme.hv.palette.semantic.sema1,
    },
    "&:active": {
      backgroundColor: theme.hv.palette.semantic.sema1,
    },
    "&:focus": {
      backgroundColor: theme.hv.palette.semantic.sema1,
    },
  },
  publishedButton: {
    width:100,
    color: theme.hv.palette.semantic.sema1
  },
  dividerStyling: {
    height: 32,
    width: 32,
    margin: "0px 5px"
  },
  newVersionButton:{
    minWidth: 130
  },
  outdatedContextMsg: {
    textAlign: 'start',
    background: `${theme.hv.palette.semantic.sema9}`,
    borderRadius:0,
    padding:"0px 8px 0px 0px",
    "&:hover":{
      background: `${theme.hv.palette.semantic.sema9}`
    }
  },
  tooltipStyle: {
    maxHeight: 220,
    overflow: "auto !important",
    maxWidth: 450,
    color: theme.hv.palette.accent.acce1,
  },
  outdatedButtonIcon: {
    marginRight: 15,
    marginLeft:5
  },
  outdatedButton: {
    whiteSpace: 'nowrap', 
    textOverflow: 'ellipsis', 
    overflow: 'hidden', 
    display: 'inline'
  },
  buttonStyle:{
    whiteSpace:'nowrap',
    textOverflow:'ellipsis',
    overflow:'hidden',
    width:'150px'
  },
  eyeCanvasOutdated: {
    textAlign: 'start',
    background: `${theme.hv.palette.semantic.sema7}`,
    borderRadius:0,
    padding:"0px 8px 0px 0px",
    "&:hover":{
      background: `${theme.hv.palette.semantic.sema7}`
    }
  },
  obsoleteDropdown: {
    maxWidth: 260,
    minWidth:250,
    "& .HvDropdown-dropdown": {
      marginTop: 5
    },
    "& .HvBaseDropdown-selection": {
      display:"block"
    },
    "& .HvBaseDropdown-rootDisabled": {
      marginBottom: 5
    },
    "& .HvBaseDropdown-header": {
      border: `1px solid ${theme.hv.palette.semantic.sema4}`
    }
  },
  obsoleteIcon: {
    float:'right',
    marginRight:'-6px',
    position:'relative',
    top:'7px',
    left: '8px'
  },
  obsoleteVersionText: {
    color: theme.hv.palette.semantic.sema4
  },
  hidePublishBtn: {
    display:'none'
  },
  hideVersionBtn: {
    display: 'none'
  },
  loaderDisplay: {
    padding: "0 2px 0 2px"
  }
}));

const WorkspaceHeaderView = (props) => {
  const classes = useStyles();
  const {
    handleStudyTabsChange,
    selectedStudyData,
    studyShortName,
    handleVersionCreation,
    workSpaceSliceInfo,
    handleVersionChange,
    openDeleteVersionConfirmationPopup,
    setOpenDeleteVersionConfirmationPopup,
    handleDeleteVersion,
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
    openHistoryDialog,
    closeHistoryDialog,
    isCanvasLocked,
    isContextOutdated,
    isEyeCanvasPublished,
    isProjectArchived,
    isWorkspaceOutdated,
    canvasData,
    canvasInitialData,
    canvasLastSeen,
    canvasResponse,
    openCanvasHistoryView,
    saveDraftAggregator,
    isViewerRole,
    currWorkspaceIsEyeCanvas
  } = useWorkspaceHeader(props);

  const { buttonLoader } = props;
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
  const projectName = useSelector(
    (state) => state?.workspaceStore?.selectedProject?.projectName
  );

  const showTemplatePopupStyle = () => {
    return showTemplatePopup ? classes.disableVersion : classes.versionDropDownLabel
  }

  const versionApprovedOutdatedStyle = (Status, ContextOutdated) => {
    const isCurrent = statusCheck(Status, CURRENT);
    const isOutdated = statusCheck(Status, OUTDATED);
    if(isCurrent && !ContextOutdated){
      return classes.versionApproved
    }else if(isOutdated){
      return classes.versionOutdated
    }else if(isCurrent && ContextOutdated){
      return classes.obsoleteVersionText
    }else{
      return "";
    }
  }

  const statusCheck = (Status, ActualStatus) => {
     return Status === ActualStatus
  }

  const publishedOrPreview = (Status) => {
    if(statusCheck(Status, CURRENT)){
       return ICONS.PUBLISHED
    }else if(statusCheck(Status, OUTDATED)){
      return ICONS.PREVIEW
    }else{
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
          variant="highlightText"
          className={`${showTemplatePopupStyle()} ${versionApprovedOutdatedStyle(Status, ContextOutdated)}`}
        >
          {OutputStatus.toString().toUpperCase()}
        </HvTypography>
        {
          ContextOutdated && statusCheck(Status, CURRENT) ? 
        <img alt="" src={ ICONS.OBSOLETEROCKET} className={classes.obsoleteIcon} />
        :
        <img alt="" src={publishedOrPreview(Status)} className={classes.versionIcons} />
        }
      </div>
    );
  };

  const isPublished = useSelector((store) => store.workspaceStore.isPublished);
  const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const dropdownList = [
    {
      label: <HvTypography>{t("VersionHistoryLabel")}</HvTypography>,
      id: "version-history-label",
      icon: (
        <img alt="" src={ICONS.HISTORY}></img>
      ),
      name: VERSION_HISTORY,
    },
    {
      label: (
        <HvTypography
          variant= "xxxsTitle"
          className={classes.saveTemplateStyle}
        >
          {t("SaveTemplate")}
        </HvTypography>
      ),
      id: "save-template-label",
      icon: (
        <img
          alt=""
          src={ isContextOutdated ? ICONS.SAVETEMPLATEDISABLE :ICONS.SAVETEMPLATE}
          style={{ width: 32, height: 32 }}         
        ></img>
      ),
      disabled: isContextOutdated,
      name: SAVE_TEMPLATE,
    },
    {
      label: (
        <HvTypography
          variant="selectedNavText"
          className={classes.deleteVersionTextStyle}
        >
          {t("DeleteVersion")}
        </HvTypography>
      ),
      id: "delete-version-label",
      icon: <Delete semantic="sema4" />,
      disabled:
        workSpaceSliceInfo?.allVersions.length === 1 ||
        workSpaceSliceInfo?.isCurrentVersionPublished || isContextOutdated,
      name: DELETE_VERSIONS,
    },
    {
      label: t("ExportCanvas"),
      id: "export-canvas",
      icon: <DocExcel semantic="acce1" />,
      name: EXPORT_CANVAS,
      disabled: workSpaceNodes?.length === 0 || isWorkSpaceContainsAggIntOnly === 0 && isWorkSpaceContainsTaskOnly === 0
    },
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

  const renderDropDownForViewerRole = (props) => {
    return isViewerRole ? (
      <HvDropDownMenu
        disabled={showTemplatePopup}
        dataList={dropdownListForViewerRole}
        id={"app-bar-drop-down-menu"}
        classes={{
          menuList: classes.deleteIcon,
          container: classes.dropDownMenu,
        }}
        onClick={(e, item) => onCanvasMenuOptionClick(item)}
        onToggle={()=>  props.setDropDownOpen(!props.dropDownOpen)}
        disablePortal={true}
        keepOpened={false}
        onContainerCreation={() => {}}
        className={''}
      />
    ) : <></>;
  };

  const getVersionDropdownStyle = () => {
    let style;
    if(isPublished && isWorkspaceOutdated && !currWorkspaceIsEyeCanvas) {
      style = `${classes.obsoleteDropdown}`
    } else if(props.isProjectArchived && !outdatedPopup) {
      style = `${classes.workspaceSave} ${classes.versionDropRootList}`
    } else {
      style = `${classes.versionDropRootList}`
    }
    return style;
  }
  return (
    <>
      <HvContainer className={classes.appBorder} disableGutters={true}>
        <div className={classes.workspaceDetailsLeft}>
        <HvButton onClick={() => navigateToLandingPage()} variant="ghost" startIcon={<Backwards />}>
            <HvTooltip title={projectName?.length > 30 ? <HvTypography>{projectName}</HvTypography>: ''}>
            <HvTypography variant='highlightText' className={classes.buttonStyle}>{projectName}</HvTypography>
            </HvTooltip>
            </HvButton>

          <HvMultiButton
            id="tabs-main"
            className={classes.studyTabStyle}
            classes={{
              button: classes.multiButtonClass,
              root: classes.multiButtonRoot,
            }}
          >
            {selectedStudyData?.map((data, index) => (
              <HvButton
                key={index}
                id={"tabs-main" + index}
                className={classes.studyTabStyle}
                selected={
                  studyShortName.toUpperCase() === data.short_name.toUpperCase()
                }
                onClick={(e) => handleStudyTabsChange(e, data, index)}
              >
                {data?.short_name}
              </HvButton>
            ))}
          </HvMultiButton>

        </div>
        <div className={classes.workspaceDetailsRight}>
          {!props.isProjectArchived && !outdatedPopup && !isPublished && isEditWorkSpacePriv && !isCanvasLocked ? (
            <div className={classes.workspaceSave}>
              <HvButton
                id={"save-Button"}
                startIcon={
                  buttonLoader ? (
                    <HvLoading
                      small
                      className={classes.loaderDisplay}
                    ></HvLoading>) :
                    <CompletedStep color={"atmo1"} />
                }
                disabled={props.saveButton && !saveDraftAggregator}
                onClick={() => {
                  dispatch(setSavedWorkspace(true));
                  props.handleSaveClick();
                }}
              >
                {!buttonLoader && t("Save")}
              </HvButton>
            </div>
          ) : !isContextOutdated && (workspaceOutdated === ARCHIVED || outdatedPopup) ? (
            <div className={classes.workspaceSave}>
              <HvButton
                id={"outdatedCanvas-Button"}
                classes={{
                  startIcon: classes.outdatedPopupIcon,
                  root: classes.outdatedPopupButton,
                }}
                startIcon={<img src={ICONS.INFORMATION} />}
                onClick={() => {
                  dispatch(setOutdatePopup(true));
                  dispatch(setOutdatedPopupStatus(true));
                }}
                variant="ghost"
              >
                {t("Outdated_Canvas")}
              </HvButton>
            </div>
          ) : isContextOutdated && (workspaceOutdated === ARCHIVED || !outdatedPopup) ? (
            <div  className={classes.workspaceSave}>
            <HvButton
              id={"outdated-context-Button"}
              style={{ }}
              classes={{
                startIcon: classes.outdatedButtonIcon,
                root: isEyeCanvasPublished === true ? classes.eyeCanvasOutdated: classes.outdatedContextMsg,
              }}
              startIcon={<img src={isEyeCanvasPublished !== true ? ICONS.INFORMATION : ICONS.WARNINGINFO} />}
              onClick={() => {
                dispatch(setOpenOutdatedContextPopup(true));
              }}
              variant="ghost"
            >
              <HvTooltip title={CANVAS_OBSOLETE_WARNING?.length > 10 ? <HvTypography>{CANVAS_OBSOLETE_WARNING}</HvTypography> : ''}>
              <HvTypography className={classes.outdatedButton} variant='highlightText'>{CANVAS_OBSOLETE_WARNING}</HvTypography>
              </HvTooltip>
            </HvButton>
           
          </div>
          ) :
          (
            ""
          )
          }
          <HvDropdown
            id="version"
            disabled={showTemplatePopup}
            className={getVersionDropdownStyle()}
            classes={{
              rootList: classes.dropdownListContainer,
            }}
            singleSelectionToggle={false}
            onChange={handleVersionChange}
            values={workSpaceSliceInfo?.allVersions?.map((data) => {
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
                selected: workSpaceSliceInfo?.majorVersion === data.version_num,
              };
            })}
            hasTooltips={true}
          ></HvDropdown>
          { (isCanvasLocked && !isProjectArchived) || (!props.isProjectArchived && isEditWorkSpacePriv) ? (
            <>
              <HvButton
                id="new-version-btn"
                startIcon={<Add />}
                disabled={showTemplatePopup}
                variant="secondaryGhost"
                onClick={handleVersionCreation}
                className={isViewerRole ? classes.hideVersionBtn : classes.newVersionButton}
                style={{ minWidth: 130 }}
              >
                {t("newVersion")}
              </HvButton>
              <HvDropDownMenu
                disabled={showTemplatePopup}
                dataList={dropdownList}
                id={"app-bar-drop-down-menu"}
                classes={{
                  menuList: classes.deleteIcon,
                  container: classes.dropDownMenu,
                }}
                onClick={(e, item) => onCanvasMenuOptionClick(item)}
                onToggle={()=>  props.setDropDownOpen(!props.dropDownOpen)}
                disablePortal={true}
                keepOpened={false}
                onContainerCreation={() => {}}
                className={isViewerRole ? classes.hideVersionBtn : ''}
              />
              <img src={ICONS.FRAME} className={classes.dividerStyling} />
              {!isPublished || isEyeCanvasPublished === true ? (
                <HvButton
                  startIcon={<Deploy color={"atmo1"} />}
                  id={"publish-study-btn"}
                  className={isViewerRole ? classes.hidePublishBtn : classes.publishButton}
                  disabled={showTemplatePopup || isCanvasLocked || isWorkspaceOutdated}
                  category="primary"
                  aria-label="Play"
                  onClick={handlePublishDialog}
                >
                  {t("Publish")}
                </HvButton>
              ) : (
                <HvButton
                  startIcon={<img src={ICONS.PUBLISHED}/>}
                  id={"publish-study-btn"}
                  className={classes.publishedButton}
                  disabled={showTemplatePopup}
                  category="ghost"
                  aria-label="Published"
                  onClick={handlePublishDialog}
                >
                  {t("Published")}
                </HvButton>
              )}
            </>
          ) : renderDropDownForViewerRole(props)}
        </div>
      </HvContainer>
      {
        <NewVersionPopup
          closAggregatorPanel={props.closAggregatorPanel}
          unSelectNode={props.unSelectNode}
          isAggregatorPanelOpen={props.isAggregatorPanelOpen}
          setPanel={props.setPanel}
        />
      }
      {openDeleteVersionConfirmationPopup && (
        <ConfirmationDialogView
          defaultButton={false}
          onConfirmation={handleDeleteVersion}
          confirmationMsg={openDeleteVersionConfirmationPopup}
          setConfirmationMsg={setOpenDeleteVersionConfirmationPopup}
          messageId={t("DeleteVersionConfirmationMessage")}
          reverseVarint={true}
        />
      )}
      {openSaveTemplatePopup && (
        <SaveTemplatePopup
          open={openSaveTemplatePopup}
          onNewTemplatePopupClose={onNewTemplatePopupClose}
        />
      )}

      {isEditWorkSpacePriv && <PredefinedTemplatesPopup></PredefinedTemplatesPopup>}
      {openExportCanvasPopup && props.saveButton && (
        <ExportCanvas
          openDialog={openExportCanvasPopup}
          closeDialog={closeExporCanvasWindow}
          studyID={props.studyId}
        />
      )}
      {openPublishDialog && (
        <PublishDialogView
          openPublishDialog={openPublishDialog}
          closeDialog={handlePublishDialog}
          setLoader={setLoader}
          handleSaveClick={props?.handleSaveClick}
        />
      )}
      <LoaderView loader={loader}/>
      {openHistoryDialog && (
        <HistoryDialogView
          openHistoryDialog={openHistoryDialog}
          closeHistoryDialog={closeHistoryDialog}
          title={t("VersionHistoryLabel")}
          canvasData={canvasData}
          canvasInitialData={canvasInitialData}
          canvasLastSeen={canvasLastSeen}
          canvasResponse={canvasResponse}
          openCanvasHistoryView={openCanvasHistoryView}
        />
      )}
    </>
  );
};
WorkspaceHeaderView.propTypes = {
  isProjectArchived: PropTypes.bool,
  dropDownOpen: PropTypes.bool,
  setDropDownOpen: PropTypes.bool
};
WorkspaceHeaderView.defaultProps = {
  isProjectArchived: false,
};
export default React.memo(WorkspaceHeaderView);
