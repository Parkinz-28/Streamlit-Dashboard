import React from "react";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import {
  HvBadge,
  HvOverflowTooltip,
  HvTooltip,
  HvTypography,
  HvButton
} from "@hitachivantara/uikit-react-core";
import { DropRightXS } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import {
  AC_DC_ARRESTOR_GROUP_IDS,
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
import styles from "./styles";
import { HvInputWrapper, HvButtonWrapper, HvTypographyWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import useHandleTaskNodeBindNavigation from "./useHandleTaskNodeBindNavigation";

function ParameterInputDisplay(props) {
  const styling = styles;
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const appStyles = defaultAppStyles;
  const {
    parameterInputVal,
    setParameterInputVal,
    openDataBindingDialog,
    setOpenDataBindingDialog,
    unitValue,
    setUnitValue,
    hasBinding,
    boundDataCallBack,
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
    studyResourceGroupId,
    isViewerRole,
    outdatedPopup,
    setSourceNodeId,
    sourceNodeId,
    workSpaceNodes,
    handleBinidngBtnClick
  } = useParameterInputDisplay(props);

  const isexcutionSuccessorFailed = props.nodeStatus === taskExecutionStatus.Success || props.nodeStatus === taskExecutionStatus.Failed;
  const currentExecutingStatus = props.nodeStatus === taskExecutionStatus.Initiated || props.nodeStatus === taskExecutionStatus.Queued || props.nodeStatus === taskExecutionStatus.Calculating;
  const isPreliminaryApproved = currentStatus === publishType.Preliminary || currentStatus === publishType.Approved;
  const inputReadOnlyMode = isPublished || currentExecutingStatus  || isPreliminaryApproved ||  workspaceOutdated === ARCHIVED ||
  isexcutionSuccessorFailed  || isViewerRole || isProjectArchived;

  const { getControlPermission } = useControlPermissionService();
  // method to handle navigation on binded node 
  const { validateAndNavigateToNode } = useHandleTaskNodeBindNavigation({inputMetaDataDetails, workSpaceNodes})
  const hasAccessPermission = getControlPermission(AccessData.canvasAccess.accessId);
  const bindingButtonPermission = getControlPermission(AccessData.inputPanelAccess.accessId);
  
  const renderBindingButtonwithInput = () => {
    const parameterOrGroupkeyCheck = (props?.parameterKey === ARRESTERTABLE || props?.groupKey === GENERAL_INPUTS) && AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId);
    
    
  return  (
      <div
        tabIndex={-1}
        id="bindingInDataModel"
        className={` ${parameterOrGroupkeyCheck 
          ? styling.textboxDropdownArrester
          : styling.bindingBtn} ${!bindingButtonPermission ? styling.inputCursorIconStyle : ''}`
        }
      >
        { parameterOrGroupkeyCheck ? (
          <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.enablement}
            tabIndex={-1}
            id={props.parameterKey + "-button1"}
            variant="secondaryGhost"
            groupKey
            className={`${inputReadOnlyMode ? styling.readOnlyMode : styling.tableIconStyle}`}
            readOnly = {inputReadOnlyMode}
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
          ></HvButtonWrapper>
          ) : (
          !parameterDetails?.value?.restrictBinding && (
          <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.enablement}
            andAccess={isPublished || currentExecutingStatus || isPreliminaryApproved ||
              (initInputKeys !== null &&
                (!parameterDetails?.value?.isEnabled ||  workspaceOutdated === ARCHIVED)) || isexcutionSuccessorFailed}
            tabIndex={-1}
            id={props.parameterKey + "-button1"}
            variant="secondaryGhost"
            className={`${currentExecutingStatus || isPreliminaryApproved || !bindingButtonPermission ||
              ( initInputKeys !== null &&
                (!parameterDetails?.value?.isEnabled ||  workspaceOutdated === ARCHIVED ))
              ? styling.opacityClass
              : ""
              } ${!bindingButtonPermission ? styling.inputCursorIconStyle : ''}`}
            startIcon={<img alt="" src={ICONS.BIND} 
            onClick={() => {
              handleBinidngBtnClick(parameterDetails);
            }}
            icon
            />}         
            focusVisibleClassName={appStyles.bindingButtonShadowStyles}
          ></HvButtonWrapper>)
        )}
        <HvTooltip
          placement="right-start"
          title={
            parameterInputVal?.toString()?.length >
              MIN_CHAR_INPUT_LIMIT_DMT ? (
                 initInputKeys?.value == null ||
                 initInputKeys?.value == "" ? (
                ""
              ) : parameterDetails?.value?.value_type === OBJECT ? (
                <HvTypography>
                  {parameterInputVal}
                </HvTypography>
              ) : (
                <div className={styling.tooltipStyling}>
                  <HvTypography>
                    {parameterInputVal?.toString()}
                  </HvTypography>
                </div>
              )
            ) : (
              ""
            )
          }
        >
          <div> 
            <HvInputWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
              andAccess={(parameterDetails?.value?.isReadOnly || parameterOrGroupkeyCheck || inputReadOnlyMode)}
              id={props.parameterKey + "-input1"}
              inputProps={{autoComplete: "off"}}
              disabled={ parameterOrGroupkeyCheck  ? false : !parameterDetails?.value?.isEnabled || !bindingButtonPermission}
              value={hasBinding(initInputKeys) ? resolveAlias(initInputKeys.value,
                inputMetaDataDetails?.aliases,
                true) : parameterInputVal}
              className={`${styling.modelInputStyle} ${!bindingButtonPermission ? styling.inputCursorIconStyle : ''}
              ${resolveAlias( initInputKeys?.value, inputMetaDataDetails?.aliases, true) === EMPTY_VAL && initInputKeys?.isBinding && props?.parameterKey !== ARRESTERTABLE ? styling.fontItalicStyle : ""}
               ${ initInputKeys?.value === EMPTY_VAL && 
                  ( isexcutionSuccessorFailed ||
                  ((parameterDetails?.isArresterTable ||
                    parameterDetails?.groupKey === GENERAL_INPUTS) &&
                    AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId))) ? styling.fontAggItalicStyle : ""}
                    ${ parameterDetails?.value?.restrictBinding && styling.wideInputBox}
                    ${parameterDetails?.displayName === ARRESTER_BLOCK_SELECTION && styling.disabledBack}
                    `}
              disableClear={true}
              onChange={(e) => {
                if(hasAccessPermission){
                  setParameterInputVal(e?.target?.value);
                  if(!outdatedPopup){
                    dispatch(setControlPanelDirty(true))
                  }
                }
              }}
              onBlur={(e) => {   
                if (hasAccessPermission && !isexcutionSuccessorFailed && !isViewerRole && !isProjectArchived && !isCanvasLocked && !isPublished) { 
                  let parsedValue = e?.target?.value;
                  if (parameterDetails?.value?.value_type === COMPLEX) {
                      parsedValue = parsedValue?.replaceAll(' ', '');
                  }
                  parsedValue = getParsedValues(parsedValue);
                  setParameterInputVal (parsedValue);
                  dispatch(
                    updateControlPanelValues({
                      groupKey: props.groupKey,
                      parameterKey: props.parameterKey,
                      keyPath:props.keyPath+'.value.value',
                      valueKey: "value",
                      updateKey: "value",
                      value: parsedValue,
                      eventType: e?.type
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
              boundedPathValue(initInputKeys)?.toString()?.length >
                MIN_CHAR_INPUT_LIMIT_DMT ? (
                <HvTypography className={styling.tooltipStyle} dangerouslySetInnerHTML={{ __html: (replaceNulltoItalic(boundedPathValue(initInputKeys))) }} />
              ) : (
                ""
              )
            }
          >
            <></>
            <HvTypographyWrapper {...AccessData.inputPanelAccess} accessType={AccessType.enablement}
              variant="link"
              onContextMenu={(event) => {
                if (hasAccessPermission && !inputReadOnlyMode && parameterDetails?.value?.isEnabled ) {
                  handleBindingRightClick(event,initInputKeys, parameterDetails);
                }
              }}
            >
              <HvButton
                classes={{root: styling.bindedBtnStyle}}
                className={styling.bindingBtnStyle}
                variant="secondaryGhost"
                onClick={( ) => {
                  validateAndNavigateToNode(initInputKeys);
              }}
              >
                 <img alt="binded-value" src={ICONS.AMPERSAND} />
              </HvButton>
            </HvTypographyWrapper>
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
              inputMetaDataDetails?.aliases,
              true
            )?.toString()?.length > MIN_CHAR_INPUT_LIMIT_DMT ? (
              <HvTypography>
                {resolveAlias(
                  parameterDetails?.value?.value,
                  inputMetaDataDetails?.aliases,
                  true
                )}
              </HvTypography>
            ) : (
              ""
            )
          }
        >
          <div>
            <HvInputWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
              andAccess={isexcutionSuccessorFailed}
              disableClear={true}
              inputProps={{autoComplete: "off"}}
              className={
                !parameterDetails?.value?.isEnabled
                  ? `${styling.modelInputStyle} ${styling.vectoroutputArchiveStyle}`
                  : `${styling.modelInputStyle} ${styling.vectoriconStyleBgc} ${styling.vectoroutputStyle}`
              }
              value={resolveAlias(
                initInputKeys?.value,
                inputMetaDataDetails?.aliases,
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
          <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.enablement}
            andAccess={currentExecutingStatus || outdatedPopup}
            variant="secondaryGhost"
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
          />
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
          sourceNodeId={sourceNodeId}
          setSourceNodeId={setSourceNodeId}
          openDataBindingDialog={openDataBindingDialog}
          setOpenDataBindingDialog={setOpenDataBindingDialog}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          title={parameterDetails?.displayName}
          isAggregator={isAggregatorPanel}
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
          type={INPUT}
          groupKey={props.groupKey}
          parameterKey={props.parameterKey}
          value={parameterInputVal}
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
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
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
