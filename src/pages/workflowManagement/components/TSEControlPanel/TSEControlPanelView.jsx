import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import useTSEControlPanel from "./useTSEControlPanel";
import { ICONS } from "@assets/icons/icons";
import {
  HvInput,
  HvTypography,
  HvButton,
  HvContainer,
  HvPanel,
  HvTooltip,
  HvLoading,
  HvDropDownMenu,
} from "@hitachivantara/uikit-react-core";
import {
  Close,
  Info,
  Edit,
  DocExcel,
  Fail,
  Check,
} from "@hitachivantara/uikit-react-icons";
import Popper from "@mui/material/Popper";
import styles from "./styles";
import SaveDraftView from "../computingTaskControlPanel/ComputingTaskActionPanel/SaveDraft/SaveDraftView";

import { ID, EXPORT_TABLE_TO_EXCEL, TASK_HISTORY, CONTROL_PANEL_ID } from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import TSEDataModel from "./datamodel/TSEDataModel";
import ExportTseToExcel from "./dialog/ExportTseToExcel";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";

function TSETaskControlPanelView(props) {
  const {
    anchorEl,
    open,
    panelToggle,
    displayPanel,
    handlePanelClose,
    handleExpandPanel,
    handleClickInfoEnter,
    handleClickInfoLeave,
    loadingInOut,
    isLoading,
    handleApiResponse,
    nodeStatus,
    handleMarkAsCompleted,
    isEdit,
    handleEditClick,
    onDownloadClick,
    openTseExportDialog,
    closeTseExportDialog,
    isInputsHasAnyValidationErrors,
    versionNum,
    searchParams,
    isCanvasLocked,
    taskInstanceId,
    taskId,
    label,
    taskName,
    nodeDetails,
    checkIsValid,
    searchText,
    setSearchText,
    isCalculating,
    taskDescription
  } = useTSEControlPanel(props);
  const classes = styles;
  const appStyles = defaultAppStyles;
  const { t } = useTranslation();
  const dropDownMenus = (isEdit === true) ? 
  [
    {
      label: t("ControlPanel.TaskHistoryLabel"),
      id: "TaskHistoryLabelBtn",
      name: TASK_HISTORY,
      icon: (
        <div><img alt="" src={ICONS.HISTORY}></img></div>
      )
    },
    {
      label: t("ControlPanel.ExportExcel"),
      name: EXPORT_TABLE_TO_EXCEL,
      icon: <DocExcel />,
      id: "ExportExcelBtn"
    },
  ] : [
    {
      label: t("ControlPanel.TaskHistoryLabel"),
      id: "TaskHistoryLabelBtn",
      name: TASK_HISTORY,
      icon: (
        <div><img alt="" src={ICONS.HISTORY}></img></div>
      )
    }
  ]
  const bannerDisplayed = isCanvasLocked ? classes.expandedWithBanner : classes.expanded;
  return (
    <>
      {searchParams.get(ID) && displayPanel && (
        <HvPanel
          width="100%"
          classes={{
            root: classes.panelRoot,
          }}
          className={panelToggle ? bannerDisplayed : ""}
        >
          <div
            className={
              nodeStatus === taskExecutionStatus.Success && !loadingInOut
                ? classes.executionStatusBorder
                : ""
            }
          ></div>
          <HvContainer className={classes.panelHeader}>
            <div className={classes.title}>
              <img
                className={classes.nodeImage}
                src={ICONS.TSEICON}
                alt="tasknode"
              />
              <HvTypography
                variant="xxsTitle"
                component="p"
                classes={{
                  xxsTitle: classes.nodeTileStyle,
                }}
              >
                {label}
              </HvTypography>
              <HvButton
                variant="semantic"
                icon
                aria-label="Info"
                onMouseLeave={handleClickInfoLeave}
                onMouseOver={handleClickInfoEnter}
              >
                <Info />
              </HvButton>
              <Popper
                open={open}
                anchorEl={anchorEl}
                placement="bottom-start"
                className={classes.popperStyle}
                modifiers={[
                  {
                    name: "flip",
                    enabled: true,
                    options: {
                      altBoundary: false,
                      rootBoundary: "viewport",
                      padding: 8,
                    },
                  },
                ]}
              >
                <HvTypography
                  variant="label"
                  className={classes.taskGroupTitle}
                >
                  {t("ControlPanel.DerivedFrom")}: {taskName} {t("Global.v")}
                  {versionNum?.task?.ts_version}
                </HvTypography>
                <HvTypography variant="body">
                  {taskDescription}
                </HvTypography>
                <HvTypography
                  className={classes.versionGroup}
                  variant="body"
                >
                  {versionNum?.task?.gs_version != "1.0.0" ? (
                    <HvTypography variant="placeholderText">
                      {t("ControlPanel.GridStarRevision")} {versionNum?.task?.gs_version}
                    </HvTypography>
                  ) : (
                    ""
                  )}
                </HvTypography>
              </Popper>
            </div>
            <div className={classes.calculateAlign}>
              <div className={classes.leftPanelHeader} >  
              {isInputsHasAnyValidationErrors ? (
                <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility}
                  variant="semantic"
                  className={classes.validationErrorImg}
                >
                  <Fail />
                  <HvTypography>{t("ControlPanel.ValidationError")}</HvTypography>
                </HvButtonWrapper>
              ) : (
                ""
              )}
              </div>
              <div className={classes.leftPanelHeader} >
              { !isCanvasLocked &&
                !loadingInOut &&
                (isEdit !== true && nodeStatus !== taskExecutionStatus.Success) && (
                  <SaveDraftView
                    handleSaveDraftResponse={handleApiResponse}
                    setIsDiscard={() => {}}
                    checkIsValid={checkIsValid}
                  />
                )}
              {!loadingInOut && !isCanvasLocked && (
                <>
                  {(isEdit !== true && nodeStatus !== taskExecutionStatus.Success) ? (
                    <HvButtonWrapper {...AccessData.inputPanelAccess}
                      id={"Mark-Button"}
                      startIcon={<Check color={"atmo1"} />}
                      onClick={handleMarkAsCompleted}
                      disabled={isCalculating}
                    >
                      {t("Buttons.MarkAsCompleted")}
                    </HvButtonWrapper>
                  ) : (
                    <HvButtonWrapper {...AccessData.inputPanelAccess}
                      id={"Mark-Edit-Button"}
                      icon
                      variant="secondarySubtle"
                      startIcon={<Edit />}
                      onClick={handleEditClick}
                      className={classes.editBtnStyle}
                    >
                      {t("Buttons.Edit")}
                    </HvButtonWrapper>
                  )}
                </>
              )}
              </div>
              <div className={classes.leftPanelHeader}>
              {!loadingInOut && !isLoading && 
              <HvDropDownMenu
                id="download_dropdown"
                keepOpened={false}
                dataList={dropDownMenus}
                placement = "left"
                onContainerCreation={() => {}}
                onClick={(e, item) => {
                  onDownloadClick(item);
                }}
                
              />}
              <HvButton
                onClick={() => handleExpandPanel(!panelToggle)}
                id="toggle"
                icon
                aria-label="Expand/Collapse"
              >
                <img
                  src={panelToggle ? ICONS.COLLAPSE : ICONS.EXPAND}
                  alt="toggle"
                />
              </HvButton>
              
              <HvTooltip
                placement="bottom"
                title={
                  <HvTypography position="bottom">{t("Global.Close")}</HvTypography>
                }
              >
                <HvButton
                  id="close"
                  onClick={() => {
                    handlePanelClose();
                  }}
                  icon
                  aria-label="Actions"
                >
                  <Close />
                </HvButton>
              </HvTooltip>
              </div>
            </div>
          </HvContainer>
          <div id={CONTROL_PANEL_ID}className={classes.inputOutputContainer}>
            <div className={classes.inputOutputItem}>
              <div className={classes.inputOutputHeader}>
              <div className={classes.inputOutputText}>
                <img src={ICONS.INPUTICON} alt="tasknode" />
                <HvTypography>{t("Global.Inputs")}</HvTypography>
                </div>
                <HvInput
                  value={searchText}
                  placeholder={t("Placeholders.Search")}
                  id="aggregator-searchinput"
                  type="search"
                  onChange={(e) => {
                    setSearchText(e.target.value || "");
                  }}
                  inputProps={{ autoComplete: "off" }}
                  className={`${appStyles.inputDefaultStyle} ${classes.searchbutton}`}
                />
              </div>
             
              <div className={classes.inputOutputContent}>
                {!loadingInOut && !isLoading ? (
                  <TSEDataModel searchText={searchText}></TSEDataModel>
                ) : (
                  <HvLoading className={classes.loader} />
                )}
              </div>
            </div>
          </div>
          {openTseExportDialog && (
            <ExportTseToExcel
              openTseExportDialog={openTseExportDialog}
              closeTseExportDialog={closeTseExportDialog}
              taskId={taskId}
              taskInstanceId={taskInstanceId}
              nodeName={nodeDetails}
            />
          )}
        </HvPanel>
      )}
    </>
  );
}

TSETaskControlPanelView.propTypes = {
  handleMarkAsCompleted: PropTypes.func
};

export default React.memo(TSETaskControlPanelView);
