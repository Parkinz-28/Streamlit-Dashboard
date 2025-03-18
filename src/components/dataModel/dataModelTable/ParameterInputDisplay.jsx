import React, { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import {
  HvOverflowTooltip,
  HvTooltip,
  HvTypography,
  HvButton,
  theme
} from "@hitachivantara/uikit-react-core";
import { DropRightXS, Function, Table } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import {
  ARROWDOWN,
  ARROWUP,
  EMPTY_VAL,
  MIN_CHAR_INPUT_LIMIT_DMT,
  OBJECT,
  COMPLEX,
  INPUT,
  ARRESTERTABLE,
  GENERAL_INPUTS,
  BINDING_ICON_ARRESTER_GROUP_KEY,
  ARRESTER_BLOCK_SELECTION,
  CONTROL_PANEL_ID
} from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { getParsedValues, addSpaceAfterCommas } from "@core/utilities/dataModelUtilities";
import {
  setControlPanelDirty,
  updateControlPanelValues,
} from "@pages/workflowManagement/components/store/workspaceSlice";
import ArresterTable from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/ArresterTable";
import DataBindingView from "../dataBinding/DataBindingView";
import useParameterInputDisplay from "./useParameterInputDisplay";
import metaDataService from '@core/utilities/metaDataService';
import EditDataBindingPopup from "../dataBinding/EditDataBindingPopup";
import EditTextModelPopUp from "./EditTextModelPopUp";
import PropTypes from "prop-types";
import styles from "./styles";
import { HvInputWrapper, HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import useHandleTaskNodeBindNavigation from "./useHandleTaskNodeBindNavigation";
import BoundIcon from "@components/boundIcon/BoundIcon";
import { useReferencedUnmountAction } from "@customHooks/useReferencedUnmountAction";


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
    onDeleteBindingHandler,
    showTextModel,
    setShowTextModel,
    sourceNodeName,
    setSourceNodeName,
    keyDownHandler,
    handleArresterBtnClick,
    openArrester,
    handleArresterTableDialogPopup,
    loading,
    inputMetaDataDetails,
    isCanvasLocked,
    displayEdit,
    handleShowVectorGenerator,
    initInputKeys,
    label,
    setSourceNodeId,
    sourceNodeId,
    handleBinidngBtnClick,
    isArresterTask
  } = useParameterInputDisplay(props);

  const isexcutionSuccessorFailed = props.nodeStatus === taskExecutionStatus.Success || props.nodeStatus === taskExecutionStatus.Failed;
  const currentExecutingStatus = props.nodeStatus === taskExecutionStatus.Initiated || props.nodeStatus === taskExecutionStatus.Queued || props.nodeStatus === taskExecutionStatus.Calculating;
  const inputReadOnlyMode = currentExecutingStatus  ||  isCanvasLocked || isexcutionSuccessorFailed;
  const { isSourceNodeDeleted, isSourceParamDeleted } = metaDataService(inputMetaDataDetails);
  const { getControlPermission } = useControlPermissionService();
  // method to handle navigation on binded node 
  const { validateAndNavigateToNode } = useHandleTaskNodeBindNavigation()
  const hasAccessPermission = getControlPermission(AccessData.canvasAccess.accessId);
  const bindingButtonPermission = getControlPermission(AccessData.inputPanelAccess.accessId);
  
  // for use in cleanup function to update redux state if it has undispatched changes
  const hasUnDispatchedChangesRef = useRef(false);

  const updateValueInStore = (inputTextValue) => {
    if (hasAccessPermission && !isexcutionSuccessorFailed && !isCanvasLocked) { 
      let parsedValue = inputTextValue;
      if (parameterDetails?.value?.value_type === COMPLEX) {
          parsedValue = parsedValue?.replaceAll(' ', '');
      }
      parsedValue = getParsedValues(parsedValue);
      setParameterInputVal(parsedValue);
      dispatch(
        updateControlPanelValues({
          groupKey: props.groupKey,
          parameterKey: props.parameterKey,
          keyPath:props.keyPath+'.value.value',
          valueKey: "value",
          updateKey: "value",
          value: parsedValue,
        })
      );
      hasUnDispatchedChangesRef.current = false;
    }
  }

  // make sure that before component unmounts, that it's latest changes are sent to redux store
  // this is needed if element has focus and user scrolls a lot, thus destroying this component.
  useReferencedUnmountAction(() => {
    if (hasUnDispatchedChangesRef.current) {
      updateValueInStore(parameterInputVal);
    }
  });

  const renderBindingButtonwithInput = () => {
    const parameterOrGroupkeyCheck = (props?.parameterKey === ARRESTERTABLE || props?.groupKey === GENERAL_INPUTS) && isArresterTask;
    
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
            variant="primaryGhost"
            groupKey
            className={`${inputReadOnlyMode ? styling.readOnlyMode : styling.tableIconStyle}`}
            readOnly = {inputReadOnlyMode}
            icon
            onClick={() => {
                props?.groupKey === GENERAL_INPUTS
                ? handleArresterBtnClick(
                  t("ControlPanel.Arrester_Table_First_Step")
                )
                :parameterDetails?.errors? handleArresterBtnClick(
                  t("ControlPanel.Arrester_Table_First_Step")
                ) :  handleArresterBtnClick(
                  t("ControlPanel.Arrester_Table_Second_Step")
                );
            }}
            focusVisibleClassName={appStyles.bindingButtonShadowStyles}
            startIcon={
              <Table color={theme.colors.primary}/>
            }
          ></HvButtonWrapper>
          ) : (
          !parameterDetails?.value?.restrictBinding && (
          <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.enablement}
            andAccess={isCanvasLocked || currentExecutingStatus || (initInputKeys !== null && !parameterDetails?.value?.isEnabled) || isexcutionSuccessorFailed}
            tabIndex={-1}
            id={props.parameterKey + "-button1"}
            variant="secondaryGhost"
            className={`${currentExecutingStatus || !bindingButtonPermission ||
              ( initInputKeys !== null &&
                (!parameterDetails?.value?.isEnabled ||  isCanvasLocked ))
              ? styling.opacityClass
              : ""
              } ${!bindingButtonPermission ? styling.inputCursorIconStyle : ''}`}
            startIcon={<img alt="" 
              src={ICONS.BIND} 
              onClick={() => {
                handleBinidngBtnClick(parameterDetails);
              }}
            />}
            icon        
            focusVisibleClassName={appStyles.bindingButtonShadowStyles}
          ></HvButtonWrapper>)
        )}
        <HvTooltip
          placement="right-start"
          title={
            parameterInputVal?.length >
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
                  {parameterInputVal}
                  </HvTypography>
                </div>
              )
            ) : (
              ""
            )
          }
          containerId={CONTROL_PANEL_ID}
        >
          <div> 
            <HvInputWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
              andAccess={(parameterDetails?.value?.isReadOnly || parameterOrGroupkeyCheck || inputReadOnlyMode)}
              id={props.parameterKey + "-input1"}
              inputProps={{autoComplete: "off"}}
              disabled={ parameterOrGroupkeyCheck  ? false : !parameterDetails?.value?.isEnabled || !bindingButtonPermission}
              value={parameterInputVal}
              className={`${styling.modelInputStyle} ${!bindingButtonPermission ? styling.inputCursorIconStyle : ''}
              ${parameterInputVal === EMPTY_VAL && initInputKeys?.isBinding && props?.parameterKey !== ARRESTERTABLE ? styling.fontItalicStyle : ""}
               ${ initInputKeys?.value === EMPTY_VAL && 
                  ( isexcutionSuccessorFailed ||
                  ((parameterDetails?.isArresterTable ||
                    parameterDetails?.groupKey === GENERAL_INPUTS) &&
                    isArresterTask)) ? styling.fontAggItalicStyle : ""}
                    ${ parameterDetails?.value?.restrictBinding && styling.wideInputBox}
                    ${parameterDetails?.displayName === ARRESTER_BLOCK_SELECTION && styling.disabledBack}
                    `}
              disableClear={true}
              onChange={(e) => {
                if(hasAccessPermission){
                  setParameterInputVal(e?.target?.value);
                  if(!isCanvasLocked){
                    dispatch(setControlPanelDirty(true));
                    hasUnDispatchedChangesRef.current = true;
                  }
                }
              }}
              onBlur={(e) => {   
                updateValueInStore(e?.target?.value);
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
    const isDeleted = isSourceNodeDeleted(initInputKeys?.value) || isSourceParamDeleted(initInputKeys?.value);
    return (
      <div
      className={`${styling.bindingBackground} 
      ${parameterDetails?.errors?.length ? styling.accordionError : styling.vectoriconStyleBgc} 
      ${!parameterDetails?.value?.isEnabled && styling.disabledBindingBackground}
      ${isDeleted && styling.deletedSourceBackground}`}
      >
        {
          <HvButton
            data-automation-tag={"binded-ampersand"}
            classes={{root: styling.bindedBtnStyle}}
            className={styling.bindingBtnStyle}
            variant="secondaryGhost"
            onClick={( ) => {
              validateAndNavigateToNode(initInputKeys);
            }}
            onContextMenu={(event) => {
              if (bindingButtonPermission && !inputReadOnlyMode && 
                  parameterDetails?.value?.isEnabled && !parameterDetails?.value?.uneditableBinding) {
                event.preventDefault();
                handleBindingRightClick(event,initInputKeys, parameterDetails);
              }
            }}
          >
            <BoundIcon value={initInputKeys.value} inputMetadata={inputMetaDataDetails} tooltipContainerId={CONTROL_PANEL_ID}/>
          </HvButton>
        }
        <HvTooltip
          containerId={CONTROL_PANEL_ID}
          placement="right-start"
          classes={{
            tooltip: styling.tooltipMaxHeight
          }}
          title={
            parameterInputVal?.length >
              MIN_CHAR_INPUT_LIMIT_DMT ? (
              <HvTypography className={styling.tooltipStyle}>
                {addSpaceAfterCommas(parameterInputVal)}
              </HvTypography>
            ) : (
              ""
            )
          }
        >
          <HvTypography
            variant="link"
            className={`${(parameterDetails?.errors?.length) === true ? styling.inputLinkStyle : styling.bindingStyle} 
                    ${parameterInputVal === EMPTY_VAL ? styling.fontItalicStyle : ""}
                    ${isDeleted ? styling.deletedSourceBackground : ""}`}
          >
            <HvOverflowTooltip
              open={false}
              data={parameterInputVal}
            />
          </HvTypography>
        </HvTooltip>
      </div>
    )
  }

  const renderVectorGeneratorButton = () => {
   return (
      <div className={styling.bindingBtn}>
        <HvButtonWrapper
          id="vectorGenBtn"
          className={
              !parameterDetails?.value?.isEnabled
              ? styling.vectoriconArchiveStyle
              : styling.vectoriconStyle
          }
          onClick={() => {
              !currentExecutingStatus && parameterDetails?.value?.isEnabled &&
                handleShowVectorGenerator(true);
              }} 
          style={{
            cursor: currentExecutingStatus ?  'not-allowed' : ''
          }}
          variant="primaryGhost"
          startIcon={ 
            <img alt=""
              src={ICONS.VECTORGENERATED}              
            />
          }
        ></HvButtonWrapper>
        <HvTooltip
          containerId={CONTROL_PANEL_ID}
          title={
            parameterInputVal?.length > MIN_CHAR_INPUT_LIMIT_DMT ? (
              <HvTypography>
                {parameterInputVal}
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
              value={parameterInputVal}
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
        containerId={CONTROL_PANEL_ID}
          title={<HvTypography>{inputMetaDataDetails?.formulas?.[parameterDetails?.displayName]?.formula}</HvTypography>}
        >
         <span>
           <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.enablement}
             andAccess={currentExecutingStatus || isCanvasLocked}
             variant="primaryGhost"
             className={
               styling.formulabtn
             }
             onClick={() => props.displayFormulaDialogWindow()}
             icon
           >
             <Function color={theme.colors.primary}/>
           </HvButtonWrapper>
         </span>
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
          type={INPUT}
          groupKey={props.groupKey}
          parameterKey={props.parameterKey}
          value={parameterInputVal}
          keyPath={props.keyPath}
          displayName={parameterDetails?.displayName}
          isVectorGenerated={parameterDetails?.value?.isVectorGenerated || false}
          isEnabled={parameterDetails?.value?.isEnabled}
          valueType={parameterDetails?.value?.value_type}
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
        disablePortal={true}
      />}
      {openArrester && (
        <ArresterTable
          showArresterTable={openArrester}
          handleArresterTableDialogPopup={handleArresterTableDialogPopup}
          isLoading={loading}
        />
      )}
    </>
  );
}

ParameterInputDisplay.propTypes = {
  parameterKey: PropTypes.string,
  initInputValues: PropTypes.object,
  groupKey: PropTypes.string,
  keyPath: PropTypes.string
};

export default React.memo(ParameterInputDisplay);
