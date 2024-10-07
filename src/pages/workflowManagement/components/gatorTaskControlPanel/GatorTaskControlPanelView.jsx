import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import {
  HvPanel,
  HvLoading,
} from "@hitachivantara/uikit-react-core";
import useGatorTaskControlPanel from "./useGatorTaskControlPanel";
import GatorDataModel from "./gatorDataModel/GatorDataModel";
import FormulasWindow from "@components/formulaDialog/FormulasWindow";
import ExportGatorTableToExcel from "./dialog/ExportGatorTableToExcel";
import { taskNodeTypes, integratorStatus } from "@core/enums";
import ReleaseNotesView from "./dialog/PublishModel/ReleaseNotesView";
import NewDataDialogView from "./dialog/NewDataDialogView";
import NewParameterView from "./dialog/NewParameterView";
import AddEditColumnModel from "./dialog/AddEditColumn/AddEditColumnModel";
import GatorPanelHeader from "./gatorPanelHeader/GatorPanelHeader";

function GatorTaskControlPanelView(props) {
  const {
    panelToggle,
    handlePanelClose,
    isLoading,
    unEditable,
    readOnly,
    handleExpandPanel,
    toggleEdit,
    isPublished,
    openFormulaDialog,
    handleFormulasButtonClick,
    setOpenFormulaDialog,
    InputMetadata,
    onDownloadClick,
    openExportDialog,
    closeDownload,
    pulledStatus,
    releaseStatus,
    pulledVersion,
    setPublishDialog,
    openPublishDialog,
    handlePublishDialog,
    isFormulaGenerated,
    isViewerRole,
    handleUpdatePulledData,    
    openNewDataView,
    setOpenNewDataView,
    setOpenNewParaView,
    studyId,
    setPanelToggle,
    getUpdatedDataForIntegrator,
    openNewParaView,
    addColumnClickHandler,
    addRowClickHandler,
    dataType,
    setDataType,
    isPublishedOutdated,
    showVersion,
    studyName,
    autoBindClickHandler,
    outdatedPopup,
    isCanvasLocked,
    tableId,
    selectedTaskNodeDetails,
    isProjectArchived,
    aggInstanceId,
    handleAutoBindResponse
  } = useGatorTaskControlPanel(props);

  const useStyles = makeStyles((theme) => ({
    panelRoot: {
      position: "fixed",
      bottom: 0,
      height: "calc(100% / 2.5)",
      padding: 0,
      margin: "8px 0px 0px 0px",
      borderTopLeftRadius: 4,
      borderTopRightRadius: 4,
      width: "100%",
    },
    expanded: {
      height: "calc(100vh - 111px)",
      "@media (max-width: 900px)":{
        height: "calc(100vh - 159px)",
      },
    },
    expandedWithBanner:{
      height: "calc(100vh - 163px)",
      "@media (max-width: 900px)":{
        height: "calc(100vh - 211px)",
      },
    },
    loader: {
      height: "calc(100% - 48px)",
    },
    executionStatusBorder: {
      backgroundColor: `${theme.hv.palette.accent.acce1}`,
      height: 3,
    },
    publishBorder: {
      backgroundColor: `${theme.hv.palette.semantic.sema48}`,
      height: 3,
    },
    table: {
      width: "100%"
    },
    outdatedStatusBorder:{
      backgroundColor: `${theme.hv.palette.semantic.sema3}`,
      height: 3,
    },
    obsoleteVersionText: {
      fontSize: 10,
      color: theme.hv.palette.semantic.sema4
    },
  }));

  const classes = useStyles();
  const { t } = useTranslation();
  let statusBorderStyle = (nodeType) => {
    switch(nodeType){
      case taskNodeTypes.aggregator:  return isPublished ? `${classes.publishBorder}` :
       `${classes.executionStatusBorder}`;
      case taskNodeTypes.integrator : 
      if(pulledStatus === integratorStatus.Latest){
        return `${classes.publishBorder}`;
       }else if(pulledStatus === integratorStatus.Available || pulledStatus === integratorStatus.Outdated){
        return `${classes.outdatedStatusBorder}`;
      }
      else{
        return `${classes.executionStatusBorder}`;
      }
    }
  }

  const pulledStatusEqualityCheck = (firstValue, secondValue) => {
    return firstValue === secondValue 
  }

  let highlightVersionText = pulledStatusEqualityCheck(pulledStatus, integratorStatus.Latest) && isPublishedOutdated ? classes.obsoleteVersionText : "";
  let icon = pulledStatusEqualityCheck(pulledStatus, integratorStatus.Available) || pulledStatusEqualityCheck(pulledStatus, integratorStatus.Outdated) ? ICONS.PREVIEW : "";
  let renderIcon = pulledStatusEqualityCheck(pulledStatus, integratorStatus.Latest) ? ICONS.PUBLISHED : icon;
  let isAggregator = pulledStatusEqualityCheck(selectedTaskNodeDetails?.type, taskNodeTypes.aggregator);

  
  const bannerDisplayed = isCanvasLocked || outdatedPopup ? classes.expandedWithBanner : classes.expanded;
  return (
    <>
        <HvPanel
          width="100%"
          classes={{
            root: classes.panelRoot,
          }}
          className={panelToggle ? bannerDisplayed : ""}
        >
          <div className={statusBorderStyle(selectedTaskNodeDetails?.type)}></div>
          <GatorPanelHeader
            selectedTaskNodeDetails={selectedTaskNodeDetails}
            isLoading={isLoading}
            isAggregator={isAggregator}
            isViewerRole={isViewerRole}
            isProjectArchived={isProjectArchived}
            unEditable={unEditable}
            readOnly={readOnly}
            isPublished={isPublished}
            addRowClickHandler={addRowClickHandler}
            addColumnClickHandler={addColumnClickHandler}
            handleFormulasButtonClick={handleFormulasButtonClick}
            isFormulaGenerated={isFormulaGenerated}
            toggleEdit={toggleEdit}
            studyName={studyName}
            pulledStatus={pulledStatus}
            showVersion={showVersion}
            isPublishedOutdated={isPublishedOutdated}
            handleUpdatePulledData={handleUpdatePulledData}
            highlightVersionText={highlightVersionText}
            pulledVersion={pulledVersion}
            releaseStatus={releaseStatus}
            renderIcon={renderIcon}
            handlePublishDialog={handlePublishDialog}
            panelToggle={panelToggle}
            handleExpandPanel={handleExpandPanel}
            handlePanelClose={handlePanelClose}
            onDownloadClick={onDownloadClick}
            autoBindClickHandler={autoBindClickHandler}
          />
          {isLoading ? (
            <HvLoading className={classes.loader} />
          ) : (
            <GatorDataModel
              readOnly={readOnly}
              pulledStatus={pulledStatus}
              nodeType={selectedTaskNodeDetails?.type}
              handleAutoBindResponse={handleAutoBindResponse}
            />
          )}
        </HvPanel>

      {openExportDialog && (
        <ExportGatorTableToExcel
          openExportDialog={openExportDialog}
          closeExportDialog={closeDownload}
          aggregatorTaskInstanceId={aggInstanceId}
          aggregatorTaskInstanceName={selectedTaskNodeDetails?.data?.label}
          aggregatorTableId={tableId}
        />
      )}
      {openFormulaDialog && (
        <FormulasWindow
          formulaWindowDisplay={openFormulaDialog}
          updateFormulaWindowDisplay={setOpenFormulaDialog}
          metaData={InputMetadata}
          readOnly={readOnly}
        />
      )}
      {openPublishDialog && (
        <ReleaseNotesView
          openPublishDialog={openPublishDialog}
          setPublishDialog={setPublishDialog}
          closeDialog={handlePublishDialog}
        />
      )}
      {openNewDataView && pulledStatus === integratorStatus.Outdated && 
        <NewDataDialogView 
          openNewDataView={openNewDataView} 
          setOpenNewDataView={setOpenNewDataView} 
          studyId={studyId} 
          getUpdatedDataForIntegrator={getUpdatedDataForIntegrator}
          setPanelToggle={setPanelToggle}
        />
      }
      {openNewParaView && 
        <NewParameterView
          openNewParaView={openNewParaView} 
          setOpenNewDataView={setOpenNewDataView} 
          setOpenNewParaView={setOpenNewParaView}
          dataType = {dataType} 
          setDataType = {setDataType}
        />
      }
      <AddEditColumnModel />
    </>
  );
};

export default React.memo(GatorTaskControlPanelView);
