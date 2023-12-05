import React from 'react';
import {
  HvButton,
  HvDropdown,
  HvMultiButton,
  HvContainer,
  HvTypography,
  HvDropDownMenu
} from "@hitachivantara/uikit-react-core";
import { CompletedStep, Add, Delete, Save, DocExcel } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";

import useWorkspaceHeader from "./useWorkspaceHeader";
import NewVersionPopup from "../newVersionPopup/NewVersionPopup";
import { ICONS } from "@assets/icons/icons.js";
import { CURRENT, OUTDATED, SAVE_TEMPLATE, EXPORT_CANVAS, DELETE_VERSIONS, COMPUTING, ARCHIVED } from "@core/constants.js";
import PredefinedTemplatesPopup from "@components/predefinedTemplates/PredefinedTemplates";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import ExportCanvas from './dialog/ExportCanvas';
import SaveTemplatePopup from '@components/saveTemplates/SaveTemplatePopup';
import { useDispatch, useSelector } from 'react-redux';
import { setOutdatePopup, setOutdatedPopupStatus, setSavedWorkspace } from '@pages/workflowManagement/useWorkspaceManagementSlice';

const useStyles = makeStyles((theme) => ({
  appBorder: {
    borderTop: `2px solid ${theme.hv.palette.atmosphere.atmo2}`,
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
    height: 55,
    display: "flex",
    alignItems: "center",
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    maxWidth: "100%",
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
  },
  multiButtonRoot: {
    marginLeft: 15,
  },
  multiButtonClass: {
    padding: "0 15px !important",
  },
  workspaceSave: {
    marginLeft: "auto",
    marginRight: 5,
  },
  versionDropRootList: {
    maxWidth: 300,
    "& .HvDropdown-dropdown": {
      marginTop: 5
    },
    "& .HvBaseDropdown-selection": {
      "& .HvTypography-normalText": {
        fontWeight: "bold",
      },
    },
    "& .HvBaseDropdown-rootDisabled": {
      marginBottom: 5
    },
  },
  versionDropDownRoot: {
    height: "32px",
    width: 245
  },
  versionDropDownLabel: {
    float: "left",
    margin: "8px 5px 5px 0"
  },
  versionIcons: {
    float: "right",
    marginRight: 5
  },
  versionApproved: {
    color: theme.hv.palette.semantic.sema1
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
  disableVersion: {
    float: "left",
    margin: "8px 5px 5px 0",
    color: `${theme.hv.palette.atmosphere.atmo8}`
  },
  outdatedPopupIcon: {
    marginRight: 15,
    marginLeft:5
  },
  outdatedPopupButton: {
    minWidth: 152,
    background: `${theme.hv.palette.semantic.sema9}`,
    borderRadius:0,
    padding:"0px 8px 0px 0px",
    "&:hover":{
      background: `${theme.hv.palette.semantic.sema9}`
    }
  }
}));

const WorkspaceHeaderView = (props) => {
  const classes = useStyles();
  const {
    stages,
    handleStudyTabsChange,
    handleStageChange,
    selectedStudyData,
    studyShortName,
    handleVersionCreation,
    workSpaceSliceInfo,
    handleVersionChange,
    setOpenSaveTemplatePopup,
    openDeleteVersionConfirmationPopup,
    setOpenDeleteVersionConfirmationPopup,
    handleDeleteVersion,
    onCanvasMenuOptionClick,
    openSaveTemplatePopup,
    onNewTemplatePopupClose,
    openExportCanvasPopup,
    setOpenExportCanvasPopup,
    closeExporCanvasWindow,
    saveDraftAggregator,
    showTemplatePopup,
    workSpaceNodes
  } = useWorkspaceHeader(props);

  const { t } = useTranslation();
  const dispatch = useDispatch();
  const VersionControlIcon = ({ Status, Label }) => {
    return (<div className={classes.versionDropDownRoot}>
      <HvTypography variant="highlightText" className={`${showTemplatePopup ? classes.disableVersion : classes.versionDropDownLabel} ${Status === CURRENT ? classes.versionApproved : Status === OUTDATED ? classes.versionOutdated : ''}`}>{Label}</HvTypography>
      {Status === CURRENT ? <img alt='' src={ICONS.PUBLISHED} className={classes.versionIcons} /> : Status === OUTDATED ? <img alt='' src={ICONS.PREVIEW} className={classes.versionIcons} /> : ''}
    </div>
    )
  };
  const isWorkSpaceContainsAggIntOnly = workSpaceNodes?.some(
    (item) =>
      item?.data?.taskType === COMPUTING
  );
  const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const dropdownList = [
    {
      label: <HvTypography>{t("SaveTemplate")}</HvTypography>,
      id: "save-template-label",
      icon: (
        <img
          alt=""
          src={ICONS.SAVETEMPLATE}
          style={{ width: 32, height: 32 }}
        ></img>
      ),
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
        workSpaceSliceInfo?.isCurrentVersionPublished,
      name: DELETE_VERSIONS,
    },
    {
      label: t("ExportCanvas"),
      id: "export-canvas",
      icon: <DocExcel semantic="acce1" />,
      name: EXPORT_CANVAS,
      disabled:
        workSpaceNodes?.length === 0 ||
          (workSpaceNodes?.length > 0 && !isWorkSpaceContainsAggIntOnly),
    },
  ];

  const roleData = sessionStorage.getItem(t("Role"))?.split(",");
  const isViewerRole =  !roleData?.some(element=> element?.toLowerCase() === t("ProjectAdministrator").toLowerCase() || element?.toLowerCase() === t("Engineer").toLowerCase());

  return (
    <>
      <HvContainer className={classes.appBorder}>
        <div className={classes.workspaceDetailsLeft}>
          <HvDropdown
            singleSelectionToggle={false}
            id="stagesId"
            values={stages}
            classes={{
              dropdownHeader: classes.dropHeader,
              rootList: classes.dropRootList,
              label: classes.labelSelected,
            }}
            onChange={handleStageChange}
          />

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
                selected={studyShortName.toUpperCase() === data.short_name.toUpperCase()}
                onClick={(e) => handleStudyTabsChange(e, data, index)}
              >
                {data?.short_name}
              </HvButton>
            ))}
          </HvMultiButton>
        </div>
        {!props.isProjectArchived && !outdatedPopup ? (

          <div className={classes.workspaceSave}>
            <HvButton
              id={"save-Button"}
              startIcon={<CompletedStep color={"atmo1"} />}
              disabled={
                (props.saveButton && !saveDraftAggregator)
              }
              onClick={() => {
                dispatch(setSavedWorkspace(true));
                props.handleSaveClick();
              }}
            >
              {t("Save")}
            </HvButton>
          </div>
        ) : workspaceOutdated === ARCHIVED || outdatedPopup ?
          (<div className={classes.workspaceSave}>
            <HvButton
              id={"outdatedCanvas-Button"}
              classes={{ startIcon: classes.outdatedPopupIcon, root: classes.outdatedPopupButton }}
              startIcon={<img alt='info-icon' src={ICONS.INFORMATION} />}
              onClick={() => {
                dispatch(setOutdatePopup(true));
                dispatch(setOutdatedPopupStatus(true));
              }}
              variant='ghost'
            >
              {t("Outdated_Canvas")}
            </HvButton>
          </div>) : ""}
        <HvDropdown
          id="version"
          disabled={showTemplatePopup}
          className={
            props.isProjectArchived && !outdatedPopup
              ? `${classes.workspaceSave} ${classes.versionDropRootList}`
              : classes.versionDropRootList
          }
          classes={{
            dropdownListContainer: classes.dropdownListContainer,
          }}
          singleSelectionToggle={false}
          onChange={handleVersionChange}
          values={workSpaceSliceInfo?.allVersions?.map((data) => {
            return {
              label: (
                <VersionControlIcon
                  Status={data?.current_status}
                  Label={`Version ${data.display_name}`}
                />
              ),
              version: data.version_num,
              selected: workSpaceSliceInfo?.majorVersion === data.version_num,
            };
          })}
          hasTooltips={true}
        ></HvDropdown>
        {!props.isProjectArchived && (
          <>
            <HvButton
              id="new-version-btn"
              startIcon={<Add />}
              disabled={showTemplatePopup}
              variant="secondaryGhost"
              onClick={handleVersionCreation}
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
              disablePortal={true}
              keepOpened={false}
              onContainerCreation={() => { }}
            ></HvDropDownMenu>
          </>
        )}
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
          defaultButton={true}
          onConfirmation={handleDeleteVersion}
          confirmationMsg={openDeleteVersionConfirmationPopup}
          setConfirmationMsg={setOpenDeleteVersionConfirmationPopup}
          messageId={t("DeleteVersionConfirmationMessage")}
        />
      )}
      {openSaveTemplatePopup && (
        <SaveTemplatePopup
          open={openSaveTemplatePopup}
          onNewTemplatePopupClose={onNewTemplatePopupClose}
        />
      )}

      {!isViewerRole && <PredefinedTemplatesPopup></PredefinedTemplatesPopup>}
      {openExportCanvasPopup && props.saveButton && (
        <ExportCanvas
          openDialog={openExportCanvasPopup}
          closeDialog={closeExporCanvasWindow}
          studyID={props.studyId}
          stages={props.stage}
        />
      )}
    </>
  );
};
export default React.memo(WorkspaceHeaderView);
