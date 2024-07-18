import React from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import {
  HvBadge,
  HvButton,
  HvInput,
  HvOverflowTooltip,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { DropRightXS } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import {
  AC_DC_ARRESTOR_GROUP_IDS,
  AMPERSAND,
  ARROWDOWN,
  ARROWUP,
  EMPTY_VAL,
  MIN_CHAR_INPUT_LIMIT_DMT,
  OBJECT,
  FLOAT,
  COMPLEX,
  INPUT,
  ARCHIVED,
  ARRESTERTABLE,
  GENERAL_INPUTS,
  BINDING_ICON_ARRESTER_GROUP_KEY,
  ARRESTER_BLOCK_SELECTION
} from "@core/constants";
import { taskExecutionStatus, publishType } from "@core/enums";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { getParsedValues, replaceNulltoItalic } from "@core/utilities/dataModelUtilities";
import { resolveAlias } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import {
  setControlPanelDirty,
  updateControlPanelValues,
} from "@pages/workflowManagement/components/store/workspaceSlice";
import ArresterTable from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/ArresterTable";
import DataBindingView from "../dataBinding/DataBindingView";
import useParameterInputDisplay from "./useParameterInputDisplay";
import EditDataBindingPopup from "../dataBinding/EditDataBindingPopup";
import EditTextModelPopUp from "./EditTextModelPopUp";
import PropTypes from "prop-types";
import useStyles from "./styles";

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
    parameterDetails,
    handleBindingRightClick,
    anchorEl,
    setAnchorEl,
    onEditBindingHandler,
    bindingItemData,
    setBindingItemData,
    isAggregatorPanel,
    boundedValue,
    onDeleteBindingHandler,
    showTextModel,
    setShowTextModel,
    sourceNodeName,
    setSourceNodeName,
    handleBindNavigation,
    keyDownHandler,
    boundedPathValue,
    handleArresterBtnClick,
    openArrester,
    handleArresterTableDialogPopup,
    loading,
    isProjectArchived,
    inputMetaDataDetails,
    isPublished,
    workspaceOutdated,
    displayEdit,
    handleShowVectorGenerator,
    initInputKeys,
    isCanvasLocked,
    label,
    taskId,
    currentStatus,
    studyResourceGroupId
  } = useParameterInputDisplay(props);

  const isexcutionSuccessorFailed = props.nodeStatus === taskExecutionStatus.Success || props.nodeStatus === taskExecutionStatus.Failed;
  const currentExecutingStatus = props.nodeStatus === taskExecutionStatus.Initiated || props.nodeStatus === taskExecutionStatus.Queued || props.nodeStatus === taskExecutionStatus.Calculating;
  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const isPreliminaryApproved = currentStatus === publishType.Preliminary || currentStatus === publishType.Approved;
  const isArchived = useSelector((store) => store.workspaceStore.selectedProject?.projectStatus);
  const enableContextMenu = isPublished || currentExecutingStatus || isPreliminaryApproved || isexcutionSuccessorFailed  || outdatedPopup || isArchived === ARCHIVED;
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const readOnlyMode= currentExecutingStatus || isPreliminaryApproved || isexcutionSuccessorFailed || isProjectArchived || workspaceOutdated === ARCHIVED || isPublished;
  const inputReadOnlyMode = isPublished || currentExecutingStatus  || isPreliminaryApproved ||  workspaceOutdated === ARCHIVED ||
  isexcutionSuccessorFailed  || isViewerRole || isProjectArchived;

  const renderBindingButtonwithInput = () => {
  return  (
      <div
        tabIndex={-1}
        id="bindingInDataModel"
        className={
          (props?.groupKey === GENERAL_INPUTS || props?.parameterKey === ARRESTERTABLE) &&
              AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId)
              ? styling.textboxDropdownArrester
              : styling.bindingBtn
        }
      >
        { (props?.parameterKey === ARRESTERTABLE ||
          props?.groupKey === GENERAL_INPUTS) &&
          AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId) ? (
          <HvButton
            tabIndex={-1}
            id={props.parameterKey + "-button1"}
            category="ghost"
            groupKey
            className={`${!readOnlyMode
              ? styling.tableIconStyle : readOnlyMode ? styling.readOnlyMode
              : styling.tableIconDisabledStyle
              }`}
            readOnly = {readOnlyMode}
            startIcon={<img alt="" src={ICONS.BLUEARRESTERTABLE} />}
            onClick={() => {
                props?.groupKey === GENERAL_INPUTS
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
          !parameterDetails?.value?.restrictBinding && (
          <HvButton
            tabIndex={-1}
            id={props.parameterKey + "-button1"}
            category="ghost"
            className={`${currentExecutingStatus || isPreliminaryApproved ||
              ( initInputKeys !== null &&
                (!parameterDetails?.value?.isEnabled ||  workspaceOutdated === ARCHIVED ))
              ? styling.opacityClass
              : ""
              }`}
            startIcon={<img alt="" src={ICONS.BIND} 
            onClick={() => {
              handleBinidngBtnClick(parameterDetails);
            }}
            />}         
            disabled={isProjectArchived ||
              isPublished || currentExecutingStatus || isPreliminaryApproved ||
              (initInputKeys !== null &&
                (!parameterDetails?.value?.isEnabled ||  workspaceOutdated === ARCHIVED)) || isexcutionSuccessorFailed || isViewerRole
            }
            focusVisibleClassName={appStyles.bindingButtonShadowStyles}
          ></HvButton>)
        )}
        <HvTooltip
          placement="right-start"
          title={
            tempText?.toString()?.length >
              MIN_CHAR_INPUT_LIMIT_DMT ? (
                 initInputKeys?.value == null ||
                 initInputKeys?.value == "" ? (
                ""
              ) : parameterDetails?.value?.value_type === OBJECT ? (
                <HvTypography>
                  {tempText}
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
            <HvInput
              id={props.parameterKey + "-input1"}
              inputProps={{autoComplete: "off"}}
              disabled={ ((props?.parameterKey === ARRESTERTABLE || props?.groupKey === GENERAL_INPUTS) && AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId)) ? false : !parameterDetails?.value?.isEnabled}
              value={hasBinding(initInputKeys) ? resolveAlias(initInputKeys.value,
                inputMetaDataDetails?.aliases,
                true) : tempText}
              className={`${styling.modelInputStyle} 
              ${resolveAlias( initInputKeys?.value, inputMetaDataDetails?.aliases, true) === EMPTY_VAL && initInputKeys?.isBinding && props?.parameterKey !== ARRESTERTABLE ? styling.fontItalicStyle : ""}
               ${ initInputKeys?.value === EMPTY_VAL && 
                  ( isexcutionSuccessorFailed ||
                  ((parameterDetails?.isArresterTable ||
                    parameterDetails?.groupKey === GENERAL_INPUTS) &&
                    AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId))) ? styling.fontAggItalicStyle : ""}
                    ${parameterDetails?.value?.restrictBinding && styling.wideInputBox}
                    ${parameterDetails?.displayName === ARRESTER_BLOCK_SELECTION && styling.disabledBack}`}
              disableClear={true}
              onChange={(e) => {
                setTempText(e?.target?.value);
                if(!outdatedPopup){
                  dispatch(setControlPanelDirty(true));
                }

              }}
              readOnly={
                parameterDetails?.value?.isReadOnly ||
                ((props?.groupKey === GENERAL_INPUTS ||
                  props?.parameterKey === ARRESTERTABLE) &&
                  AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId)) || inputReadOnlyMode
              }
              onBlur={(e) => {   
                if (!isexcutionSuccessorFailed && !isViewerRole && !isProjectArchived && !isCanvasLocked && !isPublished) { 
                  let parsedValue = e?.target?.value;
                  if (parameterDetails?.value?.value_type === COMPLEX) {
                      parsedValue = parsedValue?.replaceAll(' ', '');
                  }
                  parsedValue = getParsedValues(parsedValue);
                  setTempText (parsedValue);
                  dispatch(
                    updateControlPanelValues({
                      groupKey: props.groupKey,
                      parameterKey: props.parameterKey,
                      keyPath:props.keyPath+'.value.value',
                      valueKey: "value",
                      updateKey: "value",
                      value: parsedValue,
                      eventType: e.type
                    })
                  );
                }
              }}
              endAdornment={
                <DropRightXS
                  className={styling.inputEditIconStyle}
                  onClick={() => { setShowTextModel(true) }}
                />
              }
              onKeyDown={(event) => {
                if (event.key === ARROWDOWN || event.key === ARROWUP)
                  keyDownHandler(event, props.parameterKey);
              }}
            />
          </div>
        </HvTooltip>
      </div>
    )
  }

  const renderBindingCells = () => {
    return (
      <div
        className={`${[
          (
            parameterDetails?.errors?.length) === true
            ? styling.rightBase
            : styling.bindingBackground,
        ]}
        ${ !parameterDetails?.value?.isEnabled && styling.disabledBindingBackground}
        `}
      >
        {
          <HvTooltip
            className={`${styling.bindingBtnStyle}`}
            title={
              boundedPathValue( initInputKeys)?.toString()?.length >
                MIN_CHAR_INPUT_LIMIT_DMT ? (
                <HvTypography className={styling.tooltipStyle} dangerouslySetInnerHTML={{ __html: (replaceNulltoItalic(boundedPathValue( initInputKeys))) }} />
              ) : (
                ""
              )
            }
          >
            <HvTypography
              variant="link"
              disabled={!parameterDetails?.value?.isEnabled}
              onContextMenu={(event) => {
                if (!enableContextMenu && !isViewerRole && parameterDetails?.value?.isEnabled && !isCanvasLocked) {
                  handleBindingRightClick(event,initInputKeys, parameterDetails);
                }
              }}
            >
              <HvButton
                classes={{root: styling.bindedBtnStyle}}
                className={styling.bindingBtnStyle}
                category="ghost"
                onClick={(e) => {
                  handleBindNavigation(e,   initInputKeys);
              }}
              >
                  {AMPERSAND}
              </HvButton>
            </HvTypography>
          </HvTooltip>
        }
        <HvTooltip
          title={
            boundedValue( initInputKeys)?.toString()?.length >
              MIN_CHAR_INPUT_LIMIT_DMT ? (
              <HvTypography className={styling.tooltipStyle}>
                {boundedValue( initInputKeys)}
              </HvTypography>
            ) : (
              ""
            )
          }
        >
          <HvTypography
            variant="link"
            className={`${(parameterDetails?.errors?.length) === true ? styling.inputLinkStyle : styling.bindingStyle} 
                        ${boundedValue( initInputKeys) === EMPTY_VAL ? styling.fontItalicStyle : ""}`}
          >
            <HvOverflowTooltip
              open={false}
              data={boundedValue( initInputKeys)}
            />
          </HvTypography>
        </HvTooltip>
      </div>
    )
  }

  const renderVectorGeneratorButton = () => {
   return (
      <div className={styling.bindingBtn}>
        <HvBadge
          id="bindingAmpersandBtn"
          category="ghost"
          className={
              !parameterDetails?.value?.isEnabled
              ? styling.vectoriconArchiveStyle
              : styling.vectoriconStyle
          }
          icon={
            <img
              alt=""
              src={
                 ICONS.VECTORGENERATED
              }                 
            />
          }
          onClick={() => {
              !currentExecutingStatus && parameterDetails?.value?.isEnabled &&
                handleShowVectorGenerator(true);
              }} 
          disabled={
            parameterDetails.value_type !== FLOAT 
          }
          style={{
            cursor: currentExecutingStatus ?  'not-allowed' : ''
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
                !parameterDetails?.value?.isEnabled
                  ? `${styling.modelInputStyle} ${styling.vectoroutputArchiveStyle}`
                  : `${styling.modelInputStyle} ${styling.vectoriconStyleBgc} ${styling.vectoroutputStyle}`
              }
              readOnly={
                isexcutionSuccessorFailed
              }
              value={resolveAlias(
                initInputKeys?.value,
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
    )
  }

  const renderFormulaIconButton = () => {
   return (
      <div className={styling.bindingBackground}>
        <HvTooltip
          title={<HvTypography>{inputMetaDataDetails?.formulas?.[parameterDetails?.displayName]?.formula}</HvTypography>}
        >
          <HvButton
            category="ghost"
            className={
                styling.formulabtn
            }
            startIcon={
              <img
                alt="formulaIconInControlPanel"
                src={ICONS.FORMULAICONEXECUTED}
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
          className={`${styling.bindingStyle} ${inputMetaDataDetails?.formulas?.[parameterDetails?.displayName]?.value === EMPTY_VAL || inputMetaDataDetails?.formulas?.[parameterDetails?.displayName]?.value === null ? styling.fontItalicStyle : ""}`}
        >
          <HvOverflowTooltip
            data={
              inputMetaDataDetails?.formulas?.[parameterDetails?.displayName]?.value === null ? EMPTY_VAL : inputMetaDataDetails?.formulas?.[parameterDetails?.displayName]?.value
            }
          />
        </HvTypography>
      </div>
    )
  }
  return (
    <>
     {(
        !hasBinding(initInputKeys) || (BINDING_ICON_ARRESTER_GROUP_KEY.includes(props?.parameterKey) && initInputKeys?.isBinding)
          ? renderBindingButtonwithInput() : !initInputKeys?.isVectorGenerated && !initInputKeys?.isFormulaGenerated ?
          renderBindingCells() : !initInputKeys?.isFormulaGenerated ? renderVectorGeneratorButton() : renderFormulaIconButton()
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
          title={parameterDetails?.displayName}
          isAggrigator={isAggregatorPanel}
          taskLabel={label}
          boundDataCallBack={boundDataCallBack}
          valueType={parameterDetails?.value?.value_type}
          parameterDetails={parameterDetails}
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
          keyPath={props?.keyPath}
          displayName={parameterDetails?.displayName}
          isVectorGenerated={parameterDetails?.value?.isVectorGenerated || false}
          targetTaskId={taskId}
          isEnabled={parameterDetails?.value?.isEnabled}
          valueType={parameterDetails?.value?.value_type}
          isPublished={isPublished}
          parameterDetails={parameterDetails}
          inputMetaDataDetails={inputMetaDataDetails}
          initInputKeys = {initInputKeys}
        />
      )}
      {anchorEl !== null && <EditDataBindingPopup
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
        taskLabel={label}
        displayEdit={displayEdit}
      />}
      {openArrester && (
        <ArresterTable
          showArresterTable={openArrester}
          handleArresterTableDialogPopup={handleArresterTableDialogPopup}
          isLoading={loading}
          taskLabel={label}
          groupId={props?.groupId}
          boundValue={props.boundValue}
          groupKey={props?.groupKey}
        />
      )}
    </>
  );
}

ParameterInputDisplay.propTypes = {
  parameterKey: PropTypes.string,
  initInputValues: PropTypes.object,
  groupKey: PropTypes.string,
  keyPath: PropTypes.string,
  isProjectArchived: PropTypes.bool,
};

ParameterInputDisplay.defaultProps = {
  keyPath: undefined
};
export default React.memo(ParameterInputDisplay);
