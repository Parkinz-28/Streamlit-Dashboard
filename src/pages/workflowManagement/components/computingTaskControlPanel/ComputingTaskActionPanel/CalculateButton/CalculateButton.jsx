import React from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { HvButton, HvDropDownMenu, theme } from "@hitachivantara/uikit-react-core";
import { Download, DocCSV, Add } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons.js";
import { taskExecutionStatus } from "@core/enums";
import {
  EXPORT_TO_CSV,
  DOWNLOAD_ASSETS,
  TASK_HISTORY,
} from "@core/constants";
import styled, { keyframes } from "styled-components";
import useCalculateButton from "./useCalculateButton";
import ExportToCSV from "../dialogs/ExportToCSV/ExportToCSV";
import DownloadAssetDialog from "../dialogs/DownloadAsset/DownloadAssetDialog";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { css } from "@emotion/css";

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
  border: 2px solid ${props => props.theme.colors.atmo4};
  animation: ${SpinnerAnimation} 0.8s linear infinite;
  &::after {
  content: "";
  box-sizing: box-border;
  position: absolute;
  left: 0;
  top: 0;
  background: ${props => props.theme.colors.secondary};
  width: 10px;
  height: 10px;
  transform: translate(-50%, 50%);
  border-radius: 50%;
  }
  &::before {
  content: "";
  position: absolute;
  background: ${props => props.theme.colors.secondary};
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
    isCanvasLocked,
    isArresterTask,
    additionalConfigurationDetails
  } = useCalculateButton(props);

  const styles = {
    splitter: css({
      borderLeft: `2px solid ${theme.colors.atmo3}`,
      margin: "0 5px",
      padding: 0,
      minWidth: 2,
    }),
    playButton: css({
      marginRight: "10px"
    }),
    dropdownStyles: css({
      marginLeft : "8px"
    })
  };

  const inFiles = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.initInputValues?.in_files);
  const copiedNodeCurrentStatus = useSelector((store) => store.workSpaceSaveInfo.copiedNodeCurrentStatus)
  const classes = styles;
  const getExecutionMessage = (executionStatus) => {
    let message = "";
    switch (executionStatus) {
      case taskExecutionStatus.Initiated:
        message = t("ControlPanel.Initiated");
        break;
      case taskExecutionStatus.FailedToInitiate:
        message = t("ControlPanel.FailedToInitiate");
        break;
      case taskExecutionStatus.Queued:
        message = t("Buttons.Queued");
        break;
      case taskExecutionStatus.Calculating:
        message = t("Buttons.Calculating");
        break;
      case taskExecutionStatus.Success:
        message = t("Buttons.ExecutationSuccess");
        break;
      case taskExecutionStatus.Failed:
        message = t("Buttons.ExecutationFailed");
        break;
    }
    return message;
  };

  const exportToCSVRender = additionalConfigurationDetails?.exportsDisabled ? [] : [{
    label: t("ControlPanel.ExportToCSV"),
    name: EXPORT_TO_CSV,
    disabled: executionStatus === taskExecutionStatus.Failed,
    icon: <DocCSV />,
  }];

  const dropDownMenus =[
  {
    label: t("ControlPanel.TaskHistoryLabel"),
    id: "TaskHistoryLabelBtn",
    name: TASK_HISTORY,
    icon: (
      <div><img alt="" src={ICONS.HISTORY}></img></div>
    )
  },
   ...(executionStatus === taskExecutionStatus.Success || executionStatus === taskExecutionStatus.Failed ? 
  [
    {
      label: t("ControlPanel.DownloadAssets"),
      name: DOWNLOAD_ASSETS,
      icon: <Download />,
      id: "DownloadAssetsBtn"
    },
    ...exportToCSVRender
  ] 
  : [])
]

  const checkedForDisable = (isArresterTask && (executionStatus === "" || executionStatus === taskExecutionStatus.NotSaved)) || props.hasFormulaErrors || calculateClicked;
  const copyedCheck = checkedForDisable ||  (executionStatus === taskExecutionStatus.CopiedNotSaved && copiedNodeCurrentStatus === taskExecutionStatus.Uninitialized);
  const executionStatusCheck = copyedCheck || executionStatus === taskExecutionStatus.Uninitialized || executionStatus === taskExecutionStatus.PreparationNeeded;
  const checkAllStatus = executionStatusCheck ||numberOfFiles === 0 || inFiles?.value === null || inFiles?.value?.length === 0;

  return (
    <>
      {!calculating && (
        <>
          { props.newCalculateButtonVisible && !isCanvasLocked? (
            <HvButtonWrapper {...AccessData.newCalculation}
              id="new_calculation"
              variant="secondarySubtle"
              startIcon={<Add />}
              aria-label={t("Buttons.Add")}
              onClick={enableInputControlPanel}
            >
              {t("Buttons.NewCalculation")}
            </HvButtonWrapper>
          ) : ( !isCanvasLocked &&
            <HvButtonWrapper accessId ={AccessData.calculate.accessId} accessType={numberOfFiles === 0 || inFiles?.value === null || inFiles?.value?.length === 0 ? AccessType.enablement : AccessType.visibility} andAccess={checkAllStatus}
              id="calculate"
              variant="primary"
              aria-label={t("ControlPanel.Play")}
              onClick={handleCalculate}
            >
              <img alt="" src={ICONS.PLAY} className={classes.playButton}></img>
              {t("Global.Calculate")}
            </HvButtonWrapper>
          )} 
           <HvDropDownMenu
            id="download_dropdown"
            className = {classes.dropdownStyles}
            keepOpened={false}
            dataList={dropDownMenus}
            placement = "left"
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
            variant="semantic"
          >
            {getExecutionMessage(executionStatus)}
          </HvButton>
          {executionStatus === taskExecutionStatus.Calculating && !isCanvasLocked && (
            <HvButtonWrapper {...AccessData.cancelCalculation}
              id="cancelRunningCalculation"
              onClick={() => {
                handleCancelRunningExecution();
              }}
              variant="secondayrGhost"
            >
              {t("Buttons.Cancel")}
            </HvButtonWrapper>
          )}
        </>
      )}
      {isDownloadDialogOpened && (
        <ExportToCSV
          openDialog={isDownloadDialogOpened}
          closeDialog={closeDownload}
        />
      )}
      {isAssetDialogOpened && (
        <DownloadAssetDialog
          openDialog={isAssetDialogOpened}
          closeDialog={closeAsset}
          fileNames={props.fileNames}
        />
      )}
    </>
  );
}

CalculateButton.propTypes = {
  hasFormulaErrors: PropTypes.bool,
  taskData: PropTypes.object,
  taskInitialData: PropTypes.object,
  newCalculateButtonVisible: PropTypes.bool
};

export default React.memo(CalculateButton);
