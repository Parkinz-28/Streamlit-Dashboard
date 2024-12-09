import React from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import Popper from "@mui/material/Popper";
import {
  HvTypography,
  HvButton,
  HvContainer,
  HvPanel,
  HvTooltip,
  HvLoading,
  HvSwitch,
  theme,
} from "@hitachivantara/uikit-react-core";
import {
  Close,
  Info,
  Fail
} from "@hitachivantara/uikit-react-icons";

import { ICONS } from "@assets/icons/icons";
import {
  MCPCREEPAGE_ASYMMETRICAL_TASKIDS,
  MCPCREEPAGE_SYMMETRICAL_TASKIDS,
  MMT_TASKID,
  DEFAULTVECTORTABNAME,
  ROLE_PRIVILEGES,
  CTL_HARMONICS_TASKID,
  CTL_PRE_PROCESSING_TASKID,
  HARMONICS_FILE_EXT,
  DRAFT_NODE,
  INDEX_MATCH
} from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import { checkPrivileges } from "@core/utilities/privileges";
import { arresterTaskIdExists } from "@core/utilities/arresterTableUtilities";

import { MinMaxDialogView } from "@components";
import DataModelTable from "@components/dataModel/DataModelTable";
import OutputDataModelTable from "@components/dataModel/OutputDataModelTable";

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
import MmntArresterInitialButton from "./MmntArresterInitialButton";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { css } from "@emotion/css";
import AddSourceButtonView from "../fileControlPanel/components/AddSourceButtonView";
import FileInputOutputContainer from "../fileControlPanel/components/FileInputOutputContainer";

function ComputingTaskControlPanelView(props) {
  const {
    isPublished,
    handleCloseCreepageVoltageSLD,
    creepageVoltageSLD,
    handleCreepageVoltageSLD,
    onDiscardDraftClick,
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
    isLoading,
    setIsLoading,
    onAddParameterClick,
    openMinMaxDialog,
    closeMinMaxDialog,
    handleShowHideVectorGenerator,
    showHideVectorGenerator,
    inputMetaData,
    setInputMetaData,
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
    taskInstanceId,
    outdatedPopup,
    isCanvasLocked,
    nodeIcons,
    additionalConfigurationDetails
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
  const matFiles = fileCount?.filter(item => HARMONICS_FILE_EXT.some(extension => item?.fileName?.endsWith(extension)));
  const outPutControlPanelLoader = statusEqualityCheck(executionStatus, taskExecutionStatus.Queued) || statusEqualityCheck(executionStatus, taskExecutionStatus.Calculating) || loadingInOut || loadingOut || isLoading || outputUpdate;
  const ifRenderVectorGeneratorButton = isVectorValidationRequired && !MMT_TASKID?.includes(taskId) && !CTL_HARMONICS_TASKID?.includes(taskId) && taskId !== CTL_PRE_PROCESSING_TASKID;
  const isAutoBindButtonVisible =
        !isPublished &&
        !arresterTaskIdExists(studyResourceGroupId) &&
        !isArchivedOrPublished &&
        !isViewerRole &&
        !isCurrentNodeSuccess &&
        !loadingInOut &&
        !MMT_TASKID?.includes(taskId) &&
        !currentExecutingStatus(nodeStatus) &&
        !newCalculateButtonVisible;

  const isValidateVectorGeneratorFlag = `1px solid ${theme.colors.brand}`
  const isNotvalidateVectorGeneratorFlag = `1px solid ${theme.colors.secondary}`
  const styles = {
    vectorgeneratedStyle: css({
      "&:hover": {
        backgroundColor: `${isVectorGenerated
            ? theme.colors.neutral_20
            : theme.colors.atmo2
          }`,
      },
      color: `${isVectorGenerated ? theme.colors.primary : ""}`,
      margin: "5px",
      backgroundColor: `${isVectorGenerated ? theme.colors.neutral_20 : ""}`,
      border: `${validateVectorGeneratorFlag ? isValidateVectorGeneratorFlag :  isNotvalidateVectorGeneratorFlag }`,
      cursor: `${currentExecutingStatus(nodeStatus) || !isVectorValidationRequired ? 'not-allowed' : 'pointer'}`
    }),
    panelRoot: css({
      position: "fixed",
      bottom: 0,
      height: "calc(100% / 2.5)",
      padding: 0,
      margin: "8px 0px 0px 0px",
      borderTopLeftRadius: 4,
      borderTopRightRadius: 4,
      width: "100%",
    }),
    panelHeader: css({
      display: "flex",
      borderBottom: `2px solid ${theme.colors.atmo3}`,
      padding: "5px !important",
      maxWidth: "100%",
    }),
    nodeImage: css({
      paddingRight: 5,
    }),
    title: css({
      display: "flex",
      alignItems: "center",
    }),
    expanded: css({
      height: "calc(100vh - 109px)",
      "@media (max-width: 900px)":{
        height: "calc(100vh - 159px)",
      },
    }),
    nodeTileStyle: css({
      fontSize: 14,
      fontWeight: "bold",
    }),
    alignRight: css({
      marginLeft: "auto",
    }),
    popperStyle: css({
      boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
      padding: 15,
      borderRadius: 4,
      width: 255,
      backgroundColor: theme.colors.atmo1,
    }),
    taskGroupTitle: css({
      paddingBottom: "10px",
      marginRight: "5px"
    }),
    versionGroup: css({
      paddingTop: "10px",
    }),
    inputOutputContainer: css({
      width: "100%",
      margin: 0,
      overflow: "hidden",
      height: "calc(100% - 50px)",
      display: "flex",
      paddingBottom: "5px",
    }),
    inputOutputItem: css({
      width: "100%",
      "&:first-child": {
        borderRight: `2px solid  ${theme.colors.atmo3}`,
      },
    }),
    inputOutputHeader: css({
      display: "flex",
      alignItems: "center",
      borderBottom: `2px solid  ${theme.colors.atmo3}`,
      height: "46px",
      padding: "0 5px",
    }),
    inputOutputContent: css({
      overflow: "auto",
      height: "calc(100% - 34px)",
    }),
    loader: css({
      height: "100%",
    }),
    calculateAlign: css({
      marginLeft: "auto",
      display: "flex",
      gap : "8px" ,
      marginRight:"16px"
    }),
    executionStatusBorder: css({
      backgroundColor: theme.colors.primary,
      height: 3,
    }),
    switchStyle: css({
      margin: "0px 10px",
      paddingTop: "8px",
    }),
    outputToggle: css({
      marginLeft: "auto",
      display: "flex",
    }),
    formulaButtonStyle: css({
      margin: "0px 10px 0px 10px",
    }),
    formulaButtonTextStyles: css({
      margin: "5px 10px 0px -5px",
    }),

    formulaGeneratedStyles: css({
      "&:hover": {
        backgroundColor: theme.colors.neutral_20,
      },
      color: theme.colors.primary,
      margin: "5px 10px 0px -5px"
    }),
    formulaBtnErrorGeneratedStyles:css({
      border: `1px solid ${theme.colors.brand}`
    }),
    expandedWithBanner:css({
      height: "calc(100vh - 163px)",
      "@media (max-width: 900px)":{
        height: "calc(100vh - 211px)",
      },
    }),
    generateTable: css({
      border: `1px solid ${theme.colors.primary}`,
      borderRadius: 2,
      color: theme.colors.primary,
      "&:hover": {
        border: `1px solid ${theme.colors.primary}`,
        borderRadius: 2,
      },
    }),
    tableIcon: css({
      marginLeft: 8,
      marginRight: 8,
    }),
    discardBtn: css({
      "&:hover": {
        backgroundColor: theme.colors.atmo2,
      },
    }),
    arresterTableButton: css({
      "&:hover": {
        backgroundColor: theme.colors.neutral_20,
      },
      color: theme.colors.primary,
      margin: "5px",
      backgroundColor: theme.colors.neutral_20,
    }),
    validationErrorStyle:css({
        backgroundColor: theme.colors.negative_20,
        "&:hover":{
          backgroundColor: theme.colors.negative_20,
        },
        marginRight: "7px"
    }),
    autoBindButton: css({
      margin: "5px 10px 0px 10px",
      border: `1px solid ${theme.colors.secondary}`
    }),
    showCTLDownload: css({
      display: 'flex',
      color: theme.colors.primary,
      marginRight: '10px',
      cursor: 'pointer'
    }),
    downloadImg: css({
      marginRight: '10px'
    }),
    fileNumber: css({
      color: theme.colors.secondary,
      paddingRight: '10px'
    }),
    autoBindText: css({
      fontSize:'12px',
      fontWeight:600,
      color: theme.colors.secondary,
      paddingLeft:'5px'
    }) , 
    leftPanelHeader : css({
      display : "flex" , 
      alignItems : "center" , 
      gap: "8px"
   }) ,
   toggleStyle : css({
    "& .HvBaseSwitch-switch":{
      overflow :"unset"
    }
   })

  };
  const classes = styles;
  const { t } = useTranslation();
  const { urlProjectId } = useParams();
  const getPrivilegesData = useSelector((appSlice) => appSlice.appPrivileges);
  const checkEditWorkSpacePriv = checkPrivileges(getPrivilegesData, ROLE_PRIVILEGES.EDIT_WORKSPACE, urlProjectId !== undefined ? parseInt(urlProjectId) : 0);

  const checkNodeStatus = (nodeStatus === taskExecutionStatus.Uninitialized ||
    nodeStatus === taskExecutionStatus.NotSaved ||
    nodeStatus === taskExecutionStatus.PreparationNeeded);

  const checkCalculatingStatus = (nodeStatus === taskExecutionStatus.Initiated ||
    nodeStatus === taskExecutionStatus.Queued ||
    nodeStatus === taskExecutionStatus.Calculating ||
    nodeStatus === taskExecutionStatus.Success
  )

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
  const bannerDisplayed = isCanvasLocked || outdatedPopup ? classes.expandedWithBanner : classes.expanded;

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
    return isAutoBindButtonVisible &&
      (
        <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility} andAccess={currentExecutingStatus(nodeStatus)}
          id="autobind-btn"
          variant="secondarySubtle"
          className={classes.autoBindButton}
          onClick={() => {
            autoBindClickHandler();
          }}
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
        </HvButtonWrapper>
      );
  };

  const renderAutoGenerationButton = () => {
    return ifRenderVectorGeneratorButton && !loadingInOut && !loadingOut ?
      (
        <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility} andAccess={currentExecutingStatus(nodeStatus)}
          onClick={() => {
            if (
              !currentNodeStatus || isCurrentNodeFailed ||
              !isVectorValidationRequired
            ) {
              handleShowHideVectorGenerator(true);
            }
          }}
          id="vector-generator-btn"
          variant="semantic"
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
        </HvButtonWrapper>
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
        <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility} andAccess={executionStatus === taskExecutionStatus.Calculating || currentExecutingStatus(nodeStatus)}
          id="formula-btn"
          onClick={() => displayFormulaDialogWindow()}
          variant="secondaryGhost"
          startIcon={
            <img
              alt=""
              src={showFormulaIcon()}
              className={classes.formulaButtonStyle}
            />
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
        </HvButtonWrapper>
      );
  };

  const renderArresterTableButton = () => {
    return !isArchivedOrPublished && arresterTaskIdExists(studyResourceGroupId) &&
      (
        <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility} andAccess={executionStatus === taskExecutionStatus.Success || currentExecutingStatus(nodeStatus)}
          variant="secondarySubtle"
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
        >
          {t("ARRESTERTABLE")}
        </HvButtonWrapper>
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

                    <div id="DownloadAssetsBtn" className={classes.showCTLDownload} onClick={() => handleOpenDownloadAsset()}>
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
                      className={classes.toggleStyle}
                      onChange={(e) => {
                        setOutputUpdate(true);
                        dispatch(updateToggleView(!outputToggleValue));
                        setTimeout(() => {
                          setOutputUpdate(false);
                        }, 10);
                      }}
                      checked={outputToggleValue}
                    />
                    <HvTypography id="PreviousOutput" className={classes.switchStyle}>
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

  const renderControlPanelContent = () => {
    if ((arresterTaskIdExists(studyResourceGroupId) || MMT_TASKID?.includes(taskId) || additionalConfigurationDetails?.ControlPanelType === INDEX_MATCH) && !isLoading && checkNodeStatus ) {
      return (
        <MmntArresterInitialButton
          panelToggle={panelToggle}
          modelData={modelData}
          onAddParameterClick={onAddParameterClick}
          onGenerateTableClick={onGenerateTableClick}
        />
      )
    } else if (additionalConfigurationDetails?.IsFileProcessor) {
      return nodeStatus === taskExecutionStatus.Uninitialized ? 
      (<AddSourceButtonView />) : 
      (<FileInputOutputContainer />)
    } else {
      return renderInputOutputContainer()
    }
  };

  /**
   * This is the method to get the node icon name for the control panel
   * @returns string
   */
  const getNodeIcon = () => {
    switch(nodeIcons){
      case "MERGERCUSTOM":
        return ICONS.MERGERCUSTOM;
      case "COLLECTORCUSTOM":
        return ICONS.COLLECTORCUSTOM;
      default:
        return ICONS.TASKNODE
    };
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
                src={getNodeIcon()}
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
                  {t("DerivedFrom")}: {taskName} {t("v")}{versionNum?.ts_version}
                </HvTypography>
                <HvTypography variant="body">
                  {description}
                </HvTypography>
                <HvTypography
                  className={classes.versionGroup}
                >
                  {(versionNum?.gs_version != "1.0.0") ?
                    <HvTypography variant="placeholderText">
                      {t("GridStarRevision")} {versionNum?.gs_version}
                    </HvTypography> : ""
                  }
                </HvTypography>
              </Popper>
            </div>
            <div className={classes.calculateAlign}>
              <>
                <div className ={classes.leftPanelHeader} >
                {!loadingInOut && !isLoading &&
                  (isInputsHasAnyValidationErrors ||
                    validateVectorGeneratorFlag ||
                    hasFormulaErrors(inputMetaDataDetails)) ? (
                  <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility} id="warning" variant="semantic" className={classes.validationErrorStyle}>
                    <Fail />
                    <HvTypography>
                      {t("ValidationError")}
                    </HvTypography>
                  </HvButtonWrapper>
                ) : (
                  ""
                )}
                </div>
                <div className ={classes.leftPanelHeader} > 
                {checkEditWorkSpacePriv &&
                  !isArchivedOrPublished &&
                  !loadingInOut && !isLoading &&
                  executionStatus === DRAFT_NODE && !checkCalculatingStatus && (
                    <HvButtonWrapper {...AccessData.controlPanelDiscardDraftBtn}
                      id={"discard-draft-btn"}
                      className={classes.discardBtn}
                      variant="semantic"
                      onClick={() => {
                        onDiscardDraftClick();
                        if (outputToggle) {
                          setOutputToggle(false);
                        }
                      }}
                    >
                      <Close size="XS" />
                      <HvTypography
                        id={"discard-draft-btn-text"}
                        variant="label"
                        className=""
                      >
                        {t("DiscardDraft")}
                      </HvTypography>
                    </HvButtonWrapper>
                  )}
                {MCPCREEPAGE_ASYMMETRICAL_TASKIDS.includes(taskId) ||
                  MCPCREEPAGE_SYMMETRICAL_TASKIDS.includes(taskId) ? (
                  <HvButton
                    onClick={() => handleCreepageVoltageSLD()}
                    variant="secondaryGhost"
                    id="creepageVoltageSLDBtn"
                  >
                    {t("creepageVoltageSLD")}
                  </HvButton>
                ) : (
                  ""
                )}
                {!isArchivedOrPublished &&
                  !loadingInOut && !isLoading &&
                  checkEditWorkSpacePriv && !checkCalculatingStatus && (
                    <SaveDraftView
                      setOutputToggle={setOutputToggle}
                      outputToggle={outputToggle}
                      handleSaveDraftResponse={handleApiResponse}
                      setIsDiscard={setIsDiscard}
                      checkIsValid={checkIsValid}
                    />
                  )}
                {!loadingInOut && !isLoading && (
                  <CalculateButton
                    setOutputToggle={setOutputToggle}
                    setShowOutputToggle={setShowOutputToggle}
                    checkIsValid={checkIsValid}
                    modelData={modelData}
                    executionStatus={executionStatus}
                    newCalculateButtonVisible={newCalculateButtonVisible}
                    setNewCalculateButtonVisible={setNewCalculateButtonVisible}
                    setIsLoading={setIsLoading}
                    hasFormulaErrors={hasFormulaErrors(inputMetaDataDetails)}
                  />
                )}
                </div>
                <div className ={classes.leftPanelHeader}>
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
              </>
            </div>
          </HvContainer>
          {renderControlPanelContent()}
        </HvPanel>
      )}
      {openMinMaxDialog && (
        <MinMaxDialogView
          open={openMinMaxDialog}
          closeDialog={closeMinMaxDialog}
          handleApiResponse={handleApiResponse}
          setIsLoading={setIsLoading}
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

    </>
  );
}
ComputingTaskControlPanelView.propTypes = {
  taskId : PropTypes.number
};
ComputingTaskControlPanelView.defaultProps = {
  isProjectArchived: false,
};

export default React.memo(ComputingTaskControlPanelView);
