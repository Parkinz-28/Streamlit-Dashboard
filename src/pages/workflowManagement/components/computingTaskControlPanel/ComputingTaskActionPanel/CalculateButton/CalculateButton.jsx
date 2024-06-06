import React from "react";
import PropTypes from "prop-types";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { HvButton, HvDropDownMenu } from "@hitachivantara/uikit-react-core";
import { Download, Play, DocCSV, Add } from "@hitachivantara/uikit-react-icons";
import styled, { keyframes } from "styled-components";
import { useTheme } from "@mui/styles";
import { useSelector } from "react-redux";
import { arresterTaskIdExists } from "@core/utilities/arresterTableUtilities";

import useCalculateButton from "./useCalculateButton";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import { taskExecutionStatus } from "@core/enums";
import {
  EXPORT_TO_CSV,
  DOWNLOAD_ASSETS,
  MCA_OFF, 
  MCA_ON,
  TASK_HISTORY,
  MMT_TASKID
} from "@core/constants";
import { ICONS } from "@assets/icons/icons.js";
import ExportToCSV from "../dialogs/ExportToCSV/ExportToCSV";
import DownloadAssetDialog from "../dialogs/DownloadAsset/DownloadAssetDialog";
import HistoryDialogView from "@components/HistoryDialog/HistoryDialogView";

  const SpinnerAnimation = keyframes`
  to {
      transform: rotate(360deg);
  }
  `;

  const Spinner = styled.div`
  position: relative;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 2px solid ${props => props.theme.hv.palette.atmosphere.atmo4};
  animation: ${SpinnerAnimation} 0.8s linear infinite;
  &::after {
  content: "";
  box-sizing: box-border;
  position: absolute;
  left: 0;
  top: 0;
  background: ${props => props.theme.hv.palette.accent.acce1};
  width: 10px;
  height: 10px;
  transform: translate(-50%, 50%);
  border-radius: 50%;
  }
  &::before {
  content: "";
  position: absolute;
  background: ${props => props.theme.hv.palette.accent.acce1};
  width: 8px;
  height: 8px;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  }
  `;
function CalculateButton(props) {
  const { t } = useTranslation();
  const {
    handleCalculate,
    calculating,
    openConfirmationDialog,
    setConfirmationDialog,
    handleSaveConfirmation,
    executionStatus,
    isDownloadDialogOpened,
    onDownloadClick,
    closeDownload,
    selectOption,
    isAssetDialogOpened,
    closeAsset,
    handleCancelRunningExecution,
    enableInputControlPanel,
    calculateClicked,
    numberOfFiles,
    closeHistoryDialog,
    openTaskHistoryView,
    openHistoryDialogView
  } = useCalculateButton(props);
  const theme = useTheme();
  let taskName = props.selectedTaskNodeDetails?.data?.taskName;
  const useStyles = makeStyles((theme) => ({
    splitter: {
      borderLeft: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
      margin: "0 5px",
      padding: 0,
      minWidth: 2,
    },
  }));
  const copiedNodeCurrentStatus = useSelector((store) => store.workSpaceSaveInfo.copiedNodeCurrentStatus)
  const classes = useStyles();
  const getExecutionMessage = (executionStatus) => {
    let message = "";
    switch (executionStatus) {
      case taskExecutionStatus.Initiated:
        message = t("Initiated");
        break;
      case taskExecutionStatus.FailedToInitiate:
        message = t("FailedToInitiate");
        break;
      case taskExecutionStatus.Queued:
        message = t("Queued");
        break;
      case taskExecutionStatus.Calculating:
        message = t("Calculating");
        break;
      case taskExecutionStatus.Success:
        message = t("ExecutationSuccess");
        break;
      case taskExecutionStatus.Failed:
        message = t("ExecutationFailed");
        break;
    }
    return message;
  };

  const dropDownMenus = (executionStatus === taskExecutionStatus.Success || executionStatus === taskExecutionStatus.Failed) ? 
  [
    {
      label: t("TaskHistoryLabel"),
      name: TASK_HISTORY,
      icon: (
        <img alt="" src={ICONS.HISTORY}></img>
      )
    },
    {
      label: t("DownloadAssets"),
      name: DOWNLOAD_ASSETS,
      icon: <Download />,
    },
    {
      label: t("ExportToCSV"),
      name: EXPORT_TO_CSV,
      disabled:(executionStatus === taskExecutionStatus.Failed)?true:false,
      icon: <DocCSV />,
    }
  ] : [
    {
      label: t("TaskHistoryLabel"),
      name: TASK_HISTORY,
      icon: (
        <img alt="" src={ICONS.HISTORY}></img>
      )
    }
  ];

  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const checkedForDisable = ((arresterTaskIdExists(props?.studyResourceGroupId) || MMT_TASKID?.includes(props.taskId)) && (executionStatus === "" || executionStatus === taskExecutionStatus.NotSaved)) || props.hasFormulaErrors || calculateClicked;
  const copyedCheck = checkedForDisable ||  (executionStatus === taskExecutionStatus.CopiedNotSaved && copiedNodeCurrentStatus === taskExecutionStatus.Uninitialized);
  const executionStatusCheck = copyedCheck || executionStatus === taskExecutionStatus.Uninitialized || executionStatus === taskExecutionStatus.PreparationNeeded;
  const checkAllStatus = executionStatusCheck || (taskName === MCA_OFF || taskName === MCA_ON) || numberOfFiles === 0
  return (
    <>
      {!calculating && (
        <>
          {!isViewerRole && props.newCalculateButtonVisible && !props.isProjectArchived? (
            <HvButton
              id="new_calculation"
              category="ghost"
              startIcon={<Add />}
              aria-label={t("Add")}
              onClick={enableInputControlPanel}
            >
              {t("NewCalculation")}
            </HvButton>
          ) : ( !props.isProjectArchived && !isViewerRole &&
            <HvButton
              id="calculate"
              category="ghost"
              startIcon={<Play />}
              aria-label={t("Play")}
              onClick={handleCalculate}
              disabled={checkAllStatus}
            >
              {t("Calculate")}
            </HvButton>
          )}
          <HvButton category="semantic" className={classes.splitter}></HvButton>
          <HvDropDownMenu
            id="download_dropdown"
            keepOpened={false}
            dataList={dropDownMenus}
            value={selectOption}
            onContainerCreation={()=>{}}
            onClick={(e, item) => {
              onDownloadClick(item);
            }} 
          />
        </>
      )}
      {calculating && (
        <>
          {executionStatus === taskExecutionStatus.Calculating && <Spinner theme={theme}/>}
          <HvButton
            id={getExecutionMessage(executionStatus)}
            category="semantic"
          >
            {getExecutionMessage(executionStatus)}
          </HvButton>
          {executionStatus === taskExecutionStatus.Calculating && !props.isProjectArchived && (
            <HvButton
              id="cancel"
              onClick={() => {
                handleCancelRunningExecution();
              }}
              category="semantic"
            >
              {t("Cancel")}
            </HvButton>
          )}
        </>
      )}
      {openConfirmationDialog && (
        <ConfirmationDialogView
          defaultButton={true}
          onConfirmation={handleSaveConfirmation}
          confirmationMsg={openConfirmationDialog}
          setConfirmationMsg={setConfirmationDialog}
          messageId={t("UnSavedCanvas")}
        />
      )}
      {isDownloadDialogOpened && (
        <ExportToCSV
          modelData={props.modelData}
          taskName={props.taskName}
          openDialog={isDownloadDialogOpened}
          closeDialog={closeDownload}
          taskInstanceId={props.taskInstanceId}
          taskId={props?.taskId}
        />
      )}
      {isAssetDialogOpened && (
        <DownloadAssetDialog
          openDialog={isAssetDialogOpened}
          closeDialog={closeAsset}
          workspaceId={props.workspaceId}
          taskInstanceId={props.taskInstanceId}
          fileNames={props.fileNames}
          taskName={props.taskName}
        />
      )}
      {(openHistoryDialogView) && (
        <HistoryDialogView
          openHistoryDialogView={openHistoryDialogView}
          openTaskHistoryView={openTaskHistoryView}
          closeHistoryDialog={closeHistoryDialog}
          title={t("TaskHistoryLabel")}
          taskData= {props?.taskData}
          taskInitialData={props?.taskInitialData}
          taskLastSeen={props?.taskLastSeen}
          taskResponse={props?.taskResponse}
        />
      )}
    </>
  );
}

CalculateButton.propTypes = {
  isProjectArchived: PropTypes.bool,
  hasFormulaErrors: PropTypes.func,
  taskData: PropTypes.object,
  taskInitialData: PropTypes.object,
  studyResourceGroupId: PropTypes.number,
  taskId: PropTypes.number
};
CalculateButton.defaultProps = {
  isProjectArchived: false,
};
export default React.memo(CalculateButton);