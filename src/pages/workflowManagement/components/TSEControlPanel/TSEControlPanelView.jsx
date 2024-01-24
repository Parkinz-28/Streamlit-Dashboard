import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import useTSEControlPanel from "./useTSEControlPanel";
import { ICONS } from "@assets/icons/icons";
import {
  HvTypography,
  HvButton,
  HvContainer,
  HvPanel,
  HvTooltip,
  HvLoading,
  HvDropDownMenu
} from "@hitachivantara/uikit-react-core";
import {
  Close,
  Info,
  CompletedStep,
  Edit,
  DocExcel
} from "@hitachivantara/uikit-react-icons";
import Popper from "@mui/material/Popper";
import useStyles from "./styles";
import SaveDraftView from "../computingTaskControlPanel/ComputingTaskActionPanel/SaveDraft/SaveDraftView";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";

import { EXPAND, EXPORT_TABLE_TO_EXCEL } from "@core/constants";
import { taskExecutionStatus } from "@core/enums";

import TSEDataModel from "./datamodel/TSEDataModel";
import ExportTseToExcel from "./dialog/ExportTseToExcel";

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
    executionStatus,
    handleDraftBtnClick,
    setOpenConfirmationDialog,
    openConfirmationDialog,
    handleDiscardDraft,
    handleMarkAsCompleted,
    isEdit,
    handleEditClick,
    isViewerRole,
    onDownloadClick,
    openTseExportDialog,
    setOpenTseExportDialog,
    closeTseExportDialog,
    isInputsHasAnyValidationErrors
  } = useTSEControlPanel(props);

  const classes = useStyles();
  const { t } = useTranslation();

  return (
    <>
      {props.searchParams.get(EXPAND) && displayPanel && (
        <HvPanel
          width="100%"
          classes={{
            root: classes.panelRoot,
          }}
          className={panelToggle ? classes.expanded : ""}
        >
          <div
            className={
              executionStatus === taskExecutionStatus.Success && !loadingInOut
                ? classes.executionStatusBorder
                : ""
            }
          ></div>
          <HvContainer className={classes.panelHeader}>
            <div className={classes.title}>
              <img
                className={classes.nodeImage}
                src={ICONS.TSEDRAWERNODES}
                alt="tasknode"
              />
              <HvTypography
                variant="xxsTitle"
                component="p"
                classes={{
                  xxsTitle: classes.nodeTileStyle,
                }}
              >
                {props?.node?.data?.label}
              </HvTypography>
              <HvButton
                category="semantic"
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
                  className={classes.taskGroupTitle}
                  variant="highlightText"
                >
                  {t("DerivedFrom")}: {props?.node?.data?.taskName}
                </HvTypography>
                <HvTypography variant="normalText">
                  {props?.node?.data?.description}
                </HvTypography>
                <HvTypography
                  className={classes.versionGroup}
                  variant="normalText"
                >
                  {t("version")} {props?.node?.data?.version}
                </HvTypography>
              </Popper>
            </div>
            <div className={classes.calculateAlign}>
              {!isViewerRole && !props?.isProjectArchived &&
                !loadingInOut &&
                executionStatus === t("Draft") && (
                  <HvButton
                    id={"discard-draft-btn"}
                    className={classes.discardBtn}
                    category="semantic"
                    onClick={() => {
                      handleDraftBtnClick();
                    }}
                  >
                    <Close iconSize="XS" />
                    <HvTypography
                      id={"discard-draft-btn-text"}
                      variant={"highlightText"}
                      className=""
                    >
                      {t("DiscardDraft")}
                    </HvTypography>
                  </HvButton>
                )}
              {openConfirmationDialog && (
                <ConfirmationDialogView
                  onConfirmation={handleDiscardDraft}
                  confirmationMsg={openConfirmationDialog}
                  setConfirmationMsg={setOpenConfirmationDialog}
                  messageId={t("DiscardDraftWarningMsg")}
                />
              )}
               {isInputsHasAnyValidationErrors ? (
                <HvButton category="semantic">
                  <img
                    alt=""
                    className={classes.linkImg}
                    src={ICONS.WARNINGTRIANGLE}
                  />
                  <HvTypography className={classes.validationErrorImg}>
                    {t("ValidationError")}
                  </HvTypography>
                </HvButton>
              ) : ''}
              {!isViewerRole && !props?.isProjectArchived && !loadingInOut && isEdit !== true &&(
                <SaveDraftView
                  handleSaveClick={props?.handleSaveClick}
                  saveButtonStatus={props?.saveButton}
                  isDirty={props?.isDirty}
                  setIsDirty={props?.setIsDirty}
                  handleSaveDraftResponse={handleApiResponse}
                  updatedAt={props?.updatedAt}
                  setUpdatedAt={props?.setUpdatedAt}
                ></SaveDraftView>
              )}
              {!loadingInOut && !props?.isProjectArchived && !isViewerRole && (
                <>
                  {isEdit !== true  ? (
                    <HvButton
                      id={"Mark-Button"}
                      startIcon={<CompletedStep color={"atmo1"} />}
                      onClick={handleMarkAsCompleted}
                    >
                      {t("MarkAsCompleted")}
                    </HvButton>
                  ) : (
                    <HvButton
                      id={"Mark-Edit-Button"}
                      icon
                      category="ghost"
                      startIcon={<Edit />}
                      onClick={handleEditClick}
                      className= {classes.editBtnStyle}
                    >
                      {t("Edit")}
                    </HvButton>
                  )}
                </>
              )}
              <HvButton category="semantic" className={classes.splitter}></HvButton>
              {
                executionStatus === taskExecutionStatus.Success &&
                <HvDropDownMenu
                  id="download_dropdown"
                  keepOpened={false}
                  dataList={[
                    {
                      label: t("ExportToExcel"),
                      name: EXPORT_TABLE_TO_EXCEL,
                      icon: <DocExcel />,
                    },
                  ]}
                  onContainerCreation={() => { }}
                  onClick={(e, item) => {
                    onDownloadClick(item);
                  }}
                />
              }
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
                  <HvTypography position="bottom">{t("Close")}</HvTypography>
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
          </HvContainer>
          <div className={classes.inputOutputContainer}>
            <div className={classes.inputOutputItem}>
              <div className={classes.inputOutputHeader}>
                <img src={ICONS.INPUT} alt="tasknode" />
                <HvTypography>{t("Inputs")}</HvTypography>
              </div>
              <div className={classes.inputOutputContent}>
                {!loadingInOut && !isLoading ? (
                  <TSEDataModel></TSEDataModel>
                ) : (
                  <HvLoading className={classes.loader} />
                )}
              </div>
            </div>
          </div>
          {
            openTseExportDialog && 
            <ExportTseToExcel 
            openTseExportDialog={openTseExportDialog}
            setOpenTseExportDialog={setOpenTseExportDialog}
            closeTseExportDialog={closeTseExportDialog}
            taskId={props.taskId}
            taskInstanceId={props.taskInstanceId}
            nodeName={props.node}

            />
          }
        </HvPanel>
      )}
    </>
  );
}

TSETaskControlPanelView.propTypes = {
  isProjectArchived: PropTypes.bool,
  handleSaveClick: PropTypes.func,
  saveButton: PropTypes.bool,
  isDirty: PropTypes.bool,
  setIsDirty: PropTypes.func,
  updatedAt: PropTypes.string,
  setUpdatedAt: PropTypes.func,
  handleMarkAsCompleted: PropTypes.func,
};
TSETaskControlPanelView.defaultProps = {
  isProjectArchived: false,
  saveButton: false,
  isDirty: false,
  updatedAt: "",
};
export default React.memo(TSETaskControlPanelView);
