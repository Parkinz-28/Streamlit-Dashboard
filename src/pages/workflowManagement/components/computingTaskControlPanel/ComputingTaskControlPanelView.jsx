import React from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { makeStyles } from "@mui/styles";
import Popper from "@mui/material/Popper";
import {
  HvTypography,
  HvButton,
  HvContainer,
  HvPanel,
  HvTooltip,
  HvLoading,
  HvSwitch,
} from "@hitachivantara/uikit-react-core";
import {
  Close,
  Info,
  Add,
  Fail
} from "@hitachivantara/uikit-react-icons";

import { ICONS } from "@assets/icons/icons";
import {
  MCPCREEPAGE_ASYMMETRICAL_TASKID,
  MCPCREEPAGE_SYMMETRICAL_TASKIDS,
  MMT_TASKID,
  DEFAULTVECTORTABNAME,
  ROLE_PRIVILEGES,
  CTL_HARMONICS_TASKID,
  CTL_PRE_PROCESSING_TASKID,
  MAT_FILES,
  DRAFT_NODE
} from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import { checkPrivileges } from "@core/utilities/privileges";
import { arresterTaskIdExists } from "@core/utilities/arresterTableUtilities";

import { MinMaxDialogView } from "@components";
import DataModelTable from "@components/dataModel/DataModelTable";
import AutoBindView from "@components/dataModel/autoBind/AutoBindView";
import OutputDataModelTable from "@components/dataModel/OutputDataModelTable";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";

import PropTypes from "prop-types";
import { updateToggleView } from "../store/workspaceSlice";
import FormulasDialog from "../formulasDialog/FormulasDialog";
import useComputingTaskControlPanel from "./useComputingTaskControlPanel";
import VectorGeneratorView from "../vectorGenerator/VectorGeneratorView";
import SaveDraftView from "./ComputingTaskActionPanel/SaveDraft/SaveDraftView";
import CalculateButton from "./ComputingTaskActionPanel/CalculateButton/CalculateButton";
import ArresterTable from "./ComputingTaskActionPanel/dialogs/TableSelector/ArresterTable";
import DownloadAssetDialog from "./ComputingTaskActionPanel/dialogs/DownloadAsset/DownloadAssetDialog";
import CreepageVoltageView from "./ComputingTaskActionPanel/dialogs/CreepageVoltage/CreepageVoltageView";
import HarmonicsOutputDataModel from "../../../workflowManagement/components/computingTaskControlPanel/HarmonicsOutputDataModel";
function ComputingTaskControlPanelView(props) {
  const {
    isPublished,
    handleCloseCreepageVoltageSLD,
    creepageVoltageSLD,
    handleCreepageVoltageSLD,
    handleDiscardDraft,
    setConfirmationDialog,
    handleDraftBtnClick,
    handleVectorResults,
    modelData,
    anchorEl,
    open,
    panelToggle,
    displayPanel,
    handlePanelClose,
    handleExpandPanel,
    handleClickInfoEnter,
    handleClickInfoLeave,
    loadingInOut,
    executionStatus,
    checkIsValid,
    isVectorValidationRequired,
    setNewCalculateButtonVisible,
    newCalculateButtonVisible,
    handlePanelResponseData,
    isLoading,
    setIsLoading,
    onAddParameterClick,
    openMinMaxDialog,
    closeMinMaxDialog,
    handleShowHideVectorGenerator,
    showHideVectorGenerator,
    inputMetaData,
    setInputMetaData,
    openConfirmationDialog,
    handleSaveConfirmation,
    openSaveConfirmation,
    setSaveConfirmation,
    showOutputToggle,
    handleApiResponse,
    outputToggle,
    setOutputToggle,
    outputUpdate,
    setOutputUpdate,
    setShowOutputToggle,
    showFormulaDialog,
    setShowFormulaDialog,
    showArresterTable,
    handleArresterTableDialogPopup,
    handleFormulaDialogResults,
    isOtherEquipmentsOrPhVoltageTask,
    displayFormulaDialogWindow,
    requiredVariableDetails,
    nodeStatus,
    onGenerateTableClick,
    setModelData,
    handleArresterTableDialog,
    isInputsHasAnyValidationErrors,
    outputToggleValue,
    loadingOut,
    validateVectorGeneratorFlag,
    loading,
    isViewerRole,
    isFormulaGenerated,
    inputMetaDataDetails,
    hasFormulaErrors,
    setIsDiscard,
    autoBindClickHandler,
    isAssetDialogOpened,
    closeAsset,
    handleOpenDownloadAsset,
    fileCount,
    versionNum,
    setSearchParams,
    taskId,
    isArchivedOrPublished,
    studyResourceGroupId,
    taskName,
    description,
    label,
    disableMMntAddParameterBtn,
    taskInstanceId
  } = useComputingTaskControlPanel(props);

  const dispatch = useDispatch();
  const isVectorGenerated =
    Object.keys(
      inputMetaDataDetails?.vectorGeneratorSource?.[DEFAULTVECTORTABNAME] || {}
    )?.length > 0;

  const statusEqualityCheck = (firstParam, secondParam) => {
    return firstParam === secondParam
  }

  const currentExecutingStatus = (selectedNodeStatus) => {
    return  (selectedNodeStatus === taskExecutionStatus.Initiated) ||
         (selectedNodeStatus === taskExecutionStatus.Queued) ||
        (executionStatus === taskExecutionStatus.Calculating);
  }

  const currentNodeStatus = (currentExecutingStatus(nodeStatus) || statusEqualityCheck(executionStatus, taskExecutionStatus.Failed));
  const isCurrentNodeFailed = statusEqualityCheck(executionStatus, taskExecutionStatus.Failed);
  const isCurrentNodeSuccess = statusEqualityCheck(executionStatus, taskExecutionStatus.Success);
  const matFiles = fileCount?.filter(item => item?.fileName?.endsWith(MAT_FILES));
  const outPutControlPanelLoader = statusEqualityCheck(executionStatus, taskExecutionStatus.Queued) || statusEqualityCheck(executionStatus, taskExecutionStatus.Calculating) || loadingInOut || loadingOut || isLoading || outputUpdate;
  const ifRenderVectorGeneratorButton = isVectorValidationRequired && !MMT_TASKID?.includes(taskId) && !CTL_HARMONICS_TASKID?.includes(taskId) && taskId !== CTL_PRE_PROCESSING_TASKID;

  const useStyles = makeStyles((theme) => ({
    vectorgeneratedStyle: {
      "&:hover": {
        backgroundColor: `${isVectorGenerated
            ? theme.hv.palette.semantic.sema7
            : theme.hv.palette.atmosphere.atmo2
          }`,
      },
      color: `${isVectorGenerated ? theme.hv.palette.accent.acce2 : ""}`,
      margin: "5px",
      backgroundColor: `${isVectorGenerated ? theme.hv.palette.semantic.sema7 : ""}`,
      border: `${validateVectorGeneratorFlag ? `1px solid ${theme.hv.palette.accent.acce3}` :  `1px solid ${theme.hv.palette.accent.acce1}` }`,
      cursor: `${currentExecutingStatus(nodeStatus) || !isVectorValidationRequired ? 'not-allowed' : 'pointer'}`
    },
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
    nodeImage: {
      paddingRight: 5,
    },
    title: {
      display: "flex",
      alignItems: "center",
    },
    expanded: {
      height: "calc(100vh - 111px)",
      "@media (max-width: 900px)":{
        height: "calc(100vh - 159px)",
      },
    },
    nodeTileStyle: {
      fontSize: 14,
      fontWeight: "bold",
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
    taskGroupTitle: {
      paddingBottom: "10px",
      marginRight: "5px"
    },
    taskPopper: {
      display: "flex"
    },
    versionGroup: {
      paddingTop: "10px",
    },
    inputOutputContainer: {
      width: "100%",
      margin: 0,
      overflow: "hidden",
      height: "calc(100% - 50px)",
      display: "flex",
      paddingBottom: "5px",
    },
    inputOutputItem: {
      width: "100%",
      "&:first-child": {
        borderRight: `2px solid  ${theme.hv.palette.atmosphere.atmo3}`,
      },
    },
    inputOutputHeader: {
      display: "flex",
      alignItems: "center",
      borderBottom: `2px solid  ${theme.hv.palette.atmosphere.atmo3}`,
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
      height: "100%",
    },
    loaderMMT: {
      height: "100%",
      marginTop: "70px",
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
      backgroundColor: `${theme.hv.palette.accent.acce2}`,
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
      margin: "0px 10px 0px 10px",
    },
    formulaButtonTextStyles: {
      margin: "5px 10px 0px -5px",
    },
    
    formulaGeneratedStyles: {
      "&:hover": {
        backgroundColor: theme.hv.palette.semantic.sema7,
      },
      color: theme.hv.palette.accent.acce2,
      margin: "5px 10px 0px -5px"
    },
    formulaBtnErrorGeneratedStyles:{
      border: `1px solid ${theme.hv.palette.accent.acce3}`
    },
    expandedWithBanner:{
      height: "calc(100vh - 163px)",
      "@media (max-width: 900px)":{
        height: "calc(100vh - 211px)",
      },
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
    validationErrorStyle:{
        backgroundColor: theme.hv.palette.semantic.sema9,
        "&:hover":{
          backgroundColor: theme.hv.palette.semantic.sema9,
        }
    },
    autoBindButton: {
      margin: "5px 10px 0px 10px",
      border: `1px solid ${theme.hv.palette.accent.acce1}`
    },
    showCTLDownload: {
      display: 'flex',
      color: theme.hv.palette.accent.acce2,
      marginRight: '10px',
      cursor: 'pointer'
    },
    downloadImg: {
      marginRight: '10px'
    },
    fileNumber: {
      color: theme.hv.palette.accent.acce1,
      paddingRight: '10px'
    },
    autoBindText: {
      fontSize:'12px',
      fontWeight:600,
      color: theme.hv.palette.accent.acce1,
      paddingLeft:'5px'
    }
  }));
  const classes = useStyles();
  const { t } = useTranslation();
  const { urlProjectId } = useParams();
  const getPrivilegesData = useSelector((appSlice) => appSlice.appPrivileges);
  const checkEditWorkSpacePriv = checkPrivileges(getPrivilegesData, ROLE_PRIVILEGES.EDIT_WORKSPACE, urlProjectId !== undefined ? parseInt(urlProjectId) : 0);

  const checkNodeStatus = (nodeStatus === taskExecutionStatus.Uninitialized || 
    nodeStatus === taskExecutionStatus.NotSaved ||
    nodeStatus === taskExecutionStatus.PreparationNeeded);

  const checkInputOutputContainerRender = MMT_TASKID?.includes(taskId) &&
    isLoading &&
    executionStatus !== taskExecutionStatus.New &&
    executionStatus === taskExecutionStatus.Uninitialized;

  const showFormulaIcon = () => {
    if(statusEqualityCheck(executionStatus, taskExecutionStatus.Calculating) || currentExecutingStatus(nodeStatus)){
        return  ICONS.FormulaIconDisabled;
    }else if(isFormulaGenerated){
        return ICONS.FORMULAICONEXECUTED
    }else{
        return ICONS.FORMULAICON
    }
  };
  const bannerDisplayed = props.isContextOutdated || props.outdatedPopup ? classes.expandedWithBanner : classes.expanded;

  const renderHarmonicsOutputDataModel = () => {
    return CTL_HARMONICS_TASKID.includes(taskId) ?
      <HarmonicsOutputDataModel
        executionStatus={executionStatus}
        panelToggle={panelToggle}
      />
      : (
        <OutputDataModelTable />
      );
  };

  const renderAutoBindButton = () => {
    return !isPublished && !arresterTaskIdExists(studyResourceGroupId) && !isArchivedOrPublished && !isViewerRole && !isCurrentNodeSuccess && !loadingInOut && !MMT_TASKID?.includes(taskId) && !currentExecutingStatus(nodeStatus) &&
      (
        <HvButton
          id="autobind-btn"
          variant="secondary"
          className={classes.autoBindButton}
          onClick={() => {
            autoBindClickHandler();
          }}
          disabled={currentExecutingStatus(nodeStatus)}
          startIcon={
            <img
              alt=""
              src={
                ICONS.AUTOBIND
              }
            />
          }
        >
          <HvTypography className={classes.autoBindText}>{t("AutoBind")}</HvTypography>
        </HvButton>
      );
  };

  const renderAutoGenerationButton = () => {
    return ifRenderVectorGeneratorButton && !loadingInOut && !loadingOut ?
      (
        <HvButton
          onClick={() => {
            if (
              !currentNodeStatus || isCurrentNodeFailed ||
              !isVectorValidationRequired
            ) {
              handleShowHideVectorGenerator(true);
            }
          }}
          id="vector-generator-btn"
          category="semantic"
          className={classes.vectorgeneratedStyle}
          startIcon={
            isVectorGenerated ? (
              <img alt="" src={ICONS.VECTORGENERATED} />
            ) : (
              <img alt="" src={ICONS.VECTORGENERATOR} />
            )
          }
          aria-label="Play"
        >
          {t("VectorGenerator")}
        </HvButton>
      ) : (
        <></>
      );
  };

  const renderFormulaButton = () => {
    return !loadingInOut &&
      // Commenting showFormulaIcon Formula for automation testing
      // showFormulaIcon &&
      isOtherEquipmentsOrPhVoltageTask && 
      (
        <HvButton
          id="formula-btn"
          onClick={() => displayFormulaDialogWindow()}
          variant="secondary"
          startIcon={
            <img
              alt=""
              src={showFormulaIcon()}
              className={classes.formulaButtonStyle}
            />
          }
          disabled={
            executionStatus ===
            taskExecutionStatus.Calculating ||
            currentExecutingStatus(nodeStatus)
          }
          className={`
            ${isFormulaGenerated && classes.formulaGeneratedStyles
            } 
               ${hasFormulaErrors(inputMetaDataDetails) && classes.formulaBtnErrorGeneratedStyles
            }
               ${!isFormulaGenerated && !hasFormulaErrors(inputMetaDataDetails) && classes.formulaButtonTextStyles
            }`}
        >
          {t("Formulas")}
        </HvButton>
      );
  };

  const renderArresterTableButton = () => {
    return !isArchivedOrPublished && arresterTaskIdExists(studyResourceGroupId) &&
      (
        <HvButton
          variant="secondary"
          startIcon={
            <img
              alt=""
              src={
                executionStatus ===
                  taskExecutionStatus.Success ||
                  currentExecutingStatus(nodeStatus)
                  ? ICONS.TABLE
                  : ICONS.BLUEARRESTERTABLE
              }
              className={classes.tableIcon}
            />
          }
          onClick={() => handleArresterTableDialog()}
          className={classes.arresterTableButton}
          disabled={
            executionStatus === taskExecutionStatus.Success ||
            currentExecutingStatus(nodeStatus)
          }
        >
          {t("ARRESTERTABLE")}
        </HvButton>
      );
  };

  const renderInputOutputContainer = () => {
    return checkInputOutputContainerRender ? (<HvLoading className={classes.loader} />) : 
    (
      <div className={classes.inputOutputContainer}>
        <div className={classes.inputOutputItem}>
          <div className={classes.inputOutputHeader}>
            <img src={ICONS.INPUTICON} alt="tasknode" />
            <HvTypography>{t("Inputs")}</HvTypography>
            <div className={classes.calculateAlign}>
              { renderAutoBindButton() }
              { renderAutoGenerationButton() }
              { renderFormulaButton() }
              { renderArresterTableButton() }
            </div>
          </div>
          <div
            className={classes.inputOutputContent}
          >
            {!loadingInOut && !isLoading ? (
              <DataModelTable
                executionStatus={executionStatus}
                displayFormulaDialogWindow={displayFormulaDialogWindow}
              />
            ) : (
              <HvLoading className={classes.loader} />
            )}
          </div>
        </div>
        <div className={classes.inputOutputItem}>
          <div className={classes.inputOutputHeader}>
            <img src={ICONS.OUTPUTICON} alt="tasknode" />
            <HvTypography>{t("Outputs")}</HvTypography>
            <div className={classes.calculateAlign}>
              {
                CTL_HARMONICS_TASKID.includes(taskId) && nodeStatus === taskExecutionStatus.Success && (
                  <>
                    <span className={classes.fileNumber}>{matFiles?.length} files</span>

                    <div className={classes.showCTLDownload} onClick={() => handleOpenDownloadAsset()}>
                      <img className={classes.downloadImg} src={ICONS.DOWNLOADBLUE} />
                      {t("DownloadAssets")}
                    </div>
                  </>
                )
              }
              {showOutputToggle &&
                !(CTL_HARMONICS_TASKID.includes(taskId)) && (
                  <div className={classes.outputToggle}>
                    <HvSwitch
                      onChange={(e) => {
                        setOutputUpdate(true);
                        dispatch(updateToggleView(!outputToggleValue));
                        setTimeout(() => {
                          setOutputUpdate(false);
                        }, 10);
                      }}
                      checked={outputToggleValue}
                    />
                    <HvTypography className={classes.switchStyle}>
                      {t("PreviousOutput")}
                    </HvTypography>
                  </div>
                )}
            </div>
          </div>
          <div className={classes.inputOutputContent}>
            {outPutControlPanelLoader ? (
              <HvLoading className={classes.loader} />
            ) : renderHarmonicsOutputDataModel()}
          </div>
        </div>
      </div>
    );
  };
  return (
    <>
      {taskInstanceId && displayPanel && (
        <HvPanel
          width="100%"
          classes={{
            root: classes.panelRoot,
          }}
          className={panelToggle ? bannerDisplayed : ""}
        >
          <div
            className={
              statusEqualityCheck(executionStatus, taskExecutionStatus.Success) && !loadingInOut
                ? classes.executionStatusBorder
                : ""
            }
          ></div>
          <HvContainer className={classes.panelHeader}>
            <div className={classes.title}>
              <img
                className={classes.nodeImage}
                src={ICONS.TASKNODE}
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
                  variant="highlightText"
                  className={classes.taskGroupTitle}
                >
                  {t("DerivedFrom")}: {taskName} {t("v")}{versionNum?.task?.ts_version}
                </HvTypography>
                <HvTypography variant="normalText">
                  {description}
                </HvTypography>
                <HvTypography
                  className={classes.versionGroup}
                >
                  {(versionNum?.task?.gs_version != "1.0.0") ?
                    <HvTypography variant="placeholderText">
                      {t("GridStarRevision")} {versionNum?.task?.gs_version}
                    </HvTypography> : ""
                  }
                </HvTypography>
              </Popper>
            </div>
            <div className={classes.calculateAlign}>
              <>
                {!loadingInOut && !isLoading &&
                  (isInputsHasAnyValidationErrors ||
                    validateVectorGeneratorFlag ||
                    hasFormulaErrors(inputMetaDataDetails)) ? (
                  <HvButton id="warning" category="semantic" className={classes.validationErrorStyle}>
                    <Fail />
                    <HvTypography>
                      {t("ValidationError")}
                    </HvTypography>
                  </HvButton>
                ) : (
                  ""
                )}
                {checkEditWorkSpacePriv &&
                  !isArchivedOrPublished &&
                  !loadingInOut && !isLoading &&
                  executionStatus === DRAFT_NODE && (
                    <HvButton
                      id={"discard-draft-btn"}
                      className={classes.discardBtn}
                      category="semantic"
                      onClick={() => {
                        handleDraftBtnClick();
                        if (outputToggle) {
                          setOutputToggle(false);
                        }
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
                    setConfirmationMsg={setConfirmationDialog}
                    messageId={t("DiscardDraftWarningMsg")}
                  />
                )}
                {taskId ===
                  MCPCREEPAGE_ASYMMETRICAL_TASKID ||
                  MCPCREEPAGE_SYMMETRICAL_TASKIDS.includes(taskId) ? (
                  <HvButton
                    onClick={() => handleCreepageVoltageSLD()}
                    variant="secondary"
                  >
                    {t("creepageVoltageSLD")}
                  </HvButton>
                ) : (
                  ""
                )}
                {!isArchivedOrPublished &&
                  !loadingInOut && !isLoading &&
                  checkEditWorkSpacePriv && (
                    <SaveDraftView
                      handleSaveClick={props.handleSaveClick}
                      setOutputToggle={setOutputToggle}
                      outputToggle={outputToggle}
                      handleSaveDraftResponse={handleApiResponse}
                      setIsDiscard={setIsDiscard}
                    ></SaveDraftView>
                  )}
                {!loadingInOut && !isLoading && (
                  <CalculateButton
                    setOutputToggle={setOutputToggle}
                    setShowOutputToggle={setShowOutputToggle}
                    checkIsValid={checkIsValid}
                    handleSaveClick={props.handleSaveClick}
                    modelData={modelData}
                    executionStatus={executionStatus}
                    newCalculateButtonVisible={newCalculateButtonVisible}
                    setNewCalculateButtonVisible={setNewCalculateButtonVisible}
                    handlePanelResponseData={handlePanelResponseData}
                    setIsLoading={setIsLoading}
                    hasFormulaErrors={hasFormulaErrors(inputMetaDataDetails)}
                  />
                )}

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
              </>
            </div>
          </HvContainer>
          {(arresterTaskIdExists(studyResourceGroupId) || MMT_TASKID?.includes(taskId)) &&
            !isLoading && checkNodeStatus ? (
            <div
              className={`${classes.buttonsWrapper} ${panelToggle ? classes.buttonsHeight : classes.buttonsCenter
                }`}
            >
              {(MMT_TASKID?.includes(taskId) || modelData?.input === null) && (
                <>
                  <img
                    alt=""
                    src={ICONS.ATTHERATE}
                    className={classes.iconStyle}
                  />
                  <HvButton
                    category="ghost"
                    disabled={
                      !disableMMntAddParameterBtn?.length ||
                      isArchivedOrPublished ||
                      isViewerRole ||
                      !checkEditWorkSpacePriv
                    }
                    onClick={() => onAddParameterClick()}
                    startIcon={<Add />}
                    className={classes.buttonsGroup}
                    id="MMnT-add-parameter"
                  >
                    {t("AddParameters")}
                  </HvButton>
                </>
              )}
              {arresterTaskIdExists(studyResourceGroupId)
                && (
                  <>
                    <img alt="" src={ICONS.TABLE} className={classes.iconStyle} />
                    <HvButton
                      id="generate-table-btn"
                      category="secondary"
                      disabled={
                        isArchivedOrPublished || !checkEditWorkSpacePriv
                      }
                      onClick={() => onGenerateTableClick()}
                      classes={{ secondary: classes.generateTable }}
                      startIcon={
                        <span className={classes.tableIcon}>
                          <img
                            alt=""
                            src={
                              isArchivedOrPublished
                                ? ICONS.TABLE
                                : ICONS.BLUEARRESTERTABLE
                            }
                          />
                        </span>
                      }
                    >
                      {t("GenerateTable")}
                    </HvButton>
                  </>
                )}
              {!disableMMntAddParameterBtn?.length && (
                <HvTypography variant="placeholderText">
                  {t("NoTaskAvailableOnCanvas")}
                </HvTypography>
              )}
            </div>
          ) : renderInputOutputContainer()}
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
      {openMinMaxDialog && (
        <MinMaxDialogView
          open={openMinMaxDialog}
          closeDialog={closeMinMaxDialog}
          handleApiResponse={handleApiResponse}
          setIsLoading={setIsLoading}
          handleSaveClick={props.handleSaveClick}
        />
      )}

      {showHideVectorGenerator && (
        <VectorGeneratorView
          modelData={modelData}
          handleShowHideVectorGenerator={handleShowHideVectorGenerator}
          setVectorResults={handleVectorResults}
          setInputMetaData={setInputMetaData}
          inputMetaData={inputMetaData}
          setSearchParams={setSearchParams}
          executionStatus={executionStatus}
        ></VectorGeneratorView>
      )}
      {showFormulaDialog && (
        <FormulasDialog
          setShowFormulaDialog={setShowFormulaDialog}
          showFormulaDialog={showFormulaDialog}
          inputMetaData={inputMetaData}
          modelData={modelData}
          currentNodeStatus={executionStatus}
          setFormulaDialogResults={handleFormulaDialogResults}
          requiredVariableDetails={requiredVariableDetails}
          
        />
      )}
      {creepageVoltageSLD && (
        <CreepageVoltageView
          handleCloseCreepageVoltageSLD={handleCloseCreepageVoltageSLD}
        ></CreepageVoltageView>
      )}
      {showArresterTable && (
        <ArresterTable
          setSearchParams={setSearchParams}
          showArresterTable={showArresterTable}
          handleArresterTableDialogPopup={handleArresterTableDialogPopup}
          setInputMetaData={setInputMetaData}
          inputMetaData={inputMetaData}
          modelData={modelData}
          setModelData={setModelData}
          isLoading={loading}
        />
      )}
      {isAssetDialogOpened && (
        <DownloadAssetDialog
          openDialog={isAssetDialogOpened}
          closeDialog={closeAsset}
        />
      )}
      <AutoBindView />       
    </>
  );
}
ComputingTaskControlPanelView.propTypes = {
  isAliasNameUnique: PropTypes.func,
  taskId : PropTypes.number,
  isContextOutdated : PropTypes.bool,
  outdatedPopup: PropTypes.bool
};
ComputingTaskControlPanelView.defaultProps = {
  isProjectArchived: false,
};

export default React.memo(ComputingTaskControlPanelView);
