import {
  HvBadge,
  HvButton,
  HvInput,
  HvOverflowTooltip,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { ICONS } from "assets/icons/icons";
import {
  AC_DC_ARRESTOR_GROUP_IDS,
  AGGREGATOR,
  AMPERSAND,
  ARROWDOWN,
  ARROWUP,
  CCOV,
  EMPTY_VAL,
  MIN_CHAR_INPUT_LIMIT_DMT,
  MIN_CHAR_OUTPUT_LIMIT_DMT,
  MMT_TASKID,
  OBJECT,
  OUTPUT,
  STRING,
  UC,
  FLOAT,
} from "core/constants";
import { defaultAppStyles } from "core/themes/defaultAppStyles";
import { orderSelectedObject } from "core/utilities/arresterTableUtilities";
import React from "react";
import { useEffect } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import useStyles from "./styles";
import { DropRightXS } from "@hitachivantara/uikit-react-icons";
import { resolveAlias } from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import {
  setControlPanelDirty,
  updateControlPanelValues,
  updatedBindingValueInControlPanel,
} from "pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import DataBindingView from "../dataBinding/DataBindingView";
import useParameterInputDisplay from "./useParameterInputDisplay";
import EditDataBindingPopup from "../dataBinding/EditDataBindingPopup";
import EditTextModelPopUp from "./EditTextModelPopUp";
import { replaceNulltoItalic } from "core/utilities/dataModelUtilities";
import { sanitize } from 'dompurify';
import { taskExecutionStatus } from "core/enums";
import ArresterTable from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/ArresterTable";

function ParameterInputDisplay(props) {
  const styling = useStyles();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const appStyles = defaultAppStyles();
  const {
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
    loading
  } = useParameterInputDisplay(props);

const isexcutionSuccessorFailed = props.nodeStatus === taskExecutionStatus.Success || props.nodeStatus === taskExecutionStatus.Failed;
const currentExecutingStatus = props.nodeStatus === taskExecutionStatus.Initiated || props.nodeStatus === taskExecutionStatus.Queued || props.nodeStatus === taskExecutionStatus.Calculating;
  return (
    <>
      {parameterDetails?.value?.ui_type === "Textbox" && (
        <>
          {!hasBinding(parameterDetails) ||
            parameterDetails?.valueKey === UC ||
            (parameterDetails?.valueKey === CCOV &&
              parameterDetails?.value?.isBinding) ? (
            <div
              tabIndex={-1}
              id="bindingInDataModel"
              className={
                isAggregatorPanel
                  ? styling.bindingBtnBorder
                  : (props?.groupKey === t("GENERAL_INPUTS") || parameterDetails?.isArresterTable) &&
                    AC_DC_ARRESTOR_GROUP_IDS.includes(selectedTaskNodeDetails?.data?.study_resource_group_id)
                    ? styling.textboxDropdownArrester
                    : styling.bindingBtn
              }
            >
              {(parameterDetails?.isArresterTable ||
                props?.groupKey === t("GENERAL_INPUTS")) &&
              AC_DC_ARRESTOR_GROUP_IDS.includes(selectedTaskNodeDetails?.data?.study_resource_group_id) ? (
                <HvButton
                  tabIndex={-1}
                  id={props.parameterKey + "-button1"}
                  category="ghost"
                  groupKey
                  className={`${
                    parameterDetails?.isArresterTable ||
                    props?.groupKey === t("GENERAL_INPUTS")
                      ?
                      styling.tableIconStyle
                      : styling.tableIconDisabledStyle
                  }`}
                  startIcon={<img src={ICONS.BLUEARRESTERTABLE} />}
                  // disabled={
                  //   isexcutionSuccessorFailed || currentExecutingStatus
                  // }
                  onClick={() => {
                    props?.groupKey === t("GENERAL_INPUTS")
                      ? handleArresterBtnClick(
                        t("Arrester_Table_First_Step")
                      )
                      : handleArresterBtnClick(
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
                  className={`${
                    currentExecutingStatus ||
                    props.isProjectArchived ||
                    (parameterDetails?.value !== null &&
                      (parameterDetails?.value?.value_type === STRING ||
                        !parameterDetails?.value?.isEnabled))
                      ? styling.opacityClass
                      : ""
                    }`}
                  startIcon={<img src={ICONS.BIND} />}
                  disabled={
                    currentExecutingStatus ||
                    props.isProjectArchived ||
                    (parameterDetails?.value !== null &&
                      (parameterDetails?.value?.value_type === STRING ||
                        !parameterDetails?.value?.isEnabled)) ||
                    isexcutionSuccessorFailed
                  }
                  onClick={() => {
                    handleBinidngBtnClick(parameterDetails);
                  }}
                  focusVisibleClassName={appStyles.bindingButtonShadowStyles}
                ></HvButton>
              )}
              <HvTooltip
                title={
                  parameterDetails?.value?.value?.toString()?.length >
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
                          {tempText}
                        </HvTypography>
                      </div>
                    )
                  ) : (
                    ""
                  )
                }
              >
                <div>
                  <HvInput
                      id={props.parameterKey + "-input1"}
                    // ref={inputRef}
                      autocomplete="new-password"
                    disabled={currentExecutingStatus ? true : props?.groupKey === t("GENERAL_INPUTS")  &&  AC_DC_ARRESTOR_GROUP_IDS.includes(selectedTaskNodeDetails?.data?.study_resource_group_id)  ? false :!parameterDetails?.value?.isEnabled}
                    // disabled={
                    //   currentExecutingStatus || props.isProjectArchived
                    //     ? true
                    //     : (parameter?.groupKey === t("GENERAL_INPUTS") &&
                    //       AC_DC_ARRESTOR_GROUP_IDS.includes(
                    //         selectedTaskNodeDetails?.data?.study_resource_group_id
                    //       )) ?
                    //       false :
                    //       props.type !== OUTPUT &&
                    //       parameter?.value !== null &&
                    //       !parameter?.value?.isEnabled
                    // }
                    value={tempText}
                    className={`${styling.modelInputStyle} ${(props?.groupKey === t("GENERAL_INPUTS") || parameterDetails?.isArresterTable) &&  AC_DC_ARRESTOR_GROUP_IDS.includes(selectedTaskNodeDetails?.data?.study_resource_group_id)? styling.tableStyle : ""}`}
                    disableClear={true}
                    onChange={(e) => {setTempText(e.target.value); 
                      dispatch(setControlPanelDirty(true));}}
                    readOnly={(props?.groupKey === t("GENERAL_INPUTS") || parameterDetails?.isArresterTable) &&  AC_DC_ARRESTOR_GROUP_IDS.includes(selectedTaskNodeDetails?.data?.study_resource_group_id)}
                    // readOnly={
                    //     isexcutionSuccessorFailed ||
                    //     ((parameter?.isArresterTable ||
                    //       parameter?.groupKey === t("GENERAL_INPUTS")) &&
                    //       AC_DC_ARRESTOR_GROUP_IDS.includes(selectedTaskNodeDetails?.data?.study_resource_group_id))
                    //     ? true
                    //     : false
                    // }
                    onBlur={(e) => {
                      dispatch(
                        updateControlPanelValues({
                          groupKey: props.groupKey,
                          parameterKey: props.parameterKey,
                          valueKey: "value",
                          updateKey: "value",
                          value: e.target.value,
                        })
                      );
                    }}
                    endAdornment={
                      // !currentExecutingStatus &&
                      // !props.isIntregrator && (
                      <DropRightXS
                        className={styling.inputEditIconStyle}
                        onClick={() => { setShowTextModel(true) }}
                      />
                    }
                    onKeyDown={(event) => {
                      if (event.key === ARROWDOWN || event.key === ARROWUP)
                        keyDownHandler(event, props?.parameterKey, props?.groupKey);
                    }}
                  />
                </div>
              </HvTooltip>
            </div>
          ) : !parameterDetails?.value?.isVectorGenerated &&
            !parameterDetails?.value?.isFormulaGenerated ? (
            <div
              className={`${[
                parameterDetails?.errors?.length
                  ? styling.rightBase
                  : styling.bindingBackground,
              ]} ${isAggregatorPanel ? styling.rightBaseBindingAggInt : ""}`}
            >
              {
                <HvTooltip
                  className={`${styling.bindingBtnStyle}`}
                  title={
                    boundedPathValue(parameterDetails)?.toString()?.length >
                      MIN_CHAR_INPUT_LIMIT_DMT ? (
                      <HvTypography className={styling.tooltipStyle} dangerouslySetInnerHTML={{ __html: sanitize(replaceNulltoItalic(boundedPathValue(parameterDetails))) }} />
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
                      // if (
                      //   !isexcutionSuccessorFailed &&
                      //   !currentExecutingStatus &&
                      //   !props.isProjectArchived
                      // ) {
                      handleBindingRightClick(event, parameterDetails);
                      // }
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
                  className={`${[
                    parameterDetails?.errors?.length
                      ? styling.inputLinkStyle
                      : styling.bindingStyle,
                  ]} ${boundedValue(parameterDetails) === EMPTY_VAL &&
                    !isAggregatorPanel
                    ? styling.fontItalicStyle
                    : boundedValue(parameterDetails) === EMPTY_VAL &&
                      isAggregatorPanel
                      ? styling.fontAggItalicStyle
                      : ""
                    }`}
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
                  props.isProjectArchived
                    ? styling.vectoriconArchiveStyle
                    : `${parameterDetails?.value_type !== FLOAT ? "" : ""}  ${styling.vectoriconStyle
                    }`
                }
                icon={
                  <img
                    src={
                      props.isProjectArchived
                        ? ICONS.VECTORGENERATEDDISABLED
                        : ICONS.VECTORGENERATED
                    }
                  />
                }
              // disabled={
              //   parameterDetails?.value_type !== FLOAT ||
              //   isexcutionSuccessorFailed ||
              //   props.isIntregrator
              // }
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
                    className={
                      props.isProjectArchived
                        ? `${styling.modelInputStyle} ${styling.vectoroutputArchiveStyle}`
                        : `${styling.modelInputStyle} ${styling.vectoriconStyleBgc} ${styling.vectoroutputStyle}`
                    }
                    // classes={{ input: styling.outputStyle }}
                    // readOnly={
                    //   props.isIntregrator || isexcutionSuccessorFailed
                    //     ? true
                    //     : false
                    // }
                    value={resolveAlias(
                      parameterDetails?.value?.value,
                      props.inputMetaData?.aliases,
                      true
                    )}
                    endAdornment={
                      <DropRightXS
                      // className={styling.inputEditIconStyle}
                      // onClick={() => {
                      //   handleEditTextClick({
                      //     ...parameterDetails,
                      //     isEnabled: false,
                      //   });
                      // }}
                      />
                    }
                  />
                </div>
              </HvTooltip>
            </div>
          ) : (
            <div className={styling.bindingBackground}>
              <HvBadge
                category="ghost"
                className={
                  props.isProjectArchived
                    ? styling.formulaiconArchiveStyle
                    : `${parameterDetails?.value_type !== FLOAT ? "" : ""} ${styling.formulaiconStyle
                    }`
                }
                icon={
                  <img
                    src={
                      props.isProjectArchived
                        ? ICONS.FormulaIconDisabled
                        : ICONS.FORMULAICONEXECUTED
                    }
                  />
                }
              // disabled={
              //   parameterDetails?.value_type !== FLOAT ||
              //   isexcutionSuccessorFailed ||
              //   props.isIntregrator
              // }
              ></HvBadge>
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
          nodes={workSpaceNodes}
          workspaceId={workSpaceId}
          dataBindingNodes={workSpaceNodes}
          title={parameterDetails?.displayName}
          isAggrigator={isAggregatorPanel}
          isMMT={isMMTNode}
          taskLabel={selectedTaskNodeDetails?.data?.label}
          boundDataCallBack={boundDataCallBack}
        ></DataBindingView>
      )}
      {showTextModel && (
        <EditTextModelPopUp
          showTextModel={showTextModel}
          setShowTextModel={setShowTextModel}
          setIsDirty={props.setIsDirty}
          // editInputInfo={editInputInfo}
          isProjectArchived={props.isProjectArchived}
          executionStatus={props.executionStatus}
          // handleCancelDialog={handleCancelDialog}
          // updateJson={updateModelJson}
          type={props.type}
          // updateValue={updateValue}
          setTempText={setTempText}
          groupKey={props.groupKey}
          parameterKey={props.parameterKey}
          value={tempText}
          displayName={parameterDetails?.displayName}
        />
      )}
      <EditDataBindingPopup
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        id="popper"
        bindingItemData={bindingItemData}
        setOpenDataBindingDialog={setOpenDataBindingDialog}
        // path={boundedPath}
        modelData={props.modelData}
        // handleIsDirty={handleIsDirty}
        inputMetaData={props.inputMetaData}
        setUnitValue={setUnitValue}
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
        taskLabel={selectedTaskNodeDetails?.data?.label}
      />
      {openArrester && (
        <ArresterTable
          showArresterTable={openArrester}
          handleArresterTableDialogPopup={handleArresterTableDialogPopup}
          isLoading={loading}
          taskLabel={props?.taskLabel}
          setSearchParams={setSearchParams}
          setboundValue={() => props.setboundValue()}
          groupId={props?.groupId}
          boundValue={props.boundValue}
        />
      )}
    </>
  );
}

export default React.memo(ParameterInputDisplay);
