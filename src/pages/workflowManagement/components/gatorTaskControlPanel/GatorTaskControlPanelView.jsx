import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";

import { ICONS } from "@assets/icons/icons";
import {
  HvTypography,
  HvButton,
  HvContainer,
  HvPanel,
  HvTooltip,
  HvTag,
  HvLoading,
  HvDropDownMenu
} from "@hitachivantara/uikit-react-core";
import {
  Close,
  Info,
  CompletedStep,
  Edit,
  DocExcel,
  Fail
} from "@hitachivantara/uikit-react-icons";
import Popper from "@mui/material/Popper";

import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import useGatorTaskControlPanel from "./useGatorTaskControlPanel";
import GatorDataModel from "./gatorDataModel/GatorDataModel";
import PropTypes from "prop-types";
import FormulasWindow from "@components/formulaDialog/FormulasWindow";
import {  EXPORT_TABLE_TO_EXCEL, TASK_HISTORY, AGGREGATOR } from "@core/constants";
import ExportGatorTableToExcel from "./dialog/ExportGatorTableToExcel";
import { taskNodeTypes, integratorStatus } from "@core/enums";
import ReleaseNotesView from "./dialog/PublishModel/ReleaseNotesView";
import NewDataDialogView from "./dialog/NewDataDialogView";
import NewParameterView from "./dialog/NewParameterView";
import AddEditColumnModel from "./dialog/AddEditColumn/AddEditColumnModel";
import HistoryDialogView from "@components/HistoryDialog/HistoryDialogView";
import AutoBindView from "@components/dataModel/autoBind/AutoBindView";

function GatorTaskControlPanelView(props) {
  const {
    handleDiscardDraft,
    setConfirmationDialog,
    anchorEl,
    showNodeInfo,
    panelToggle,
    displayPanel,
    handlePanelClose,
    handleClickInfoEnter,
    handleClickInfoLeave,
    openConfirmationDialog,
    handleSaveConfirmation,
    openSaveConfirmation,
    setSaveConfirmation,
    isInputsHasAnyValidationErrors,
    isLoading,
    isReadyOnly,
    handleExpandPanel,
    editData,
    tabelStatus,
    aggregatorPanelStatus,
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
    setDisplayPanel,
    getUpdatedDataForIntegrator,
    saveCanvasData,
    openNewParaView,
    addColumnClickHandler,
    addRowClickHandler,
    dataType,
    updatedDataModel,
    setDataType,
    isPublishedOutdated,
    showVersion,
    openTaskHistoryDialog,
    closeHistoryDialog,
    taskData,
    taskInitialData,
    taskLastSeen,
    studyName,
    taskResponse,
    autoBindClickHandler,
    outdatedPopup,
    isCanvasLocked,
    tableId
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
    panelHeader: {
      display: "flex",
      borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
      padding: 5,
      maxWidth: "100%",
    },
    gridItemRight: {
      textAlign: "right",
    },
    expanded: {
      height: "calc(100vh - 111px)",
      "@media (max-width: 900px)":{
        height: "calc(100vh - 159px)",
      },
    },
    nodeImage: {
      paddingRight: 8,
    },
    title: {
      display: "flex",
      alignItems: "center",
    },
    nodeTileStyle: {
      fontSize: 14,
      fontWeight: "bold",
      marginRight: "10px"
    },
    alignRight: {
      marginLeft: "auto",
    },
    popperStyle: {
      boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
      padding: 15,
      borderRadius: 4,
      width: 255,
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
    },
    expandedWithBanner:{
      height: "calc(100vh - 163px)",
      "@media (max-width: 900px)":{
        height: "calc(100vh - 211px)",
      },
    },
    taskGroupTitle: {
      paddingBottom: 10,
    },
    versionGroup: {
      paddingTop: "5px",
    },
    inputOutputContainer: {
      width: "100%",
      margin: 0,
      overflow: "auto",
      height: "calc(100% - 50px)",
      display: "flex",
    },
    inputOutputItem: {
      width: "100%",
      "&:first-child": {
        borderRight: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
      },
    },
    inputOutputHeader: {
      display: "flex",
      alignItems: "center",
      borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
      height: "46px",
      padding: "0 5px",
    },
    marginAlign: {
      top: 2,
      marginLeft: 20,
      position: "relative",
    },
    inputOutputContent: {
      overflow: "auto",
      height: "calc(100% - 34px)",
    },
    loader: {
      height: "calc(100% - 48px)",
    },
    loaderMMT: {
      height: "100%",
      marginTop: "70px",
    },
    ValidationErrorImg: {
      color: theme.hv.palette.accent.acce3,
    },
    calculateAlign: {
      marginLeft: "auto",
      display: "flex",
    },
    iconStyle: {
      width: "40px",
      height: "50px",
      marginTop: "50px",
      marginBottom: "30px",
    },
    buttonsGroup: {
      backgroundColor: `${theme.hv.palette.atmosphere.atmo2}`,
      marginBottom: "10px",
    },
    buttonsWrapper: {
      display: "flex",
      width: "98%",
      justifyContent: "center",
      marginRight: "10px",
      alignItems: "center",
      flexFlow: "column",
    },
    buttonsHeight: {
      height: "89%",
    },
    buttonsCenter: {
      height: "50%",
    },
    executionStatusBorder: {
      backgroundColor: `${theme.hv.palette.accent.acce1}`,
      height: 3,
    },
    publishBorder: {
      backgroundColor: `${theme.hv.palette.semantic.sema48}`,
      height: 3,
    },
    switchStyle: {
      margin: "0px 10px",
      paddingTop: "8px",
    },
    outputToggle: {
      marginLeft: "auto",
      display: "flex",
    },
    formulaButtonStyle: {
      color: isFormulaGenerated ? theme.hv.palette.accent.acce2 : "",
      border: isFormulaGenerated ? `1px solid ${theme.hv.palette.accent.acce2}` : `1px solid ${theme.hv.palette.atmosphere.atom4}`,
      backgroundColor: isFormulaGenerated ? theme.hv.palette.semantic.sema7 : "",
    },
    formulaIconStyle: {
      margin: "0px 10px",
    },
    formulaGeneratedStyles: {
      "&:hover": {
        backgroundColor: theme.hv.palette.semantic.sema7,
      },
      color: theme.hv.palette.accent.acce2,
      margin: "5px 10px 0px -5px"
    },
    generateTable: {
      border: `1px solid ${theme.hv.palette.accent.acce2}`,
      borderRadius: 2,
      color: `${theme.hv.palette.accent.acce2}`,
      "&:hover": {
        border: `1px solid ${theme.hv.palette.accent.acce2}`,
        borderRadius: 2,
      },
    },
    tableIcon: {
      marginLeft: 8,
      marginRight: 8,
    },
    discardBtn: {
      "&:hover": {
        backgroundColor: `${theme.hv.palette.atmosphere.atmo2}`,
      },
    },
    arresterTableButton: {
      "&:hover": {
        backgroundColor: `${theme.hv.palette.semantic.sema7}`,
      },
      color: `${theme.hv.palette.accent.acce2}`,
      margin: "5px",
      backgroundColor: `${theme.hv.palette.semantic.sema7}`,
    },
    table: {
      width: "100%"
    },
    tagHeight: {
      height: "20px"
    },
    splitter: {
      borderLeft: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
      margin: "0 10px",
      padding: 0,
      minWidth: 2,
    },
    versionDisplay:{
      display: 'flex', 
      width: 'auto', 
      height: 32, 
      alignItems: "center"
    },
    versionText:{
      marginLeft: 5,
      fontSize: 10
    },
    updateButton:{
        "&:hover":{
          background:"none"
        }
    },
    updatePull:{
      display: 'flex', 
      width: 'auto', 
      height: 32, 
      alignItems: "center", 
      justifyContent: "space-around", 
      background: `${theme.hv.palette.semantic.sema20}`,
      padding: '0 5px'
    },
    versionLatest:{
      color: theme.hv.palette.semantic.sema1
    },
    outdatedStatusBorder:{
      backgroundColor: `${theme.hv.palette.semantic.sema3}`,
      height: 3,
    },
    validationErrorStyle: {
      marginRight: "5px",
      backgroundColor: theme.hv.palette.semantic.sema9,
      "&:hover": {
        backgroundColor: theme.hv.palette.semantic.sema9,
      }
    },
    controlPanelButtonStyles:{
      border: `1px solid ${theme.hv.palette.atmosphere.atom4}`,
      marginRight: "5px"
    },
    controlPanelButtonStyle:{
      marginLeft: "5px",
      marginRight: "5px",
      border: `1px solid ${theme.hv.palette.atmosphere.atom4}`,
      "&:first-child": {
        marginRight: "5px"
      },
    },
    greenNodeWarningMsg: {
      display: 'flex', 
      width: 'auto', 
      height: 32, 
      alignItems: "center", 
      justifyContent: "space-around", 
      background: `${theme.hv.palette.semantic.sema20}`,
      padding: '0 5px'
    },
    obsoleteVersionText: {
      fontSize: 10,
      color: theme.hv.palette.semantic.sema4
    },
    obsoleteRocketIcon: {
      margin: '15px 0 0 5px'
    },
    autoBindButton: {
      margin: "0px 10px 0px 10px",
      border: `1px solid ${theme.hv.palette.accent.acce1}`
    },
  }));

  const classes = useStyles();
  const { t } = useTranslation();
  let { node, isProjectArchived, workspaceId, taskInstanceId} = props;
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
  let isAggregator = pulledStatusEqualityCheck(node?.type, taskNodeTypes.aggregator);

  const dropDownMenus =
    isAggregator
      ? [
          {
            label: t("TaskHistoryLabel"),
            name: TASK_HISTORY,
            icon: <img alt="" src={ICONS.HISTORY}></img>,
          },
          {
            label: t("ExportToExcel"),
            name: EXPORT_TABLE_TO_EXCEL,
            icon: <DocExcel />,
          },
        ]
      : [
          {
            label: t("ExportToExcel"),
            name: EXPORT_TABLE_TO_EXCEL,
            icon: <DocExcel />,
          },
        ];

  const dropDownMenusWhenViewer =  [
    {
      label: t("TaskHistoryLabel"),
      name: TASK_HISTORY,
      icon: <img alt="" src={ICONS.HISTORY}></img>,
    },
  ];

  const renderDropdown = () => {
    return (
      <HvDropDownMenu
        id="download_dropdown"
        keepOpened={false}
        dataList={isViewerRole ? dropDownMenusWhenViewer : dropDownMenus}
        onContainerCreation={() => { }}
        onClick={(e, item) => {
          onDownloadClick(item);
        }}
      />
    )
  };

  const toShowHistoryDropdown = () => {
    const renderIfViewer = isAggregator ? renderDropdown() : <></>;
    return isViewerRole ? renderIfViewer : !isProjectArchived && renderDropdown();
  };
  const bannerDisplayed = isCanvasLocked || outdatedPopup ? classes.expandedWithBanner : classes.expanded;
  return (
    <>
      {displayPanel && (
        <HvPanel
          width="100%"
          classes={{
            root: classes.panelRoot,
          }}
          className={panelToggle ? bannerDisplayed : ""}
        >
          <div className={statusBorderStyle(node?.type)}></div>
          <HvContainer className={classes.panelHeader}>
            <div className={classes.title}>
              <img
                className={classes.nodeImage}
                src={node?.type === taskNodeTypes.integrator ? ICONS.INTEGRATERNODES : ICONS.AGGREGATORTASK}
                alt="tasknode"
              />
              <HvTypography
                variant="xxsTitle"
                component="p"
                classes={{
                  xxsTitle: classes.nodeTileStyle,
                }}
              >
                {node?.data?.label}
              </HvTypography>
              <HvTag
                className={classes.tagHeight}
                label={
                  node?.type === taskNodeTypes.integrator
                    ? "Study Integration"
                    : "Study Aggregation"
                }
              />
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
                open={showNodeInfo}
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
                  {t("DerivedFrom")}: {node?.data?.taskName} {updatedDataModel!== null && <span>({t("Modified")})</span>}
                </HvTypography>
                <HvTypography variant="normalText">
                  {node?.data?.description}
                </HvTypography>
                <HvTypography
                  className={classes.versionGroup}
                  variant="normalText"
                >
                  {t("version")} {node?.data?.version} 
                </HvTypography>
              </Popper>
            </div>
            <div className={classes.calculateAlign}>
              {openConfirmationDialog && (
                <ConfirmationDialogView
                  onConfirmation={handleDiscardDraft}
                  confirmationMsg={openConfirmationDialog}
                  setConfirmationMsg={setConfirmationDialog}
                  messageId={t("DiscardDraftWarningMsg")}
                />
              )}
              {isInputsHasAnyValidationErrors ? (
                <HvButton category="semantic" className={classes.validationErrorStyle}>
                   <Fail/>
                  <HvTypography>
                    {t("ValidationError")}
                  </HvTypography>
                </HvButton>
              ) : (
                ""
              )}
              {!isLoading && isAggregator && tabelStatus !== aggregatorPanelStatus.Draft && !props?.isProjectArchived && !isPublished &&  !isViewerRole && (
                <>
                <HvButton
                    id="formula-btn"
                    onClick={()=>{addRowClickHandler()}}
                    variant="secondary"
                    className={classes.controlPanelButtonStyle}
                    startIcon={
                      <img
                        alt=""
                        src={
                           ICONS.ROWADDGATOR
                           
                        }
                        className={classes.formulaIconStyle}
                      />
                    }
                  >
                    {t("AddParameter")}
                    
                  </HvButton>
                  <HvButton
                    id="addColumn-btn"
                    onClick={()=>{addColumnClickHandler()}}
                    variant="secondary"
                    className={classes.controlPanelButtonStyle}
                    startIcon={
                      <img
                        alt=""
                        src={
                          ICONS.ADDCOLUMN
                       }
                        className={classes.formulaIconStyle}
                      />
                    }
                  >
                    {t("AddColumn")}
                    
                  </HvButton>
                  <HvButton
                    category="semantic"
                    className={classes.splitter}
                  ></HvButton>
                  
                  <HvButton
                    id="autoBind-gators"
                    onClick={()=>autoBindClickHandler()}
                    variant="secondary"
                    className={classes.autoBindButton}
                    startIcon={
                      <img
                        alt=""
                        src={
                          ICONS.AUTOBIND
                       }
                      />
                    }
                  >
                    {t("AutoBind")}
                    
                  </HvButton>
                  <HvButton
                    id="formula-btn"
                    onClick={handleFormulasButtonClick}
                    variant="secondary"
                    className={classes.formulaButtonStyle}
                    startIcon={
                      <img
                        alt=""
                        src={
                          isFormulaGenerated
                            ? ICONS.FORMULAICONEXECUTED
                            : ICONS.FORMULAICON
                        }
                        className={classes.formulaIconStyle}
                      />
                    }
                  >
                    {t("Formulas")}
                  </HvButton>
                  {!isPublished && !props?.isProjectArchived && <HvButton
                      category="semantic"
                      className={classes.splitter}
                    ></HvButton>}
                </>
              )}
              {!isLoading &&
                !isPublished && !isViewerRole &&
                !props?.isProjectArchived && isAggregator &&
                (tabelStatus === aggregatorPanelStatus.Draft ? (
                  <HvButton
                    id={t("Edit")}
                    startIcon={<Edit color={"atmo1"} />}
                    category={"secondary"}
                    onClick={editData}
                  >
                    {t("Edit")}
                  </HvButton>
                ) : (
                  <HvButton
                    id={t("Done")}
                    startIcon={<CompletedStep color={"atmo1"} />}
                    onClick={saveCanvasData}
                  >
                    {t("Done")}
                  </HvButton>
                ))}
              {!isLoading && !isViewerRole &&
                !isProjectArchived && !isPublished &&
                node?.type === taskNodeTypes.integrator &&
                pulledStatus !== integratorStatus.NotAvailable && (
                  <div style={{ display: "flex", gap: 6 }}>
                    {pulledStatus !== integratorStatus.Latest && (
                      <div className={classes.updatePull}>
                        <Fail />
                        {
                          isPublishedOutdated && pulledStatus !== integratorStatus.Latest ? 
                          <>
                          <HvTypography>{`${studyName} ${t('version')} ${showVersion?.version_num} ${t('OutdatedWarningMsg', {studyName})}`}</HvTypography>
                          <HvButton
                          category="ghost"
                          classes={{ ghost: classes.updateButton }}
                          onClick={handleUpdatePulledData}
                        >
                          {t("UpdateAnywayButton")}
                        </HvButton>
                        </>
                        :
                        <>
                        <HvTypography>{t("NewDataAvailable")}</HvTypography>
                        <HvButton
                          category="ghost"
                          classes={{ ghost: classes.updateButton }}
                          onClick={handleUpdatePulledData}
                        >
                          {t("updateBtnTitle")}
                        </HvButton>
                        </>
                        }
                        
                      </div>
                    )}
                 </div>
                )}
              {!isLoading && !isViewerRole &&
                !isProjectArchived && pulledVersion !== null &&
                node?.type === taskNodeTypes.integrator && pulledStatus !== integratorStatus.Available && (
                  <div className={classes.versionDisplay}>
                    {
                      isPublishedOutdated && pulledStatus === integratorStatus.Latest ? 
                      <HvTypography  className={classes.greenNodeWarningMsg}><Fail/> {`${studyName} ${t('version')} ${showVersion?.version_num} ${t('ContextOutdatedWarningMsg',{studyName})}`}</HvTypography>
                      : ''
                    }
                    <HvTypography
                      className={`${classes.versionText} ${pulledStatus === integratorStatus.Latest && !isPublishedOutdated
                          ? classes.versionLatest
                          : highlightVersionText
                        }`}
                    >
                      {t("version") + " " + pulledVersion}
                    </HvTypography>
                    <HvTypography
                      variant="highlightText"
                      className={`${classes.versionText} ${pulledStatus === integratorStatus.Latest && !isPublishedOutdated
                          ? classes.versionLatest
                          : highlightVersionText
                        }`}
                    >
                      {releaseStatus?.toString().toUpperCase()}
                    </HvTypography>
                    {
                      pulledStatus === integratorStatus.Latest && isPublishedOutdated ?
                      <img alt="" src={ICONS.OBSOLETEROCKET} className={classes.obsoleteRocketIcon}/> 
                      :
                      <img alt="" src={renderIcon} />
                    }
                  </div>
                )}
              {!isLoading && !isViewerRole &&
                !isProjectArchived &&
                node?.type === taskNodeTypes.integrator && pulledStatus !== integratorStatus.NotAvailable && releaseStatus !== null &&
                <HvButton
                  category="semantic"
                  icon
                  aria-label="Info"
                  onClick={handlePublishDialog}
                >
                  <Info />
                </HvButton>
              }
              <HvButton
                category="semantic"
                className={classes.splitter}
              ></HvButton>
              { !isLoading && toShowHistoryDropdown() }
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
                  onClick={handlePanelClose}
                  icon
                  aria-label="Actions"
                >
                  <Close />
                </HvButton>
              </HvTooltip>
            </div>
          </HvContainer>
          {isLoading ? (
            <HvLoading className={classes.loader} />
          ) : (
            <GatorDataModel
              isReadyOnly={
                isReadyOnly || node?.type === taskNodeTypes.integrator
              }
              tabelStatus={tabelStatus}
              isDisabled={isProjectArchived}
              pulledStatus={pulledStatus}
              nodeType={node?.type}
            />
          )}
        </HvPanel>
      )}
      {openSaveConfirmation && (
        <ConfirmationDialogView
          defaultButton={true}
          onConfirmation={handleSaveConfirmation}
          confirmationMsg={openSaveConfirmation}
          setConfirmationMsg={setSaveConfirmation}
          messageId={t("UnSavedCanvas")}
        />
      )}
      {openExportDialog && (
        <ExportGatorTableToExcel
          openExportDialog={openExportDialog}
          closeExportDialog={closeDownload}
          workspaceId={workspaceId}
          aggregatorTaskInstanceId={taskInstanceId}
          aggregatorTaskInstanceName={node?.data?.label}
          aggregatorTableId={tableId}
        />
      )}
      {openFormulaDialog && (
        <FormulasWindow
          formulaWindowDisplay={openFormulaDialog}
          updateFormulaWindowDisplay={setOpenFormulaDialog}
          metaData={InputMetadata}
          tabelStatus={tabelStatus}
          isViewerRole={isViewerRole}
        ></FormulasWindow>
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
          workspaceId={props.workspaceId} 
          studyId={studyId} 
          getUpdatedDataForIntegrator={getUpdatedDataForIntegrator}
          setDisplayPanel={setDisplayPanel}
          setPanelToggle={setPanelToggle}
          setPanel={props.setPanel}
          unSelectNode={props.unSelectNode}/>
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
      {(openTaskHistoryDialog) && (
        <HistoryDialogView
            openHistoryDialogView={openTaskHistoryDialog}
            openTaskHistoryView={true}
            closeHistoryDialog={closeHistoryDialog}
            title={t("AggHistory")}
            taskData= {taskData}
            taskInitialData={taskInitialData}
            taskLastSeen={taskLastSeen}
            taskComponentName = {AGGREGATOR[1]}
            taskResponse = {taskResponse}
          />
      )}
      <AutoBindView />
    </>
  );
}

GatorTaskControlPanelView.propTypes = {
  node: PropTypes.object,
  isProjectArchived: PropTypes.bool,
  workspaceId: PropTypes.number,
  taskInstanceId: PropTypes.number,
  setPanel: PropTypes.func,
  unSelectNode: PropTypes.func,
};
export default React.memo(GatorTaskControlPanelView);
