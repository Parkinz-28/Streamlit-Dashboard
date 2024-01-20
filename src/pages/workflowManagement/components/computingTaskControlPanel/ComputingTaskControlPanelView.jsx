import React, { useState } from "react";
import PropTypes from "prop-types";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from "react-i18next";
import useComputingTaskControlPanel from "./useComputingTaskControlPanel";
import { ICONS } from "@assets/icons/icons";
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
import Popper from "@mui/material/Popper";
import { useDispatch, useSelector } from "react-redux";

import CalculateButton from "./ComputingTaskActionPanel/CalculateButton/CalculateButton";
import {
  MCPCREEPAGE_ASYMMETRICAL_TASKID,
  MCPCREEPAGE_SYMMETRICAL_TASKID,
  OUTPUT,
  INPUT,
  EXPAND,
  MMT_TASKID,
  DEFAULTVECTORTABNAME,
  NODE_TEXT,
  MINMAXTOLERANCES,
  SIPL,
  LIPL,
  AGGREGATOR,
  CTL_RESOURCE_GROUPID,
  ROLE_PRIVILEGES
} from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import { MinMaxDialogView } from "@components";
import SaveDraftView from "./ComputingTaskActionPanel/SaveDraft/SaveDraftView";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import ArresterTable from "./ComputingTaskActionPanel/dialogs/TableSelector/ArresterTable";
import VectorGeneratorView from "../vectorGenerator/VectorGeneratorView";
import DataModelTable from "@components/dataModel/DataModelTable";
import FormulasDialog from "../formulasDialog/FormulasDialog";
import CreepageVoltageView from "./ComputingTaskActionPanel/dialogs/CreepageVoltage/CreepageVoltageView";
import { arresterTaskIdExists } from "@core/utilities/arresterTableUtilities";
import OutputDataModelTable from "@components/dataModel/OutputDataModelTable";
import { updateToggleView } from "../workspaceCanvas/store/workspaceSlice";
import HarmonicsOutputDataModel from "../../../workflowManagement/components/computingTaskControlPanel/HarmonicsOutputDataModel";
import { checkPrivileges } from "@core/utilities/privileges";
import { useParams } from "react-router-dom";

function ComputingTaskControlPanelView(props) {
  const {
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
    checkError,
    showError,
    setShowError,
    errorCounter,
    setErrorCounter,
    triggerCalulate,
    setTriggerCalulate,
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
    preveseResponceData,
    handleApiResponse,
    setIsMMTSubmit,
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
    boundValue,
    setboundValue,
    handleArresterTableDialog,
    workSpaceDetails,
    selectedTaskNodeDetails,
    isInputsHasAnyValidationErrors,
    selectedNodeResponse,
    outputToggleValue,
    loadingOut,
    validateVectorGeneratorFlag,
    loading,
    isViewerRole,
    isFormulaError
  } = useComputingTaskControlPanel(props);

  const dispatch = useDispatch();
  const isVectorGenerated =
    Object.keys(
      inputMetaData?.vectorGeneratorSource?.[DEFAULTVECTORTABNAME] || {}
    )?.length > 0;
  const nodeLength =
    props?.nodes &&
    props?.nodes?.length &&
    props?.nodes?.filter(
      (v) => v.type !== NODE_TEXT && v.data.taskName !== MINMAXTOLERANCES && v.type !== AGGREGATOR[0]
    );
  const isFormulaGenerated =
    (inputMetaData?.formulas?.[SIPL]?.formula && inputMetaData?.formulas?.[SIPL]?.formula) ||
    (inputMetaData?.formulas?.[LIPL]?.formula && inputMetaData?.formulas?.[LIPL]?.formula);

  const selectedNodeStatus = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeStatus);
  const currentExecutingStatus =
    selectedNodeStatus === taskExecutionStatus.Initiated ||
    selectedNodeStatus === taskExecutionStatus.Queued ||
    executionStatus === taskExecutionStatus.Calculating;

  const currentNodeStatus = (currentExecutingStatus || executionStatus === taskExecutionStatus.Failed);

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
      border: `${validateVectorGeneratorFlag ? `1px solid ${theme.hv.palette.accent.acce3}` : ''}`,
      cursor: `${currentNodeStatus || !isVectorValidationRequired ? 'not-allowed' : 'pointer'}`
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
    expanded: {
      height: "calc(100vh - 102px)",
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
        borderRight: `2px solid  ${theme.hv.palette.atmosphere.atmo3}`,
      },
    },
    inputOutputHeader: {
      display: "flex",
      alignItems: "center",
      borderBottom: `2px solid  ${theme.hv.palette.atmosphere.atmo3}`,
      height: 34,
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
    formulaGeneratedStyles: {
      "&:hover": {
        backgroundColor: theme.hv.palette.semantic.sema7,
      },
      color: theme.hv.palette.accent.acce2,
    },
    formulaBtnErrorGeneratedStyles:{
      border: `1px solid ${theme.hv.palette.accent.acce3}`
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
        backgroundColor: theme.hv.palette.semantic.sema9
    },
  }));
  const classes = useStyles();
  const { t } = useTranslation();
  const [hidePopper, setHidePopper] = useState(true);
  const onScroll = (e) => {
    if (e.target.scrollTop) {
      setHidePopper(false);
    } else {
      setHidePopper(true);
    }
  };

  const studyResourceGroupId = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode?.nodeDetails?.data
        ?.study_resource_group_id
  );

  const { urlProjectId } = useParams();
  const getPrivilegesData = useSelector((appSlice) => appSlice.appPrivileges);
  const checkEditWorkSpacePriv = checkPrivileges(getPrivilegesData, ROLE_PRIVILEGES.EDIT_WORKSPACE, urlProjectId !== undefined ? parseInt(urlProjectId) : 0);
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
              <>
                {!loadingInOut &&
                (isInputsHasAnyValidationErrors ||
                  validateVectorGeneratorFlag ||
                  isFormulaError > 0) ? (
                  <HvButton category="semantic" className={classes.validationErrorStyle}>
                    <Fail/>
                    <HvTypography>
                      {t("ValidationError")}
                    </HvTypography>
                  </HvButton>
                ) : (
                  ""
                )}
                {checkEditWorkSpacePriv &&
                  !props.isProjectArchived &&
                  !loadingInOut &&
                  executionStatus === t("Draft") && (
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
                {props?.node?.data?.taskId ===
                  MCPCREEPAGE_ASYMMETRICAL_TASKID ||
                props?.node?.data?.taskId === MCPCREEPAGE_SYMMETRICAL_TASKID ? (
                  <HvButton
                    onClick={() => handleCreepageVoltageSLD()}
                    variant="secondary"
                  >
                    {t("creepageVoltageSLD")}
                  </HvButton>
                ) : (
                  ""
                )}
                {!props.isProjectArchived &&
                  !loadingInOut &&
                  checkEditWorkSpacePriv && (
                    <SaveDraftView
                      workspaceId={props.workspaceId}
                      taskName={props?.node?.data?.label}
                      taskInstanceId={props.taskInstanceId}
                      modelData={modelData}
                      executionStatus={executionStatus}
                      isDirty={props.isDirty}
                      setIsDirty={props.setIsDirty}
                      isVectorValidationRequired={isVectorValidationRequired}
                      saveButtonStatus={props.saveButton}
                      checkIsValid={checkIsValid}
                      handleSaveClick={props.handleSaveClick}
                      inputMetaData={inputMetaData}
                      showError={showError}
                      setOutputToggle={setOutputToggle}
                      outputToggle={outputToggle}
                      handleSaveDraftResponse={handleApiResponse}
                      updatedAt={props?.updatedAt}
                      setUpdatedAt={props.setUpdatedAt}
                    ></SaveDraftView>
                  )}
                {!loadingInOut && (
                  <CalculateButton
                    selectedTaskNodeDetails={selectedTaskNodeDetails}
                    outputToggle={outputToggle}
                    disabled={!props.isProjectArchived}
                    setOutputToggle={setOutputToggle}
                    inputMetaData={inputMetaData}
                    setIsDirty={props.setIsDirty}
                    setShowOutputToggle={setShowOutputToggle}
                    checkIsValid={checkIsValid}
                    handleSaveClick={props.handleSaveClick}
                    workspaceId={props.workspaceId}
                    taskName={props?.node?.data?.label}
                    taskInstanceId={props.taskInstanceId}
                    modelData={modelData}
                    saveButtonStatus={props.saveButton}
                    executionStatus={executionStatus}
                    errorCounter={errorCounter}
                    triggerCalulate={triggerCalulate}
                    setTriggerCalulate={setTriggerCalulate}
                    isVectorValidationRequired={isVectorValidationRequired}
                    isInputsHasAnyValidationErrors={
                      isInputsHasAnyValidationErrors
                    }
                    taskId={props.taskId}
                    newCalculateButtonVisible={newCalculateButtonVisible}
                    setNewCalculateButtonVisible={setNewCalculateButtonVisible}
                    handlePanelResponseData={handlePanelResponseData}
                    setIsLoading={setIsLoading}
                    isProjectArchived={props.isProjectArchived}
                    isDirty={props.isDirty}
                    studyResourceGroupId={
                      props?.node?.data?.study_resource_group_id
                    }
                    updatedAt={props?.updatedAt}
                    setUpdatedAt={props.setUpdatedAt}
                    isAliasNameUnique={props.isAliasNameUnique}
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
          {(props.taskId === MMT_TASKID ||
            arresterTaskIdExists(props?.node?.data?.study_resource_group_id)) &&
          !isLoading &&
          ((nodeStatus === taskExecutionStatus.CopiedNotSaved &&
            props?.node?.data?.current_status ===
              taskExecutionStatus.Uninitialized) ||
            nodeStatus === taskExecutionStatus.Uninitialized ||
            nodeStatus === taskExecutionStatus.NotSaved) ? (
            <div
              className={`${classes.buttonsWrapper} ${
                panelToggle ? classes.buttonsHeight : classes.buttonsCenter
              }`}
            >
              {(props.taskId === MMT_TASKID || modelData?.input === null) && (
                <>
                  <img
                    alt=""
                    src={ICONS.ATTHERATE}
                    className={classes.iconStyle}
                  />
                  <HvButton
                    category="ghost"
                    disabled={
                      !nodeLength?.length > 0 ||
                      props.isProjectArchived ||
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
              {arresterTaskIdExists(
                props?.node?.data?.study_resource_group_id
              ) && (
                <>
                  <img alt="" src={ICONS.TABLE} className={classes.iconStyle} />
                  <HvButton
                    id="generate-table-btn"
                    category="secondary"
                    disabled={
                      props.isProjectArchived || !checkEditWorkSpacePriv
                    }
                    onClick={() => onGenerateTableClick()}
                    classes={{ secondary: classes.generateTable }}
                    startIcon={
                      <span className={classes.tableIcon}>
                        <img
                          alt=""
                          src={
                            props.isProjectArchived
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
              {!nodeLength?.length && (
                <HvTypography variant="placeholderText">
                  {t("NoTaskAvailableOnCanvas")}
                </HvTypography>
              )}
            </div>
          ) : props.taskId === MMT_TASKID &&
            isLoading &&
            executionStatus !== taskExecutionStatus.New &&
            executionStatus === taskExecutionStatus.Uninitialized ? (
            <HvLoading className={classes.loader} />
          ) : (
            <div className={classes.inputOutputContainer}>
              <div className={classes.inputOutputItem}>
                <div className={classes.inputOutputHeader}>
                  <img src={ICONS.INPUT} alt="tasknode" />
                  <HvTypography>{t("Inputs")}</HvTypography>
                  <div className={classes.calculateAlign}>
                    {isVectorValidationRequired &&
                    props.taskId !== MMT_TASKID ? (
                      <HvButton
                        onClick={() => {
                          if (
                            !currentNodeStatus ||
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
                      ""
                    )}
                    {!loadingInOut &&
                      // Commenting showFormulaIcon Formula for automation testing
                      // showFormulaIcon &&
                      isOtherEquipmentsOrPhVoltageTask && (
                        <HvButton
                          id="formula-btn"
                          onClick={() => displayFormulaDialogWindow()}
                          variant="secondary"
                          startIcon={
                            <img
                              alt=""
                              src={
                                executionStatus ===
                                  taskExecutionStatus.Calculating ||
                                currentExecutingStatus
                                  ? ICONS.FormulaIconDisabled
                                  : isFormulaGenerated
                                  ? ICONS.FORMULAICONEXECUTED
                                  : ICONS.FORMULAICON
                              }
                              className={classes.formulaButtonStyle}
                            />
                          }
                          disabled={
                            executionStatus ===
                              taskExecutionStatus.Calculating ||
                            currentExecutingStatus
                          }
                          className={`
                            ${
                              isFormulaGenerated &&
                              classes.formulaGeneratedStyles
                            }  ${
                            isFormulaError > 0 &&
                            classes.formulaBtnErrorGeneratedStyles
                          }
                          `}
                        >
                          {t("Formulas")}
                        </HvButton>
                      )}
                    {!props.isProjectArchived &&
                      arresterTaskIdExists(
                        props?.node?.data?.study_resource_group_id
                      ) && (
                        <HvButton
                          variant="secondary"
                          startIcon={
                            <img
                              alt=""
                              src={
                                executionStatus ===
                                  taskExecutionStatus.Success ||
                                currentExecutingStatus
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
                            currentExecutingStatus
                          }
                        >
                          {t("ARRESTERTABLE")}
                        </HvButton>
                      )}
                    {/* Hiding the search icon and it
                        it will used in feature. 
                    <Search className={classes.marginAlign} /> */}
                  </div>
                </div>
                <div
                  className={classes.inputOutputContent}
                  onScroll={(e) => onScroll(e)}
                >
                  {!loadingInOut && !isLoading ? (
                    <DataModelTable
                      input={selectedNodeResponse?.in_jsonb}
                      setIsDirty={props.setIsDirty}
                      isDirty={props.isDirty}
                      checkError={checkError}
                      setShowError={setShowError}
                      showError={showError}
                      modelData={modelData?.input}
                      errorCounter={errorCounter}
                      setErrorCounter={setErrorCounter}
                      setTriggerCalulate={setTriggerCalulate}
                      nodes={props.nodes}
                      type={INPUT}
                      workspaceId={props.workspaceId}
                      taskId={props.taskId}
                      dataBindingNodes={props.dataBindingNodes}
                      isProjectArchived={props.isProjectArchived}
                      openControlPanelClick={props.openControlPanelClick}
                      isVectorValidationRequired={isVectorValidationRequired}
                      searchParams={props.searchParams}
                      hidePopper={hidePopper}
                      executionStatus={executionStatus}
                      setHidePopper={setHidePopper}
                      setInputMetaData={setInputMetaData}
                      inputMetaData={inputMetaData}
                      taskLabel={props?.node?.data?.label}
                      groupId={props?.node?.data?.study_resource_group_id}
                      boundValue={boundValue}
                      handleArresterTableDialogPopup={
                        handleArresterTableDialogPopup
                      }
                      selectedNode={props.node}
                      setSearchParams={props.setSearchParams}
                      setboundValue={setboundValue}
                      modelDataInputOutput={modelData}
                      setModelData={setModelData}
                      displayFormulaDialogWindow={displayFormulaDialogWindow}
                    />
                  ) : (
                    <HvLoading className={classes.loader} />
                  )}
                </div>
              </div>
              <div className={classes.inputOutputItem}>
                <div className={classes.inputOutputHeader}>
                  <img src={ICONS.OUTPUT} alt="tasknode" />
                  <HvTypography>{t("Outputs")}</HvTypography>
                  <div className={classes.calculateAlign}>
                    {showOutputToggle &&
                      studyResourceGroupId != CTL_RESOURCE_GROUPID && (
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
                    {/* Hiding the search icon and it
                        it will used in feature.
                    <Search className={classes.alignRight} /> */}
                  </div>
                </div>
                <div className={classes.inputOutputContent}>
                  {executionStatus === taskExecutionStatus.Queued ||
                  executionStatus === taskExecutionStatus.Calculating ||
                  loadingInOut ||
                  loadingOut ||
                  isLoading ||
                  outputUpdate ? (
                    <HvLoading className={classes.loader} />
                  ) : studyResourceGroupId == CTL_RESOURCE_GROUPID ? (
                    <HarmonicsOutputDataModel
                      executionStatus={executionStatus}
                      workspaceId={props.workspaceId}
                      taskInstanceId={props.taskInstanceId}
                      panelToggle={panelToggle}
                      taskName={props?.node?.data?.label}
                    />
                  ) : (
                    <OutputDataModelTable
                      //setdata={setOutputData}
                      modelData={
                        outputToggle ? preveseResponceData : modelData?.output
                      }
                      type={OUTPUT}
                      nodes={props.nodes}
                      workspaceId={props.workspaceId}
                      dataBindingNodes={props.dataBindingNodes}
                      isProjectArchived={props.isProjectArchived}
                      openControlPanelClick={props.openControlPanelClick}
                      executionStatus={executionStatus}
                      outputToggle={outputToggle}
                      setInputMetaData={setInputMetaData}
                      inputMetaData={inputMetaData}
                      selectedNode={props.node}
                      taskLabel={props?.node?.data?.label}
                      setSearchParams={props.setSearchParams}
                      setboundValue={setboundValue}
                      modelDataInputOutput={modelData}
                      setModelData={setModelData}
                    />
                  )}
                </div>
              </div>
            </div>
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
      {openMinMaxDialog && (
        <MinMaxDialogView
          open={openMinMaxDialog}
          closeDialog={closeMinMaxDialog}
          nodes={props.nodes}
          taskId={props.taskId}
          workspaceId={props.workspaceId}
          taskInstanceId={props.taskInstanceId}
          handleApiResponse={handleApiResponse}
          setIsMMTSubmit={setIsMMTSubmit}
          setIsLoading={setIsLoading}
          handleSaveClick={props.handleSaveClick}
          taskLabel={props?.node?.data?.label}
        />
      )}

      {showHideVectorGenerator && (
        <VectorGeneratorView
          modelData={modelData}
          setIsDirty={props.setIsDirty}
          modelInput={modelData?.input}
          handleShowHideVectorGenerator={handleShowHideVectorGenerator}
          setVectorResults={handleVectorResults}
          setInputMetaData={setInputMetaData}
          inputMetaData={inputMetaData}
          nodes={props.nodes}
          workspaceId={props.workspaceId}
          setSearchParams={props.setSearchParams}
          executionStatus={executionStatus}
          taskLabel={props?.node?.data?.label}
          isProjectArchived={props.isProjectArchived}
        ></VectorGeneratorView>
      )}
      {showFormulaDialog && (
        <FormulasDialog
          setShowFormulaDialog={setShowFormulaDialog}
          showFormulaDialog={showFormulaDialog}
          nodes={workSpaceDetails?.Nodes}
          workspaceId={workSpaceDetails?.workspaceId}
          inputMetaData={inputMetaData}
          modelData={modelData}
          setInputMetaData={setInputMetaData}
          isProjectArchived={props.isProjectArchived}
          setSearchParams={props.setSearchParams}
          setFormulaDialogResults={handleFormulaDialogResults}
          taskId={selectedTaskNodeDetails?.data?.taskId}
          setIsDirty={props.setIsDirty}
          isDirty={props.isDirty}
          requiredVariableDetails={requiredVariableDetails}
          currentNodeStatus={executionStatus}
        />
      )}
      {creepageVoltageSLD && (
        <CreepageVoltageView
          taskId={props?.node?.data?.taskId}
          handleCloseCreepageVoltageSLD={handleCloseCreepageVoltageSLD}
        ></CreepageVoltageView>
      )}
      {showArresterTable && (
        <ArresterTable
          setSearchParams={props.setSearchParams}
          workspaceId={props.workspaceId}
          nodes={props.nodes}
          showArresterTable={showArresterTable}
          handleArresterTableDialogPopup={handleArresterTableDialogPopup}
          taskID={props.taskId}
          isProjectArchived={props.isProjectArchived}
          setIsDirty={props.setIsDirty}
          isDirty={props.isDirty}
          setInputMetaData={setInputMetaData}
          inputMetaData={inputMetaData}
          modelData={modelData}
          setModelData={setModelData}
          boundValue={boundValue}
          taskLabel={props?.node?.data?.label}
          setboundValue={setboundValue}
          groupId={props?.node?.data?.study_resource_group_id}
          isLoading={loading}
        />
      )}
    </>
  );
}
ComputingTaskControlPanelView.propTypes = {
  isProjectArchived: PropTypes.bool,
  node: PropTypes.object,
  isAliasNameUnique: PropTypes.func,
};
ComputingTaskControlPanelView.defaultProps = {
  isProjectArchived: false,
};
export default React.memo(ComputingTaskControlPanelView);
