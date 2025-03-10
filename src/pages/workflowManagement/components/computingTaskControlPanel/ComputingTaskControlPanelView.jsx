import React, { useRef } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  HvInput,
  HvTypography,
  HvButton,
  HvContainer,
  HvPanel,
  HvTooltip,
  HvLoading,
  theme,
  HvGrid,
} from "@hitachivantara/uikit-react-core";
import {
  Close,
  Info,
  Fail,
  Delete,
  List,
  Check
} from "@hitachivantara/uikit-react-icons";

import { ICONS } from "@assets/icons/icons";
import {
  DEFAULTVECTORTABNAME,
  ROLE_PRIVILEGES,
  DRAFT_NODE,
  CONTROL_PANEL_ID,
  CONTROL_PANEL_INPUT_CONTENT_ID
} from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import { checkPrivileges } from "@core/utilities/privileges";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { MinMaxDialogView } from "@components";
import DataModelTable from "@components/dataModel/DataModelTable";

import PropTypes from "prop-types";
import FormulasDialog from "../formulasDialog/FormulasDialog";
import useComputingTaskControlPanel from "./useComputingTaskControlPanel";
import VectorGeneratorView from "../vectorGenerator/VectorGeneratorView";
import SaveDraftView from "./ComputingTaskActionPanel/SaveDraft/SaveDraftView";
import CalculateButton from "./ComputingTaskActionPanel/CalculateButton/CalculateButton";
import ArresterTable from "./ComputingTaskActionPanel/dialogs/TableSelector/ArresterTable";
import CreepageVoltageView from "./ComputingTaskActionPanel/dialogs/CreepageVoltage/CreepageVoltageView";
import MmntArresterInitialButton from "./MmntArresterInitialButton";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { css } from "@emotion/css";
import AddSourceButtonView from "../fileControlPanel/components/AddSourceButtonView";
import FileInputOutputContainer from "../fileControlPanel/components/FileInputOutputContainer";
import OutputSection from "./OutputSection";
import { getNodeIcon } from "@pages/Utilities/getNodeIcon";
import UpgradeInfo from "@components/upgradeInfo/UpgradeInfo";
import useControlPermissionService from "@core/controls/useControlPermissionService";

function ComputingTaskControlPanelView(props) {
  const {
    handleCloseCreepageVoltageSLD,
    creepageVoltageSLD,
    handleCreepageVoltageSLD,
    onDiscardDraftClick,
    handleVectorResults,
    modelData,
    panelToggle,
    handlePanelClose,
    handleExpandPanel,
    loadingInOut,
    formulaEvaluationLoading,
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
    handleApiResponse,
    outputToggle,
    setOutputToggle,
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
    loadingOut,
    validateVectorGeneratorFlag,
    loading,
    isFormulaGenerated,
    inputMetaDataDetails,
    hasFormulaErrors,
    setIsDiscard,
    autoBindClickHandler,
    taskDetails,
    taskName,
    label,
    taskInstanceId,
    isCanvasLocked,
    additionalConfigurationDetails,
    inputSearchText,
    setInputSearchText,
    isRecalculationNeeded,
    initiateRecalculation,
    taskDescription,
    latestVersionAvailable,
    isTaskUpgradeNotAllowed,
    taskIconName
  } = useComputingTaskControlPanel(props);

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
        (nodeStatus === taskExecutionStatus.Calculating);
  }
  const currentNodeStatus = (currentExecutingStatus(nodeStatus) || statusEqualityCheck(nodeStatus, taskExecutionStatus.Failed));
  const isCurrentNodeFailed = statusEqualityCheck(nodeStatus, taskExecutionStatus.Failed);
  const isCurrentNodeSuccess = statusEqualityCheck(nodeStatus, taskExecutionStatus.Success);
  const ifRenderVectorGeneratorButton =additionalConfigurationDetails?.isVectorGeneratorRequired;
  const isSearchParamRequired = !additionalConfigurationDetails?.isSearchParmetersNotRequired;
  const isAutoBindButtonVisible =
        !additionalConfigurationDetails?.autoBindingNotSupported &&
        !isCanvasLocked &&
        !isCurrentNodeSuccess &&
        !loadingInOut &&
        !formulaEvaluationLoading &&
        !currentExecutingStatus(nodeStatus) &&
        !newCalculateButtonVisible;
  const isArresterNode = !additionalConfigurationDetails?.arresterConfiguration
  const isNonCalculatableTask = additionalConfigurationDetails?.isNonCalculatableTask;
  const isOutputPanelHidden = additionalConfigurationDetails?.isOutputPanelHidden;
  const isRecalculationButtonVisible = ( isArresterNode && isRecalculationNeeded && !isNonCalculatableTask && !isCanvasLocked)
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
      padding: 0,
      margin: "8px 0px 0px 0px",
      borderTopLeftRadius: 4,
      borderTopRightRadius: 4,
      width: "100%",
      overflow: 'hidden'
    }),
    panelHeader: css({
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
    notExpanded: css({
      height: "calc(100% / 2.5)",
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
      width: "50%",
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
      margin: "0px 10px 0px -5px",
    }),

    formulaGeneratedStyles: css({
      "&:hover": {
        backgroundColor: theme.colors.neutral_20,
      },
      color: theme.colors.primary,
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
  nonCalculatableTaskInputContainer : css({
    margin: "0 auto",
    display: "flex",
    justifyContent: "center",
   }),
   nonCalculatableTaskInputItem : css({
    borderRight: `2px solid  ${theme.colors.atmo3}`,
    borderLeft: `2px solid  ${theme.colors.atmo3}`,
   }),
  recalculationBadge : css({
    display:"flex",
    alignItems: "center",
    gap:8,
    backgroundColor:theme.colors.warning_20
  }),
  recalculationButton: css({
    "&:hover":{
      border: `1px solid ${theme.colors.warning_20}`,
      backgroundColor:theme.colors.warning_20
    },
    backgroundColor:theme.colors.warning_20,
    color:"inherit"
  })
  };

  const appStyles = defaultAppStyles;
  const classes = styles;
  const { t } = useTranslation();
  const { urlProjectId } = useParams();
  const getPrivilegesData = useSelector((appSlice) => appSlice.appPrivileges);
  const checkEditWorkSpacePriv = checkPrivileges(getPrivilegesData, ROLE_PRIVILEGES.EDIT_WORKSPACE, urlProjectId !== undefined ? parseInt(urlProjectId) : 0);
  const inputContentRef = useRef(null);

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
    nodeStatus !== taskExecutionStatus.New &&
    nodeStatus === taskExecutionStatus.Uninitialized;

  //condition to display the edit parameter button
  const isEditParameterBtnVisible = !additionalConfigurationDetails?.isParametersNotEditable && additionalConfigurationDetails?.isAddParameterButton && (nodeStatus === taskExecutionStatus.New || nodeStatus === taskExecutionStatus.Draft);

  const showFormulaIcon = () => {
    if(statusEqualityCheck(nodeStatus, taskExecutionStatus.Calculating) || currentExecutingStatus(nodeStatus)){
        return  ICONS.FormulaIconDisabled;
    }else if(isFormulaGenerated){
        return ICONS.FORMULAICONEXECUTED
    }else{
        return ICONS.FORMULAICON
    }
  };
  const bannerDisplayed = isCanvasLocked ? classes.expandedWithBanner : classes.expanded;
  const { getControlPermissionWithoutContextOutdated }=useControlPermissionService();
  const hasPanelAccess  = getControlPermissionWithoutContextOutdated(AccessData.inputPanelAccess.accessId);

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
          {t("ControlPanel.AutoBind")}
        </HvButtonWrapper>
      );
  };

  const renderAutoGenerationButton = () => {
    return ifRenderVectorGeneratorButton && !loadingInOut && !loadingOut && !formulaEvaluationLoading ?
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
          {t("ControlPanel.VectorGenerator")}
        </HvButtonWrapper>
      ) : (
        <></>
      );
  };

  const renderFormulaButton = () => {
    return !loadingInOut && !formulaEvaluationLoading &&
      // Commenting showFormulaIcon Formula for automation testing
      // showFormulaIcon &&
      additionalConfigurationDetails?.isFormulasRequired &&
      (
        <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility} andAccess={nodeStatus === taskExecutionStatus.Calculating || currentExecutingStatus(nodeStatus)}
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
          {t("Global.Formulas")}
        </HvButtonWrapper>
      );
  };

  const renderArresterTableButton = () => {
    return !isCanvasLocked && !!additionalConfigurationDetails?.arresterConfiguration &&
      (
        <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility} andAccess={nodeStatus === taskExecutionStatus.Success || currentExecutingStatus(nodeStatus)}
          variant="secondarySubtle"
          startIcon={
            <img
              alt=""
              src={
                nodeStatus ===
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
          {t("ControlPanel.ARRESTERTABLE")}
        </HvButtonWrapper>
      );
  };

  const renderInputOutputContainer = () => {
    return checkInputOutputContainerRender ? (<HvLoading className={classes.loader} />) :
    (
      <div id={CONTROL_PANEL_ID} className={`${classes.inputOutputContainer} ${isOutputPanelHidden ? classes.nonCalculatableTaskInputContainer : ""}`}>
        <div className={`${classes.inputOutputItem} ${isOutputPanelHidden ? classes.nonCalculatableTaskInputItem : ""}`}>
          <div className={classes.inputOutputHeader}>
          <div className={classes.inputOutputText}>
            <img src={ICONS.INPUTICON} alt="tasknode" />
            <HvTypography>{t("Global.Inputs")}</HvTypography>
          </div>
          {!loadingInOut && !isLoading && (<HvGrid className={classes.inputOutputSearch}>
            {isSearchParamRequired && <HvInput
              id="in-inputsearch"
              type="search"
              value={inputSearchText}
              placeholder={t("Placeholders.Search")}
              onChange={(e) => {
                setInputSearchText(e.target.value || "");
              }}
              inputProps={{ autoComplete: "off" }}
              className={`${appStyles.inputDefaultStyle} ${classes.searchbuttonMarginn}`}/>}
            <HvGrid className={classes.calculateAlign}>
              { renderAutoBindButton() }
              { renderAutoGenerationButton() }
              { renderFormulaButton() }
              { renderArresterTableButton() }
            </HvGrid>
          </HvGrid>)}
          </div>
          <div id={CONTROL_PANEL_INPUT_CONTENT_ID} ref={inputContentRef}
            className={classes.inputOutputContent}
          >
            {!loadingInOut && !isLoading ? (
              <DataModelTable
                displayFormulaDialogWindow={displayFormulaDialogWindow}
                searchText={inputSearchText}
                containerRef={inputContentRef}
              />
            ) : (
              <HvLoading className={classes.loader} />
            )}
          </div>
        </div>
        {!isOutputPanelHidden &&
          (<OutputSection
            executionStatus={nodeStatus}
            loadingInOut={loadingInOut}
            loadingOut={loadingOut} />
          )
        }
      </div>
    );
  };

  const renderControlPanelContent = () => {
    if (loadingInOut || formulaEvaluationLoading) {
      return <HvLoading className={classes.loader} />
    }

    if ((!!additionalConfigurationDetails?.arresterConfiguration  || additionalConfigurationDetails?.isAddParameterButton) && !isLoading && checkNodeStatus ) {
      return (
        <MmntArresterInitialButton
          panelToggle={panelToggle}
          modelData={modelData}
          onAddParameterClick={onAddParameterClick}
          onGenerateTableClick={onGenerateTableClick}
        />
      )
    } else if (additionalConfigurationDetails?.isAddSourceButton) {
      if (nodeStatus === taskExecutionStatus.PreparationNeeded) { 
        return <AddSourceButtonView />; 
      }
      return (
        <FileInputOutputContainer
          executionStatus={nodeStatus}
          loadingInOut={loadingInOut}
          loadingOut={loadingOut}
        />
      );
    } else {
      return renderInputOutputContainer();
    }
  };

  return (
    <>
      {taskInstanceId && (
        <HvPanel
          width="100%"
          classes={{
            root: `${classes.panelRoot} ${panelToggle ? bannerDisplayed : styles.notExpanded}`,
          }}
        >
          <div
            className={
              statusEqualityCheck(nodeStatus, taskExecutionStatus.Success) && !loadingInOut
                ? classes.executionStatusBorder
                : ""
            }
          ></div>
          <HvContainer className={classes.panelHeader}>
            <div className={classes.title}>
              <img
                className={classes.nodeImage}
                src={getNodeIcon(taskIconName)}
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
                    {t("ControlPanel.DerivedFrom")}: {taskName} {t("Global.v")}{taskDetails?.ts_version}
                  </HvTypography>
                  <HvTypography variant="body">
                    {taskDescription}
                  </HvTypography>
                  <HvTypography
                    className={classes.versionGroup}
                  >
                    {(taskDetails?.gs_version != "1.0.0") ?
                      <HvTypography variant="placeholderText">
                        {t("ControlPanel.GridStarRevision")} {taskDetails?.gs_version}
                      </HvTypography> : ""
                    }
                  </HvTypography>
                </div>}
                placement='bottom'
              >
                <Info />
              </HvTooltip>
              {latestVersionAvailable && !isTaskUpgradeNotAllowed &&
                <UpgradeInfo taskName={taskName} currentVersionNum={taskDetails?.ts_version} latestVersion={latestVersionAvailable}/>
              }
                </div>
            <div className={classes.calculateAlign}>
                <div className ={classes.leftPanelHeader} >
                {!loadingInOut && !isLoading && !formulaEvaluationLoading &&
                  (isInputsHasAnyValidationErrors ||
                    validateVectorGeneratorFlag ||
                    hasFormulaErrors(inputMetaDataDetails)) ? (
                  <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility} id="warning" variant="semantic" className={classes.validationErrorStyle}>
                    <Fail />
                    <HvTypography>
                      {t("ControlPanel.ValidationError")}
                    </HvTypography>
                  </HvButtonWrapper>
                ) : (
                  ""
                )}
                </div>
                <div className ={classes.leftPanelHeader} >
                {checkEditWorkSpacePriv &&
                  !isCanvasLocked &&
                  !loadingInOut && !isLoading && !formulaEvaluationLoading &&
                  nodeStatus === DRAFT_NODE && !checkCalculatingStatus && (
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
                        {t("ControlPanel.DiscardDraft")}
                      </HvTypography>
                    </HvButtonWrapper>
                  )}
                    {checkEditWorkSpacePriv &&
                  !isCanvasLocked &&
                  !loadingInOut && !isLoading && !formulaEvaluationLoading &&
                   !checkCalculatingStatus &&
                      isEditParameterBtnVisible && (
                        <HvButtonWrapper
                          {...AccessData.inputPanelAccess}
                          accessType={AccessType.visibility}
                          id="edit-parameter-button"
                          variant="semantic"
                          startIcon={<List />}
                          aria-label="Edit Parameter"
                          onClick={onAddParameterClick}
                        >
                          {t("ControlPanel.EditParameter")}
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
                {
                  !loadingInOut && !isLoading && !formulaEvaluationLoading &&
                  isRecalculationButtonVisible && hasPanelAccess &&
                  <div className={classes.recalculationBadge}>
                    <Fail/>
                    {t("Global.NewDataAvailable")}
                    <HvButton
                      onClick={()=>{initiateRecalculation()}}
                      className={classes.recalculationButton}
                    >
                      {t("ControlPanel.Recalculate")}
                    </HvButton>
                  </div>
                }
                {!isCanvasLocked &&
                  !loadingInOut && !isLoading && !formulaEvaluationLoading &&
                  checkEditWorkSpacePriv && !checkCalculatingStatus && (
                    <SaveDraftView
                      setOutputToggle={setOutputToggle}
                      outputToggle={outputToggle}
                      handleSaveDraftResponse={handleApiResponse}
                      setIsDiscard={setIsDiscard}
                      checkIsValid={checkIsValid}
                    />
                  )}
                {!loadingInOut && !isLoading && !isNonCalculatableTask && !formulaEvaluationLoading && (
                  <CalculateButton
                    checkIsValid={checkIsValid}
                    modelData={modelData}
                    newCalculateButtonVisible={newCalculateButtonVisible}
                    setNewCalculateButtonVisible={setNewCalculateButtonVisible}
                    setIsLoading={setIsLoading}
                    hasFormulaErrors={hasFormulaErrors(inputMetaDataDetails)}
                    studyId={props.studyId}
                  />
                )}
                 {isNonCalculatableTask && (
                    <HvButtonWrapper
                      {...AccessData.inputPanelAccess}
                      id={"markAsCompleteButton"}
                      startIcon={<Check color={"atmo1"} />}
                    >
                      {t("Buttons.MarkAsCompleted")}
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
          {renderControlPanelContent()}
        </HvPanel>
      )}
      {openMinMaxDialog && (
        <MinMaxDialogView
          open={openMinMaxDialog}
          closeDialog={closeMinMaxDialog}
          handleApiResponse={handleApiResponse}
          setIsLoading={setIsLoading}
          isEditParameterMode={isEditParameterBtnVisible}
        />
      )}

      {showHideVectorGenerator && (
        <VectorGeneratorView
          modelData={modelData}
          handleShowHideVectorGenerator={handleShowHideVectorGenerator}
          setVectorResults={handleVectorResults}
          setInputMetaData={setInputMetaData}
          inputMetaData={inputMetaData}
          executionStatus={nodeStatus}
        ></VectorGeneratorView>
      )}
      {showFormulaDialog && (
        <FormulasDialog
          setShowFormulaDialog={setShowFormulaDialog}
          showFormulaDialog={showFormulaDialog}
          currentNodeStatus={nodeStatus}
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
    </>
  );
}
ComputingTaskControlPanelView.propTypes = {
  taskId : PropTypes.number,
  updatedTime: PropTypes.string,
  studyId: PropTypes.number
};

export default React.memo(ComputingTaskControlPanelView);
