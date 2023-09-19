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
  CCOV,
  EMPTY_VAL,
  MIN_CHAR_INPUT_LIMIT_DMT,
  MIN_CHAR_OUTPUT_LIMIT_DMT,
  MMT_TASKID,
  OBJECT,
  OUTPUT,
  UC,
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
import { updateControlPanelValues, updatedBindingValueInControlPanel } from "pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import DataBindingView from "../dataBinding/DataBindingView";
import useParameterInputDisplay from "./useParameterInputDisplay";
import EditDataBindingPopup from "../dataBinding/EditDataBindingPopup";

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
    workSpaceDetails,
    parameterDetails,
    handleBindingRightClick,
    anchorEl,
    setAnchorEl,
    onEditBindingHandler
  } = useParameterInputDisplay(props);

  return (
    <>
      {parameterDetails?.value?.ui_type === "Textbox" && (
        <>
          {props.type !== OUTPUT ? (
            <>
              {!hasBinding(parameterDetails) ||
              parameterDetails?.valueKey === UC ||
              (parameterDetails?.valueKey === CCOV &&
                parameterDetails?.value?.isBinding) ? (
                <div
                  id="bindingInDataModel"
                  // className={
                  //   props.aggregatorPanel || props.isIntregrator
                  //     ? styling.bindingBtnBorder
                  //     : parameterDetails?.groupKey === t("GENERAL_INPUTS") &&
                  //       AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId)
                  //       ? styling.textboxDropdownArrester
                  //       : styling.bindingBtn
                  // }
                >
                  {!props.isIntregrator &&
                    ((parameterDetails?.isArresterTable ||
                      parameterDetails?.groupKey === t("GENERAL_INPUTS")) &&
                    AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId) ? (
                      <HvButton
                        id={props.parameterKey + "-button1"}
                        category="ghost"
                        groupKey
                        // className={`${(parameter?.isArresterTable ||
                        //   parameter?.groupKey === t("GENERAL_INPUTS")) &&
                        //   (!isexcutionSuccessorFailed ||
                        //     !currentExecutingStatus)
                        //   ? styling.tableIconStyle
                        //   : styling.tableIconDisabledStyle
                        //   }`}
                        startIcon={<img src={ICONS.BLUEARRESTERTABLE} />}
                        // readOnly={
                        //   props.type === OUTPUT || props.isIntregrator
                        // }
                        // disabled={
                        //   isexcutionSuccessorFailed || currentExecutingStatus
                        // }
                        // onClick={() => {
                        //   parameterDetails?.groupKey === t("GENERAL_INPUTS")
                        //     ? handleArresterBtnClick(
                        //       t("Arrester_Table_First_Step")
                        //     )
                        //     : handleArresterBtnClick(
                        //       t("Arrester_Table_Second_Step")
                        //     );
                        // }}
                        focusVisibleClassName={
                          appStyles.bindingButtonShadowStyles
                        }
                      ></HvButton>
                    ) : (
                      <HvButton
                        id={props.parameterKey + "-button1"}
                        category="ghost"
                        // className={`${currentExecutingStatus ||
                        //   props.isProjectArchived ||
                        //   (parameter?.value !== null &&
                        //     (parameter?.value?.value_type === STRING ||
                        //       !parameter?.value?.isEnabled))
                        //   ? styling.opacityClass
                        //   : ""
                        //   }`}
                        startIcon={<img src={ICONS.BIND} />}
                        // readOnly={
                        //   props.type === OUTPUT || props.isIntregrator
                        // }
                        // disabled={
                        //   currentExecutingStatus ||
                        //   props.isProjectArchived ||
                        //   props.isIntregrator ||
                        //   (parameter?.value !== null &&
                        //     (parameter?.value?.value_type === STRING ||
                        //       !parameter?.value?.isEnabled)) ||
                        //   isexcutionSuccessorFailed
                        // }
                        onClick={() => {
                          handleBinidngBtnClick(parameterDetails);
                        }}
                        focusVisibleClassName={
                          appStyles.bindingButtonShadowStyles
                        }
                      ></HvButton>
                    ))}
                  <HvTooltip
                    title={
                      parameterDetails?.value?.value?.toString()?.length >
                      MIN_CHAR_INPUT_LIMIT_DMT ? (
                        parameterDetails?.value?.value == null ||
                        parameterDetails?.value?.value == "" ? (
                          ""
                        ) : parameterDetails.value.value_type === OBJECT ? (
                          <HvTypography>
                            {orderSelectedObject(
                              parameterDetails?.value?.value
                            )}
                          </HvTypography>
                        ) : (
                          <div className={styling.tooltipStyling}>
                            <HvTypography>
                              {/* {handleOutputValues(parameterDetails?.value?.value)} */}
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
                        disabled={!parameterDetails?.value?.isEnabled}
                        // disabled={
                        //   currentExecutingStatus || props.isProjectArchived
                        //     ? true
                        //     : (parameter?.groupKey === t("GENERAL_INPUTS") &&
                        //       AC_DC_ARRESTOR_GROUP_IDS.includes(
                        //         props?.groupId
                        //       )) ?
                        //       false :
                        //       props.type !== OUTPUT &&
                        //       parameter?.value !== null &&
                        //       !parameter?.value?.isEnabled
                        // }
                        value={tempText}
                        // defaultValue={
                        //   parameter.value.value_type === OBJECT
                        //     ? orderSelectedObject(parameter?.value?.value)
                        //     : parameter?.value?.value
                        // }
                        // className={`${styling.modelInputStyle} ${props.isIntregrator
                        //   ? styling.modelInputStyleInt
                        //   : ""
                        //   } ${(parameter?.isArresterTable ||
                        //     parameter?.groupKey === t("GENERAL_INPUTS")) &&
                        //     AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId)
                        //     ? styling.tableStyle
                        //     : ""
                        //   } ${parameter?.value?.value === EMPTY_VAL && (inputRef?.current?.disabled || props.isIntregrator ||
                        //     isexcutionSuccessorFailed ||
                        //     ((parameter?.isArresterTable ||
                        //       parameter?.groupKey === t("GENERAL_INPUTS")) &&
                        //       AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId))) ? styling.fontAggItalicStyle : ""}`}
                        disableClear={true}
                        onChange={(e) => setTempText(e.target.value)}
                        // readOnly={
                        //   props.isIntregrator ||
                        //     isexcutionSuccessorFailed ||
                        //     ((parameter?.isArresterTable ||
                        //       parameter?.groupKey === t("GENERAL_INPUTS")) &&
                        //       AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId))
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
                            disabled={props.isIntregrator}
                            className={styling.inputEditIconStyle}
                            // onClick={() => {
                            //   handleEditTextClick(
                            //     parameter,
                            //     parameter.groupKey,
                            //     parameter.valueKey,
                            //     index,
                            //     groupIndex
                            //   );
                            // }}
                          />
                        }
                        // onKeyDown={(event) => {
                        //   if (event.key === ARROWDOWN || event.key === ARROWUP)
                        //     keyDownHandler(event, parameterDetails);
                        // }}
                      />
                    </div>
                  </HvTooltip>
                </div>
              ) : !parameterDetails?.value?.isVectorGenerated &&
                !parameterDetails?.value?.isFormulaGenerated ? (
                <div
                // className={`${[
                //   (parameterDetails.isErrorMessages &&
                //     parameterDetails.isErrorMessages.length) == true
                //     ? styling.rightBase
                //     : styling.bindingBackground,
                // ]} ${props.aggregatorPanel
                //   ? styling.rightBaseBindingAggInt
                //   : ""
                //   } ${props.isIntregrator == true
                //     ? styling.modelInputStyleInt
                //     : ""
                //   }`}
                >
                  {!props.isIntregrator && (
                    <HvTooltip
                      className={`${styling.bindingBtnStyle}`}
                      // title={
                      //   boundedPathValue(parameterDetails)?.toString()?.length >
                      //     MIN_CHAR_INPUT_LIMIT_DMT ? (
                      //     <HvTypography className={styling.tooltipStyle} dangerouslySetInnerHTML={{ __html: sanitize(replaceNulltoItalic(boundedPathValue(parameterDetails))) }} />
                      //   ) : (
                      //     ""
                      //   )
                      // }
                    >
                      <HvTypography
                        variant="link"
                        // onClick={(e) => {
                        //   handleBindNavigation(e, parameterDetails);
                        // }}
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
                  )}
                  <HvTooltip
                  // title={
                  //   boundedValue(parameterDetails)?.toString()?.length >
                  //     MIN_CHAR_INPUT_LIMIT_DMT ? (
                  //     <HvTypography className={styling.tooltipStyle}>
                  //       {boundedValue(parameterDetails)}
                  //     </HvTypography>
                  //   ) : (
                  //     ""
                  //   )
                  // }
                  >
                    <HvTypography
                      variant="link"
                      // className={`${[
                      //   (parameter?.isErrorMessages &&
                      //     parameter?.isErrorMessages.length) == true
                      //     ? styling.inputLinkStyle
                      //     : styling.bindingStyle,
                      // ]} ${props.isIntregrator ? styling.bindingStyleInt : ""
                      //   } ${boundedValue(parameter) === EMPTY_VAL && !props.aggregatorPanel ? styling.fontItalicStyle : boundedValue(parameter) === EMPTY_VAL && props.aggregatorPanel ? styling.fontAggItalicStyle : ""}`}
                    >
                      <HvOverflowTooltip
                        open={false}
                        // data={boundedValue(parameterDetails)}
                      />
                    </HvTypography>
                  </HvTooltip>
                </div>
              ) : !parameterDetails?.value?.isFormulaGenerated ? (
                <div className={styling.bindingBtn}>
                  <HvBadge
                    id="bindingAmpersandBtn"
                    category="ghost"
                    // className={
                    //   props.isProjectArchived
                    //     ? styling.vectoriconArchiveStyle
                    //     : `${parameter?.value_type !== FLOAT ? "" : ""} ${styling.vectoriconStyle
                    //     }`
                    // }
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
                        // className={
                        //   props.isProjectArchived
                        //     ? `${styling.modelInputStyle} ${styling.vectoroutputArchiveStyle}`
                        //     : `${styling.modelInputStyle} ${styling.vectoriconStyleBgc} ${styling.vectoroutputStyle}`
                        // }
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
                    // className={
                    //   props.isProjectArchived
                    //     ? styling.formulaiconArchiveStyle
                    //     : `${parameterDetails?.value_type !== FLOAT ? "" : ""} ${styling.formulaiconStyle
                    //     }`
                    // }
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
                    // className={`${styling.bindingStyle} ${formulaExpressionValues[parameter?.displayName]?.value === EMPTY_VAL ? styling.fontItalicStyle : ""}`}
                  >
                    {/* <HvOverflowTooltip
                      data={
                        formulaExpressionValues[parameterDetails?.displayName]?.value
                      }
                    /> */}
                  </HvTypography>
                </div>
              )}
            </>
          ) : (
            <div>
              <HvTooltip
                title={
                  parameterDetails?.value?.value?.toString()?.length >
                  MIN_CHAR_OUTPUT_LIMIT_DMT ? (
                    <div className={styling.tooltipStyling}>
                      <HvTypography>
                        {/* {handleOutputValues(parameterDetails?.value?.value)} */}
                      </HvTypography>
                    </div>
                  ) : (
                    ""
                  )
                }
              >
                <div>
                  <HvInput
                    id={props.parameterKey + "-output"}
                    // value={handleOutputValues(parameterDetails?.value?.value)}
                    // className={`${styling.outputProperty} ${handleOutputValues(parameter?.value?.value) === EMPTY_VAL ? styling.fontItalicStyle : ""}`}
                    disableClear={true}
                    readOnly={true}
                    // classes={
                    //   props.outputToggle
                    //     ? { input: styling.calculatedoutputStyle }
                    //     : { input: styling.outputStyle }
                    // }
                    // output-toggle={props.outputToggle}
                    endAdornment={
                      // !currentExecutingStatus &&
                      // !props.isIntregrator && (
                      <DropRightXS
                        className={styling.inputEditIconStyle}
                        // onClick={() => {
                        //   handleEditTextClick(
                        //     parameterDetails,
                        //     parameterDetails.groupKey,
                        //     parameterDetails.valueKey
                        //   );
                        // }}
                      />
                    }
                  ></HvInput>
                </div>
              </HvTooltip>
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
          // bindingItemData={bindingItemData}
          // setBindingItemData={setBindingItemData}
          // sourceNodeName={sourceNodeName}
          // setSourceNodeName={setSourceNodeName}
          nodes={workSpaceDetails?.Nodes}
          workspaceId={workSpaceDetails?.workspaceId}
          dataBindingNodes={workSpaceDetails?.Nodes}
          title={parameterDetails?.displayName}
          isAggrigator={selectedTaskNodeDetails?.nodeDetails?.data?.taskType === AGGREGATOR[0]}
          isMMT={selectedTaskNodeDetails?.nodeDetails?.data?.taskId === MMT_TASKID}
          taskLabel={selectedTaskNodeDetails?.nodeDetails?.data?.label}
          boundDataCallBack={boundDataCallBack}
        ></DataBindingView>
      )}
      <EditDataBindingPopup
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        id="popper"
        // bindingItemData={bindingItemData}
        setOpenDataBindingDialog={setOpenDataBindingDialog}
        // path={boundedPath}
        modelData={props.modelData}
        // handleIsDirty={handleIsDirty}
        inputMetaData={props.inputMetaData}
        setUnitValue={setUnitValue}
        onEdit={onEditBindingHandler}
        // onDelete={onDeleteBindingHandler}
        taskLabel={selectedTaskNodeDetails?.nodeDetails?.data?.label}
      />
    </>
  );
}

export default React.memo(ParameterInputDisplay);
