import React from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import {
  HvInput,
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
  Fail,
  Delete,
  List,
  CompletedStep
} from "@hitachivantara/uikit-react-icons";

import { ICONS } from "@assets/icons/icons";
import {
  DEFAULTVECTORTABNAME,
  ROLE_PRIVILEGES,
  HARMONICS_FILE_EXT,
  DRAFT_NODE
} from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import { checkPrivileges } from "@core/utilities/privileges";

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
import { defaultAppStyles } from "@core/themes/defaultAppStyles";

function ComputingTaskControlPanelView(props) {
  const {
    handleCloseCreepageVoltageSLD,
    creepageVoltageSLD,
    handleCreepageVoltageSLD,
    onDiscardDraftClick,
    handleVectorResults,
    modelData,
    panelToggle,
    displayPanel,
    handlePanelClose,
    handleExpandPanel,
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
    showFormulaDialog,
    setShowFormulaDialog,
    showArresterTable,
    handleArresterTableDialogPopup,
    handleFormulaDialogResults,
    displayFormulaDialogWindow,
    nodeStatus,
    onGenerateTableClick,
    setModelData,
    handleArresterTableDialog,
    isInputsHasAnyValidationErrors,
    outputToggleValue,
    loadingOut,
    validateVectorGeneratorFlag,
    loading,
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
    taskName,
    description,
    label,
    taskInstanceId,
    isCanvasLocked,
    nodeIcons,
    additionalConfigurationDetails,
    outputSearchText,
    inputSearchText,
    setInputSearchText,
    setOutputSearchText,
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
  const ifRenderVectorGeneratorButton =additionalConfigurationDetails?.isVectorGeneratorRequired;
  const isSearchParamRequired = !additionalConfigurationDetails?.isSearchParmetersNotRequired
  const isAutoBindButtonVisible =
        !additionalConfigurationDetails?.autoBindingNotSupported &&
        !isCanvasLocked &&
        !isCurrentNodeSuccess &&
        !loadingInOut &&
        !currentExecutingStatus(nodeStatus) &&
        !newCalculateButtonVisible;
  const isNonCalculatableTask = additionalConfigurationDetails?.isNonCalculatableTask;
  const isValidateVectorGeneratorFlag = `1px solid ${theme.colors.brand}`
  const styles = {
    vectorgeneratedStyle: css({
      margin: "0px 8px 0px 0px",
      backgroundColor: `${isVectorGenerated ? theme.colors.neutral_20 : ""}`,
      border: `${validateVectorGeneratorFlag ? isValidateVectorGeneratorFlag :  "" }`,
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
      height: "50px",
      justifyContent: "space-between",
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
      height: "calc(100vh - 130px)",
      "@media (max-width: 959px)":{
        height: "calc(100vh - 179px)",
      },
    }),
    nodeTileStyle: css({
      fontSize: 14,
      fontWeight: "bold",
    }),
    alignRight: css({
      marginLeft: "auto",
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
      height: "100%",
      width: "100%",
      "&:first-child": {
        borderRight: `2px solid  ${theme.colors.atmo3}`,
      },
    }),
    inputOutputHeader: css({
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      borderBottom: `2px solid  ${theme.colors.atmo3}`,
      height: "46px",
      padding: "0 5px",
    }),
    inputOutputContent: css({
      overflow: "auto",
      height: "calc(100% - 46px)",
    }),
    loader: css({
      height: "100%",
    }),
    calculateAlign: css({
      marginLeft: "auto",
      display: "flex",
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
      margin: "0px 0px 0px 10px",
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
   }),
   searchbuttonMarginn: css({
    margin: "0px 5px",
    "& .HvBaseInput-inputRoot": {
      position: "relative",
      height: "32px",
    },
  }),
  inputOutputText: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }),
  inputOutputSearch: css({
    alignItems: "center",
    justifyContent: "center",
    display: "flex",
  }),

  };
  const appStyles = defaultAppStyles;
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

  const checkInputOutputContainerRender =
    isLoading &&
    executionStatus !== taskExecutionStatus.New &&
    executionStatus === taskExecutionStatus.Uninitialized;

  //condition to display the edit parameter button
  //INFO: for temporary purpose we are using the isAddParameterButton flag but in next story need to new flag which come from the backend
  const isEditParameterBtnVisible = additionalConfigurationDetails?.isAddParameterButton && (nodeStatus === taskExecutionStatus.Draft || nodeStatus === taskExecutionStatus.Failed);

  const showFormulaIcon = () => {
    if(statusEqualityCheck(executionStatus, taskExecutionStatus.Calculating) || currentExecutingStatus(nodeStatus)){
        return  ICONS.FormulaIconDisabled;
    }else if(isFormulaGenerated){
        return ICONS.FORMULAICONEXECUTED
    }else{
        return ICONS.FORMULAICON
    }
  };
  const bannerDisplayed = isCanvasLocked ? classes.expandedWithBanner : classes.expanded;

  const renderHarmonicsOutputDataModel = () => {
    return additionalConfigurationDetails?.IsFileProducer ?
      <HarmonicsOutputDataModel
        executionStatus={executionStatus}
        panelToggle={panelToggle}
      />
      : (
        <OutputDataModelTable outputSearchText={outputSearchText} />
      );
  };
  
  const renderAutoBindButton = () => {
    return isAutoBindButtonVisible &&
      (
        <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility} andAccess={currentExecutingStatus(nodeStatus)}
          id="autobind-btn"
          variant="secondaryGhost"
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
          {t("AutoBind")}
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
          variant={isVectorGenerated? "primaryGhost":"secondaryGhost"}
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
      additionalConfigurationDetails?.isFormulasRequired &&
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
    return !isCanvasLocked && !!additionalConfigurationDetails?.arresterConfiguration &&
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
      <div className={`${classes.inputOutputContainer} ${isNonCalculatableTask ? classes.nonCalculatableTaskInputContainer : ""}`}>
        <div className={`${classes.inputOutputItem} ${isNonCalculatableTask ? classes.nonCalculatableTaskInputItem : ""}`}>
          <div className={classes.inputOutputHeader}>
          <div className={classes.inputOutputText}>
            <img src={ICONS.INPUTICON} alt="tasknode" />
            <HvTypography>{t("Inputs")}</HvTypography>
          </div>
          <div className={classes.inputOutputSearch}>
            {isSearchParamRequired && <HvInput
              id="in-inputsearch"
              type="search"
              value={inputSearchText}
              placeholder={t("Search")}
              onChange={(e) => {
                setInputSearchText(e.target.value || "");
              }}
              inputProps={{ autoComplete: "off" }}
              className={`${appStyles.inputDefaultStyle} ${classes.searchbuttonMarginn}`}/>}
            <div className={classes.calculateAlign}>
              { renderAutoBindButton() }
              { renderAutoGenerationButton() }
              { renderFormulaButton() }
              { renderArresterTableButton() }
            </div>
          </div>
          </div>
          <div
            className={classes.inputOutputContent}
          >
            {!loadingInOut && !isLoading ? (
              <DataModelTable
                displayFormulaDialogWindow={displayFormulaDialogWindow}
                inputSearchText={inputSearchText}
              />
            ) : (
              <HvLoading className={classes.loader} />
            )}
          </div>
        </div>
        {!isNonCalculatableTask && (<div className={classes.inputOutputItem}>
          <div className={classes.inputOutputHeader}>
            <div className={classes.inputOutputText}>
              <img src={ICONS.OUTPUTICON} alt="tasknode" />
            <HvTypography>{t("Outputs")}</HvTypography>
            </div>
            <div className={classes.inputOutputSearch}>
              {isSearchParamRequired && <HvInput
                id="in-outputsearch"
                type="search"
                value={outputSearchText}
                placeholder={t("Search")}
                onChange={(e) => {
                  setOutputSearchText(e.target.value || "");
                }}
                inputProps={{ autoComplete: "off" }}
                className={`${appStyles.inputDefaultStyle} 
                   ${classes.searchbuttonMarginn}`}
              /> }

              <div className={classes.calculateAlign}>
              {
                additionalConfigurationDetails?.IsFileProducer && (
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
                !(additionalConfigurationDetails?.IsFileProducer) && (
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
          </div>
          <div className={classes.inputOutputContent}>
            {outPutControlPanelLoader ? (
              <HvLoading className={classes.loader} />
            ) : ( renderHarmonicsOutputDataModel() )}
          </div>
        </div>)}
      </div>
    );
  };

  const renderControlPanelContent = () => {
    if ((!!additionalConfigurationDetails?.arresterConfiguration  || additionalConfigurationDetails?.isAddParameterButton ) && !isLoading && checkNodeStatus ) {
      return (
        <MmntArresterInitialButton
          panelToggle={panelToggle}
          modelData={modelData}
          onAddParameterClick={onAddParameterClick}
          onGenerateTableClick={onGenerateTableClick}
        />
      )
    } else if (additionalConfigurationDetails?.IsFileProcessor) {
      return (
        <AddSourceButtonView />
      )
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
              <HvTooltip title={
                <div>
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
                </div>}
                placement='bottom'
              >
                <Info />
              </HvTooltip>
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
                  !isCanvasLocked &&
                  !loadingInOut && !isLoading &&
                  executionStatus === DRAFT_NODE && !checkCalculatingStatus && (
                    <HvButtonWrapper {...AccessData.controlPanelDiscardDraftBtn}
                      id={"discard-draft-btn"}
                      variant="secondaryGhost"
                      onClick={() => {
                        onDiscardDraftClick();
                        if (outputToggle) {
                          setOutputToggle(false);
                        }
                      }}
                      startIcon={<Delete size="S" />}
                    >
                      <HvTypography
                        id={"discard-draft-btn-text"}
                        variant="label"
                        className=""
                      >
                        {t("DiscardDraft")}
                      </HvTypography>
                    </HvButtonWrapper>
                  )}
                    {checkEditWorkSpacePriv &&
                  !isCanvasLocked &&
                  !loadingInOut && !isLoading &&
                   !checkCalculatingStatus &&
                      isEditParameterBtnVisible && (
                        <HvButtonWrapper
                          {...AccessData.inputPanelAccess}
                          accessType={AccessType.enablement}
                          id="edit-parameter-button"
                          variant="semantic"
                          startIcon={<List />}
                          aria-label="Edit Parameter"
                        >
                          {t("EditParameter")}
                        </HvButtonWrapper>
                    )}
                {additionalConfigurationDetails?.imagePopup ? (
                  <HvButton
                    onClick={() => handleCreepageVoltageSLD()}
                    variant="secondaryGhost"
                    id="creepageVoltageSLDBtn"
                  >
                    {additionalConfigurationDetails?.imagePopup?.buttonName}
                  </HvButton>
                ) : (
                  ""
                )}
                {!isCanvasLocked &&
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
                {!loadingInOut && !isLoading && !isNonCalculatableTask && (
                  <CalculateButton
                    checkIsValid={checkIsValid}
                    modelData={modelData}
                    executionStatus={executionStatus}
                    newCalculateButtonVisible={newCalculateButtonVisible}
                    setNewCalculateButtonVisible={setNewCalculateButtonVisible}
                    setIsLoading={setIsLoading}
                    hasFormulaErrors={hasFormulaErrors(inputMetaDataDetails)}
                  />
                )}
                 {isNonCalculatableTask && (
                    <HvButtonWrapper
                      {...AccessData.inputPanelAccess}
                      id={"markAsCompleteButton"}
                      startIcon={<CompletedStep color={"atmo1"} />}
                    >
                      {t("MarkAsCompleted")}
                    </HvButtonWrapper>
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
          executionStatus={executionStatus}
        ></VectorGeneratorView>
      )}
      {showFormulaDialog && (
        <FormulasDialog
          setShowFormulaDialog={setShowFormulaDialog}
          showFormulaDialog={showFormulaDialog}
          currentNodeStatus={executionStatus}
          setFormulaDialogResults={handleFormulaDialogResults}

        />
      )}
      {creepageVoltageSLD && (
        <CreepageVoltageView
          handleCloseCreepageVoltageSLD={handleCloseCreepageVoltageSLD}
        ></CreepageVoltageView>
      )}
      {showArresterTable && (
        <ArresterTable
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

export default React.memo(ComputingTaskControlPanelView);
