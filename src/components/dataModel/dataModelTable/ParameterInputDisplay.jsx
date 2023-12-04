import {
  HvBadge,
  HvButton,
  HvInput,
  HvOverflowTooltip,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import {
  AC_DC_ARRESTOR_GROUP_IDS,
  AMPERSAND,
  ARROWDOWN,
  ARROWUP,
  CCOV,
  EMPTY_VAL,
  MIN_CHAR_INPUT_LIMIT_DMT,
  OBJECT,
  STRING,
  UC,
  FLOAT,
  AGGREGATOR,
  COMPLEX,
  SIPL,
  DCOV,
  INTEGRATOR,
  INPUT,
  ARCHIVED
} from "@core/constants";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { orderSelectedObject } from "@core/utilities/arresterTableUtilities";
import React from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import useStyles from "./styles";
import { DropRightXS } from "@hitachivantara/uikit-react-icons";
import { resolveAlias } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import {
  setControlPanelDirty,
  setAggregatorPanelDirty,
  updateControlPanelValues,
} from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import DataBindingView from "../dataBinding/DataBindingView";
import useParameterInputDisplay from "./useParameterInputDisplay";
import EditDataBindingPopup from "../dataBinding/EditDataBindingPopup";
import EditTextModelPopUp from "./EditTextModelPopUp";
import { getParsedValues, replaceNulltoItalic } from "@core/utilities/dataModelUtilities";
import { taskExecutionStatus, publishType } from "@core/enums";
import ArresterTable from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/ArresterTable";

function ParameterInputDisplay(props) {
  const styling = useStyles();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const appStyles = defaultAppStyles();
  const {
    sipl_formula,
    lipl_formula,
    tempText,
    setTempText,
    openDataBindingDialog,
    setOpenDataBindingDialog,
    unitValue,
    setUnitValue,
    hasBinding,
    boundDataCallBack,
    handleBinidngBtnClick,
    selectedTaskNodeDetails,
    parameterDetails,
    handleBindingRightClick,
    anchorEl,
    setAnchorEl,
    onEditBindingHandler,
    bindingItemData,
    setBindingItemData,
    isAggregatorPanel,
    isMMTNode,
    boundedValue,
    onDeleteBindingHandler,
    showTextModel,
    setShowTextModel,
    workSpaceNodes,
    workSpaceId,
    sourceNodeName,
    setSourceNodeName,
    handleBindNavigation,
    keyDownHandler,
    boundedPathValue,
    formulaExpressionValues,
    handleArresterBtnClick,
    openArrester,
    handleArresterTableDialogPopup,
    setSearchParams,
    loading,
    isProjectArchived,
    availableNodesForBinding,
    inputMetaDataDetails,
    isPublished,
    workspaceOutdated,
    displayEdit,
    handleShowVectorGenerator
  } = useParameterInputDisplay(props);

  const isexcutionSuccessorFailed = props.nodeStatus === taskExecutionStatus.Success || props.nodeStatus === taskExecutionStatus.Failed;
  const currentExecutingStatus = props.nodeStatus === taskExecutionStatus.Initiated || props.nodeStatus === taskExecutionStatus.Queued || props.nodeStatus === taskExecutionStatus.Calculating;
  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const isPreliminaryApproved = selectedTaskNodeDetails?.data?.current_status === publishType.Preliminary || selectedTaskNodeDetails?.data?.current_status === publishType.Approved;
  const isArchived = useSelector((store) => store.workspaceStore.selectedProject?.projectStatus);
  const enableContextMenu = isPublished || (currentExecutingStatus && !props.aggregatorPanel) || isPreliminaryApproved || (isexcutionSuccessorFailed && selectedTaskNodeDetails?.data?.taskType !== AGGREGATOR[1]) || outdatedPopup || isArchived === ARCHIVED;
  const studyResourceGroupId = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode?.nodeDetails?.data
        ?.study_resource_group_id
  );

  return (
    <>
      {(
        <>
          {!hasBinding(parameterDetails) ||
            (props?.parameterKey === UC &&
              parameterDetails?.value?.isBinding) ||
            (props?.parameterKey === CCOV &&
              parameterDetails?.value?.isBinding) ||
            (props?.parameterKey === DCOV &&
              parameterDetails?.value?.isBinding) ? (

            <div
              tabIndex={-1}
              id="bindingInDataModel"
              className={
                selectedTaskNodeDetails?.type === AGGREGATOR[0] || selectedTaskNodeDetails?.type === INTEGRATOR[0] || props.aggregatorPanel
                  ? styling.bindingBtnBorder
                  : (props?.groupKey === t("GENERAL_INPUTS") || parameterDetails?.isArresterTable) &&
                    AC_DC_ARRESTOR_GROUP_IDS.includes(selectedTaskNodeDetails?.data?.study_resource_group_id)
                    ? styling.textboxDropdownArrester
                    : styling.bindingBtn
              }
            >
              {selectedTaskNodeDetails?.type !== INTEGRATOR[0] ? (parameterDetails?.isArresterTable ||
                props?.groupKey === t("GENERAL_INPUTS")) &&
                AC_DC_ARRESTOR_GROUP_IDS.includes(selectedTaskNodeDetails?.data?.study_resource_group_id) ? (
                <HvButton
                  tabIndex={-1}
                  id={props.parameterKey + "-button1"}
                  category="ghost"
                  groupKey
                  className={`${parameterDetails?.isArresterTable ||
                    props?.groupKey === t("GENERAL_INPUTS")
                    ?
                    styling.tableIconStyle
                    : styling.tableIconDisabledStyle
                    }`}
                  startIcon={<img alt="" src={ICONS.BLUEARRESTERTABLE} />}
                  disabled={currentExecutingStatus || isPreliminaryApproved || isexcutionSuccessorFailed || isProjectArchived || workspaceOutdated === ARCHIVED}
                  onClick={() => {
                      props?.groupKey === t("GENERAL_INPUTS")
                      ? handleArresterBtnClick(
                        t("Arrester_Table_First_Step")
                      )
                      :parameterDetails?.errors? handleArresterBtnClick(
                        t("Arrester_Table_First_Step")
                      ) :  handleArresterBtnClick(
                        t("Arrester_Table_Second_Step")
                      );
                  }}
                  focusVisibleClassName={appStyles.bindingButtonShadowStyles}
                ></HvButton>
              ) : (
                <HvButton
                  tabIndex={-1}
                  id={props.parameterKey + "-button1"}
                  category="ghost"
                  className={`${isPublished || (currentExecutingStatus && !props.aggregatorPanel) || isPreliminaryApproved ||
                    (parameterDetails?.value !== null &&
                      (parameterDetails?.value?.value_type === STRING ||
                        !parameterDetails?.value?.isEnabled ||  workspaceOutdated === ARCHIVED ))
                    ? styling.opacityClass
                    : ""
                    }`}
                  startIcon={<img alt="" src={ICONS.BIND} />}
                  disabled={isProjectArchived ||
                    isPublished || (currentExecutingStatus && !props.aggregatorPanel) || isPreliminaryApproved ||
                    (parameterDetails?.value !== null &&
                      (parameterDetails?.value?.value_type === STRING ||
                        !parameterDetails?.value?.isEnabled ||  workspaceOutdated === ARCHIVED)) ||
                    (isexcutionSuccessorFailed && selectedTaskNodeDetails?.data?.taskType !== AGGREGATOR[1])
                  }
                  onClick={() => {
                    handleBinidngBtnClick(parameterDetails);
                  }}
                  focusVisibleClassName={appStyles.bindingButtonShadowStyles}
                ></HvButton>
              ) : ""}
              <HvTooltip
                title={
                  tempText?.toString()?.length >
                    MIN_CHAR_INPUT_LIMIT_DMT ? (
                    parameterDetails?.value?.value == null ||
                      parameterDetails?.value?.value == "" ? (
                      ""
                    ) : parameterDetails.value.value_type === OBJECT ? (
                      <HvTypography>
                        {orderSelectedObject(parameterDetails?.value?.value)}
                      </HvTypography>
                    ) : (
                      <div className={styling.tooltipStyling}>
                        <HvTypography>
                          {tempText?.toString()}
                        </HvTypography>
                      </div>
                    )
                  ) : (
                    ""
                  )
                }
              >
                <div>
                  {
                    /**
                     * Removing the empty string from tempText and value as its not displaying 0 instead display empty string
                     * hasBinding(parameterDetails) ? resolveAlias(parameterDetails?.value?.value,inputMetaDataDetails?.aliases) : tempText || ""
                     */
                  }
                  <HvInput
                    id={props.parameterKey + "-input1"}
                    inputProps={{autoComplete: "off"}}
                    disabled={ isPublished || (currentExecutingStatus && !props.aggregatorPanel) || isPreliminaryApproved ? true : (parameterDetails?.isArresterTable || props?.groupKey === t("GENERAL_INPUTS")) && AC_DC_ARRESTOR_GROUP_IDS.includes(selectedTaskNodeDetails?.data?.study_resource_group_id) ? false : !parameterDetails?.value?.isEnabled ||  workspaceOutdated === ARCHIVED}
                    value={hasBinding(parameterDetails) ? resolveAlias(parameterDetails?.value?.value,
                      inputMetaDataDetails?.aliases,
                      true) : tempText}
                    className={`${styling.modelInputStyle} 
                    ${selectedTaskNodeDetails?.type === INTEGRATOR[0]
                        ? styling.modelInputStyleInt
                        : resolveAlias(parameterDetails?.value?.value, inputMetaDataDetails?.aliases, true) === EMPTY_VAL && parameterDetails?.value?.isBinding && !parameterDetails?.isArresterTable ? styling.fontItalicStyle : ""
                      }
                     ${parameterDetails?.value?.value === EMPTY_VAL && (selectedTaskNodeDetails?.type === INTEGRATOR[0] ||
                        isexcutionSuccessorFailed ||
                        ((parameterDetails?.isArresterTable ||
                          parameterDetails?.groupKey === t("GENERAL_INPUTS")) &&
                          AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId))) ? styling.fontAggItalicStyle : ""}`}
                    disableClear={true}
                    onChange={(e) => {
                      setTempText(e?.target?.value);
                      if (props.aggregatorPanel && !outdatedPopup) {
                        dispatch(setAggregatorPanelDirty(true));
                      }
                      if(!outdatedPopup){
                        dispatch(setControlPanelDirty(true));
                      }

                    }}
                    readOnly={
                      (((props?.groupKey === t("GENERAL_INPUTS") ||
                        parameterDetails?.isArresterTable) &&
                        AC_DC_ARRESTOR_GROUP_IDS.includes(
                          selectedTaskNodeDetails?.data?.study_resource_group_id
                        )) ||
                        isexcutionSuccessorFailed || selectedTaskNodeDetails?.type === INTEGRATOR[0]) && !props.aggregatorPanel
                    }
                    onBlur={(e) => {                
                      if (selectedTaskNodeDetails?.type !== INTEGRATOR[0] && !isexcutionSuccessorFailed) {
                        if ((e?.target?.value !== '' && selectedTaskNodeDetails?.type === AGGREGATOR[0] ) || selectedTaskNodeDetails?.type !== AGGREGATOR[0]) {
                          if (parameterDetails?.value?.value_type === COMPLEX) {
                            e.target.value = e?.target?.value?.replaceAll(' ', '')
                            setTempText(e?.target?.value);
                          }
                          const parsedValue = getParsedValues(e?.target?.value);
                          dispatch(
                            updateControlPanelValues({
                              groupKey: props.groupKey,
                              parameterKey: props.parameterKey,
                              valueKey: "value",
                              updateKey: "value",
                              value: parsedValue,
                              eventType: e.type
                            })
                          );
                        }
                      }
                    }}
                    endAdornment={
                      selectedTaskNodeDetails?.type !== INTEGRATOR[0] &&
                      <DropRightXS
                        className={styling.inputEditIconStyle}
                        onClick={() => { setShowTextModel(true) }}
                      />
                    }
                    onKeyDown={(event) => {
                      if (event.key === ARROWDOWN || event.key === ARROWUP)
                        keyDownHandler(event, props?.groupKey);
                    }}
                  />
                </div>
              </HvTooltip>
            </div>
          ) : !parameterDetails?.value?.isVectorGenerated &&
            !parameterDetails?.value?.isFormulaGenerated ? (
            <div
              className={`${[
                (
                  parameterDetails?.errors?.length) === true
                  ? styling.rightBase
                  : styling.bindingBackground,
              ]} ${props.aggregatorPanel
                ? styling.rightBaseBindingAggInt
                : ""
                } ${selectedTaskNodeDetails?.type === INTEGRATOR[0] === true
                  ? styling.modelInputStyleInt
                  : ""
                }`}
            >
              {
                <HvTooltip
                  className={`${styling.bindingBtnStyle}`}
                  title={
                    boundedPathValue(parameterDetails)?.toString()?.length >
                      MIN_CHAR_INPUT_LIMIT_DMT ? (
                      <HvTypography className={styling.tooltipStyle} dangerouslySetInnerHTML={{ __html: (replaceNulltoItalic(boundedPathValue(parameterDetails))) }} />
                    ) : (
                      ""
                    )
                  }
                >
                  <HvTypography
                    variant="link"
                    onClick={(e) => {
                      handleBindNavigation(e, parameterDetails);
                    }}
                    onContextMenu={(event) => {
                      if (!enableContextMenu) {
                        handleBindingRightClick(event, parameterDetails);
                      }
                    }}
                  >
                    {AMPERSAND}
                  </HvTypography>
                </HvTooltip>
              }
              <HvTooltip
                title={
                  boundedValue(parameterDetails)?.toString()?.length >
                    MIN_CHAR_INPUT_LIMIT_DMT ? (
                    <HvTypography className={styling.tooltipStyle}>
                      {boundedValue(parameterDetails)}
                    </HvTypography>
                  ) : (
                    ""
                  )
                }
              >
                <HvTypography
                  variant="link"
                  className={`${(parameterDetails?.errors?.length) === true ? styling.inputLinkStyle : styling.bindingStyle} 
                              ${selectedTaskNodeDetails?.type === INTEGRATOR[0] ? styling.bindingStyleInt : ""} 
                              ${boundedValue(parameterDetails) === EMPTY_VAL && !selectedTaskNodeDetails?.type === AGGREGATOR[0] ? styling.fontItalicStyle : boundedValue(parameterDetails) === EMPTY_VAL && selectedTaskNodeDetails?.type === AGGREGATOR[0] ? styling.fontAggItalicStyle : boundedValue(parameterDetails) === EMPTY_VAL ? styling.fontItalicStyle : ""}`}
                >
                  <HvOverflowTooltip
                    open={false}
                    data={boundedValue(parameterDetails)}
                  />
                </HvTypography>
              </HvTooltip>
            </div>
          ) : !parameterDetails?.value?.isFormulaGenerated ? (
            <div className={styling.bindingBtn}>
              <HvBadge
                id="bindingAmpersandBtn"
                category="ghost"
                className={
                  isProjectArchived
                    ? styling.vectoriconArchiveStyle
                    : `${parameterDetails?.value_type !== FLOAT ? "" : ""}  ${styling.vectoriconStyle
                    }`
                }
                icon={
                  <img
                    alt=""
                    src={
                      isProjectArchived
                        ? ICONS.VECTORGENERATEDDISABLED
                        : ICONS.VECTORGENERATED
                    }                 
                  />
                }
                onClick={() => {
                      !isexcutionSuccessorFailed && !isProjectArchived &&
                      handleShowVectorGenerator(true);
                    }} 
                disabled={
                  parameterDetails.value_type !== FLOAT ||
                  isexcutionSuccessorFailed ||
                  selectedTaskNodeDetails?.type === INTEGRATOR[0]
                }
                style={{
                  cursor: isexcutionSuccessorFailed || isProjectArchived ?  'not-allowed' : ''
                }}
              ></HvBadge>
              <HvTooltip
                title={
                  resolveAlias(
                    parameterDetails?.value?.value,
                    props.inputMetaData?.aliases,
                    true
                  )?.toString()?.length > MIN_CHAR_INPUT_LIMIT_DMT ? (
                    <HvTypography>
                      {resolveAlias(
                        parameterDetails?.value?.value,
                        props.inputMetaData?.aliases,
                        true
                      )}
                    </HvTypography>
                  ) : (
                    ""
                  )
                }
              >
                <div>
                  <HvInput
                    disableClear={true}
                    inputProps={{autoComplete: "off"}}
                    className={
                      isProjectArchived
                        ? `${styling.modelInputStyle} ${styling.vectoroutputArchiveStyle}`
                        : `${styling.modelInputStyle} ${styling.vectoriconStyleBgc} ${styling.vectoroutputStyle}`
                    }
                    readOnly={
                      selectedTaskNodeDetails?.type === INTEGRATOR[0] || isexcutionSuccessorFailed
                        ? true
                        : false
                    }
                    value={resolveAlias(
                      parameterDetails?.value?.value,
                      props.inputMetaData?.aliases,
                      true
                    )}
                    endAdornment={
                      <DropRightXS
                        className={styling.inputEditIconStyle}
                        onClick={() => { setShowTextModel(true) }}
                      />
                    }
                  />
                </div>
              </HvTooltip>
            </div>
          ) : (
            <div className={styling.bindingBackground}>
              <HvTooltip
                title={<HvTypography>{(parameterDetails?.displayName === SIPL) ? sipl_formula : lipl_formula}</HvTypography>}
              >
                <HvButton
                  category="ghost"
                  className={
                    isProjectArchived
                      ? styling.formulaiconArchiveStyle
                      : `${parameterDetails?.value_type !== FLOAT ? "" : ""} ${styling.formulabtn
                      }`
                  }
                  startIcon={
                    <img
                      alt=""
                      src={
                        isProjectArchived
                          ? ICONS.FormulaIconDisabled
                          : ICONS.FORMULAICONEXECUTED
                      }
                    />
                  }
                  onClick={() => props.displayFormulaDialogWindow()}
                  disabled={
                    props.executionStatus === taskExecutionStatus.Calculating ||
                    currentExecutingStatus || outdatedPopup
                  }
                ></HvButton>
              </HvTooltip>
              <HvTypography
                variant="link"
                className={`${styling.bindingStyle} ${formulaExpressionValues[parameterDetails?.displayName]?.value === EMPTY_VAL ? styling.fontItalicStyle : ""}`}
              >
                <HvOverflowTooltip
                  data={
                    formulaExpressionValues[parameterDetails?.displayName]?.value
                  }
                />
              </HvTypography>
            </div>
          )}
        </>
      )}
      {openDataBindingDialog && (
        <DataBindingView
          openDataBindingDialog={openDataBindingDialog}
          setOpenDataBindingDialog={setOpenDataBindingDialog}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          nodes={availableNodesForBinding}
          workspaceId={workSpaceId}
          dataBindingNodes={availableNodesForBinding}
          title={parameterDetails?.displayName}
          isAggrigator={isAggregatorPanel}
          isMMT={isMMTNode}
          taskLabel={selectedTaskNodeDetails?.data?.label}
          targetTaskId={selectedTaskNodeDetails?.data?.taskId}
          boundDataCallBack={boundDataCallBack}
        ></DataBindingView>
      )}
      {showTextModel && (
        <EditTextModelPopUp
          showTextModel={showTextModel}
          setShowTextModel={setShowTextModel}
          setIsDirty={props.setIsDirty}
          isProjectArchived={isProjectArchived}
          executionStatus={props.executionStatus}
          type={INPUT}
          setTempText={setTempText}
          groupKey={props.groupKey}
          parameterKey={props.parameterKey}
          value={tempText}
          displayName={parameterDetails?.displayName}
          isVectorGenerated={parameterDetails?.value?.isVectorGenerated || false}
          targetTaskId={selectedTaskNodeDetails?.data?.taskId}
          isEnabled={parameterDetails?.value?.isEnabled}
          valueType={parameterDetails?.value?.value_type}
          isPublished={isPublished}
          parameterDetails={parameterDetails}
          inputMetaDataDetails={inputMetaDataDetails}
        />
      )}
      <EditDataBindingPopup
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        id="popper"
        bindingItemData={bindingItemData}
        setOpenDataBindingDialog={setOpenDataBindingDialog}
        modelData={props.modelData}
        inputMetaData={props.inputMetaData}
        setUnitValue={setUnitValue}
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
        taskLabel={selectedTaskNodeDetails?.data?.label}
        displayEdit={displayEdit}
      />
      {openArrester && (
        <ArresterTable
          showArresterTable={openArrester}
          handleArresterTableDialogPopup={handleArresterTableDialogPopup}
          isLoading={loading}
          taskLabel={props?.taskLabel}
          setSearchParams={setSearchParams}
          groupId={props?.groupId}
          boundValue={props.boundValue}
          groupKey={props?.groupKey}
        />
      )}
    </>
  );
}

export default React.memo(ParameterInputDisplay);
