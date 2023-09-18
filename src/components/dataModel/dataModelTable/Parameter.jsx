import {
  HvBadge,
  HvButton,
  HvCheckBox,
  HvDropdown,
  HvGrid,
  HvInput,
  HvOverflowTooltip,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
// import {
//   removeDisabledValues,
//   setControlPanelDirty,
//   updateControlPanelConditionalRendering,
//   updateControlPanelValues,
// } from "pages/workspace/store/workspaceSlice";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
// import DropdownDisplay from "./DropdownDisplay";
// import InputBoxDisplay from "./InputBoxDisplay";
import { DropRightXS, Caution } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "assets/icons/icons";
import useStyles from "./styles";
import { updateControlPanelValues } from "pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import { defaultAppStyles } from "core/themes/defaultAppStyles";
import { AC_DC_ARRESTOR_GROUP_IDS, AMPERSAND, ARROWDOWN, ARROWUP, CCOV, CONFIG_TYPE, MCP_CREEPAGE_GROUP_ID, MIN_CHAR_INPUT_LIMIT_DMT, MIN_CHAR_OUTPUT_LIMIT_DMT, MMT_TASKID, OBJECT, OUTPUT, UC } from "core/constants";
import { InputAdornment } from "@mui/material";
import { useState } from "react";
import { resolveAlias } from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { orderSelectedObject } from "core/utilities/arresterTableUtilities";
import { sanitize } from "dompurify";
import { replaceNulltoItalic } from "core/utilities/dataModelUtilities";

function Parameter(props) {
  const styling = useStyles();
  const appStyles = defaultAppStyles();
  const [tempText, setTempText] = useState("");
  const parameterDetails = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.Input_jsonb[
        props.groupKey
      ][props.parameterKey]
  );
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode);
  useEffect(() => {
    setTempText(
      parameterDetails?.value?.value_type === OBJECT
        ? orderSelectedObject(parameterDetails?.value?.value)
        : parameterDetails?.value?.value
    );
  }, [parameterDetails]);

  const checkBoxDisplay =
    parameterDetails[props.parameterKey] !== undefined
      ? props.parameterKey
      : `${props.parameterKey}cb`;
  const datDisplay = Object.keys(parameterDetails)
    .filter((e) => e.endsWith("dat"))
    .pop();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const hasBinding = (item) => {
    return item?.binding?.path || item?.value?.isFormulaGenerated || item?.value?.isBinding || item?.value?.isVectorGenerated;
  }


  const getToolTip = (errorMessages) => {
    return (
      <div>
        {/* <div className={styling.headerStyles}> */}
        <Caution />
        <HvTypography variant="xsTitle">Data Validation</HvTypography>
        {/* </div> */}
        {/* {errorMessages.map((e) => (
          <div className={styling.bodyStyles}>
            <HvTypography
              style={{ color: "#CC0000" }}
              className={styling.bodyTextStyles}
            >
              {e}
            </HvTypography>
          </div>
        ))} */}
      </div>
    );
  };

  return (
    <HvGrid container spacing={0}>
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        spacing={0}
        style={{
          display: "flex",
          height: "32px",
          alignItems: "center",
        }}
      >
        <div
          style={{
            flex: "auto",
            "& .HvTypography-normalText": {
              width: 170,
            },
          }}
        >
          <HvTooltip
            title={<HvTypography>{parameterDetails?.description}</HvTypography>}
            placement="top-start"
          >
            <HvTypography id={parameterDetails?.displayName}>
              {parameterDetails?.displayName}
            </HvTypography>
          </HvTooltip>
        </div>
        {parameterDetails[checkBoxDisplay]?.ui_type === "Checkbox" && (
          <div
            className={`${
              !("guiunit" in parameterDetails) && !"value" in parameterDetails
                ? styling.checkBox
                : styling.checkBoxProperty
            }`}
          >
            <HvCheckBox
              id={
                parameterDetails[checkBoxDisplay]?.path?.split(".")[1] +
                "-checkbox"
              }
              checked={parameterDetails[checkBoxDisplay]?.value}
              disabled={false}
              onChange={(e) => {
                dispatch(
                  updateControlPanelValues({
                    groupKey: props.groupKey,
                    parameterKey: props.parameterKey,
                    valueKey: checkBoxDisplay,
                    updateKey: "value",
                    value: e.target.checked,
                  })
                );
              }}
            />
          </div>
        )}
        {datDisplay ? (
          <div
            className={
              !("guiunit" in parameterDetails) && !("value" in parameterDetails)
                ? styling.singleDropDown
                : styling.dropdownProperty
            }
          >
            <HvDropdown
              id={props.parameterKey + "-dropdown1"}
              singleSelectionToggle={false}
              disabled={!parameterDetails[datDisplay]?.isEnabled}
              // readOnly={isexcutionSuccessorFailed || props.isIntregrator}
              classes={{ rootList: styling.dropdownListContainerInner }}
              value={parameterDetails[datDisplay]?.value}
              values={parameterDetails[datDisplay]?.options?.map((option) => {
                return {
                  label: option,
                  selected: option === parameterDetails[datDisplay]?.value,
                };
              })}
              onChange={(e) => {
                dispatch(
                  updateControlPanelValues({
                    groupKey: props.groupKey,
                    parameterKey: props.parameterKey,
                    valueKey: datDisplay,
                    updateKey: "value",
                    value: e?.label,
                  })
                );
              }}
              hasTooltips={true}
              title={parameterDetails[datDisplay]?.value}
            />
          </div>
        ) : parameterDetails[props.parameterKey] &&
          parameterDetails[props.parameterKey]?.ui_type === "Dropdown" &&
          (parameterDetails?.groupKey !== t("GENERAL_INPUTS") &&
            !AC_DC_ARRESTOR_GROUP_IDS.includes(selectedTaskNodeDetails?.nodeDetails?.data?.study_resource_group_id) &&
            parameterDetails?.valueKey !== CONFIG_TYPE &&
            !MCP_CREEPAGE_GROUP_ID?.includes(selectedTaskNodeDetails?.nodeDetails?.data?.study_resource_group_id) ?             <div
            className={
              (!("guiunit" in parameterDetails) &&
                !("value" in parameterDetails)) ||
                (("guiunit" in parameterDetails) &&
                  !("value" in parameterDetails))
                ? styling.singleDropDown
                : styling.dropdownProperty
            }
          >
            <HvDropdown
              id={props.parameterKey + "-dropdown2"}
              singleSelectionToggle={false}
              // disabled={
              //   currentExecutingStatus ||
              //     props.isProjectArchived ||
              //     props.isIntregrator ||
              //     isexcutionSuccessorFailed
              //     ? true
              //     : !parameter[parameter.valueKey]?.isEnabled
              // }
              classes={{ rootList: styling.dropdownListContainerInner }}
              value={parameterDetails[props.parameterKey].value}
              values={parameterDetails[props.parameterKey]?.options?.map(
                (option) => {
                  return {
                    label: parameterDetails?.guiunit
                      ? option + " " + parameterDetails?.guiunit?.value
                      : option,
                    selected: option === parameterDetails[props.parameterKey]?.value,
                    value: option,
                  };
                }
              )}
              onChange={(e) => {
                const value = e?.value;
                dispatch(
                  updateControlPanelValues({
                    groupKey: props.groupKey,
                    parameterKey: props.parameterKey,
                    valueKey: datDisplay,
                    updateKey: "value",
                    value: e?.value,
                  })
                );
              }}
              hasTooltips={true}
              title={parameterDetails[props.parameterKey]?.value}
            />
          </div>  : (
          <div
          // className={
          //   !AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId)
          //     ? styling.configTypeDropdownMCPCreep
          //     : styling.textboxDropdownArrester
          // }
          >
            <HvButton
              id={props.parameterKey + "-blueHighlightButton1"}
              category="ghost"
              // className={`${(parameter?.isArresterTable ||
              //   parameter?.groupKey === t("GENERAL_INPUTS")) &&
              //   AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId) &&
              //   (!isexcutionSuccessorFailed || !currentExecutingStatus)
              //   ? styling.tableIconStyle
              //   : styling.tableIconDisabledStyle
              //   }`}
              // startIcon={
              //   AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId) && (
              //     <img src={ICONS.BLUEARRESTERTABLE} />
              //   )
              // }
              readOnly={false}
              disabled={false}
              // onClick={() => {
              //   parameter?.groupKey === t("GENERAL_INPUTS")
              //     ? handleArresterBtnClick(t("Arrester_Table_First_Step"))
              //     : handleArresterBtnClick(t("Arrester_Table_Second_Step"));
              // }}
              focusVisibleClassName={appStyles.bindingButtonShadowStyles}
            ></HvButton>
            <HvTypography
              id={props.parameterKey + "-dropdownArrester"}
              nowrap={true}
              className={styling.dropdownArresterStyle}
            >
              {parameterDetails?.guiunit
                ? parameterDetails[props.parameterKey]?.value +
                  " " +
                  parameterDetails?.guiunit?.value
                : parameterDetails[props.parameterKey]?.value}
            </HvTypography>
          </div>))}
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
                          category="ghost"groupKey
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
                          // onClick={() => {
                          //   handleBinidngBtnClick(parameterDetails);
                          // }}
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
                              {orderSelectedObject(parameterDetails?.value?.value)}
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
                          onChange={((e) => setTempText(e.target.value))}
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
                              (<DropRightXS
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
                            )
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
                          // onContextMenu={(event) => {
                          //   if (
                          //     !isexcutionSuccessorFailed &&
                          //     !currentExecutingStatus &&
                          //     !props.isProjectArchived
                          //   ) {
                          //     handleBindingRightClick(event, parameterDetails);
                          //   }
                          // }}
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
                      MIN_CHAR_OUTPUT_LIMIT_DMT ?
                      <div className={styling.tooltipStyling}>
                        <HvTypography>
                          {/* {handleOutputValues(parameterDetails?.value?.value)} */}
                        </HvTypography>
                      </div> : (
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
                          (<DropRightXS
                            className={styling.inputEditIconStyle}
                            // onClick={() => {
                            //   handleEditTextClick(
                            //     parameterDetails,
                            //     parameterDetails.groupKey,
                            //     parameterDetails.valueKey
                            //   );
                            // }}
                          />
                        )
                      }
                    ></HvInput>
                  </div>
                </HvTooltip>
              </div>
            )}
          </>
        )}
         {("guiunit" in parameterDetails) &&
          ("value" in parameterDetails) ? (
          <div>
            {false ? (
              <div
                className={`${styling.textboxUnit} ${props.isIntregrator ? styling.textboxUnitAgg : ""
                  }`}
              >
                {!props.outputToggle ? (
                  <HvTooltip
                    title={
                      <HvTypography>{parameterDetails?.guiunit?.value}</HvTypography>
                    }
                  >
                    <HvTypography
                      id={props.parameterKey + "-guiunit"}
                      className={styling.outputArea}
                      nowrap={true}
                    >
                      {parameterDetails?.guiunit?.value}
                    </HvTypography>
                  </HvTooltip>
                ) : (
                  <HvTypography
                    className={styling.outputArea}
                    variant="disabledText"
                    nowrap={true}
                  >
                    {parameterDetails?.guiunit?.value}
                  </HvTypography>
                )}
              </div>
            ) : (
              <div
                // className={
                //   props.aggregatorPanel
                //     ? styling.dropdownPropertyAggre
                //     : parameterDetails?.groupKey === t("GENERAL_INPUTS") &&
                //       AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId)
                //       ? styling.dropdownArresterProperty
                //       : styling.dropdownProperty
                // }
              >
                <HvDropdown
                  id={props.parameterKey + "-dropdown3"}
                  singleSelectionToggle={false}
                  classes={{ rootList: styling.dropdownListContainerInner }}
                  value={
                    parameterDetails?.value?.unit_conversion?.targetUnitValue
                      ? parameterDetails?.value?.unit_conversion?.targetUnitValue
                      : parameterDetails?.guiunit?.value
                  }
                  values={parameterDetails?.guiunit?.options.map((option) => {
                    const unitVal =
                      parameterDetails?.value?.unit_conversion?.targetUnitValue;
                    const isBinding = parameterDetails?.value?.isBinding;
                    if (unitVal && isBinding) {
                      return { label: option, selected: option === unitVal };
                    } else {
                      return {
                        label: option,
                        selected: option === parameterDetails?.guiunit?.value,
                      };
                    }
                  })}
                  title={parameterDetails?.guiunit?.value}
                  onChange={(e) => {
                    const value = e?.label;
                    updateControlPanelValues({
                      groupKey: props.groupKey,
                      parameterKey: props.parameterKey,
                      valueKey: checkBoxDisplay,
                      updateKey: "guiunit",
                      value: e?.label,
                    });
                  }}
                  hasTooltips={true}
                  disablePortal={false}
                  // readOnly={
                  //   props.isIntregrator ||
                  //     isexcutionSuccessorFailed ||
                  //     (parameterDetails?.groupKey === t("GENERAL_INPUTS") &&
                  //       AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId))
                  //     ? true
                  //     : false
                  // }
                  // disabled={
                  //   currentExecutingStatus || props.isProjectArchived
                  //     ? true
                  //     : props.type !== OUTPUT &&
                  //     !parameterDetails?.guiunit?.isEnabled &&
                  //     parameterDetails?.groupKey !== t("GENERAL_INPUTS")
                  // }
                />
              </div>
            )}
          </div>
        ) : props.taskId !== MMT_TASKID ? (
          <div
            className={
              props.aggregatorPanel
                ? styling.emptyDropdownAggre
                : props.isIntregrator
                  ? styling.emptyDropdownInt
                  : styling.emptyDropdown
            }
          ></div>
        ) : (
          ""
        )}
        {parameterDetails?.tolPctMax !== null &&
          Object.keys(parameterDetails).includes("tolPctMax") && (
            <div className={styling.inputPropertyMinMax}>
              <HvInput
                id={props.parameterKey + "-min"}
                className={styling.inputMinBoxContainer}
                value={parameterDetails?.tolPctMin?.value}
                defaultValue={parameterDetails?.tolPctMin?.value}
                disableClear={true}
                placeholder={parameterDetails.tolPctMin.placeholder_text}
                // disabled={
                //   currentExecutingStatus || props.isProjectArchived
                //     ? true
                //     : props.type !== OUTPUT &&
                //     parameterDetails?.tolPctMin !== null &&
                //     !parameterDetails?.tolPctMin?.isEnabled
                // }
                // onChange={(e) => {
                //   updateValue(
                //     e.target.value,
                //     parameter.groupKey,
                //     parameter.valueKey,
                //     "tolPctMin"
                //   );
                //   handleIsDirty();
                // }}
                // readOnly={
                //   props.isIntregrator || isexcutionSuccessorFailed
                //     ? true
                //     : false
                // }
                onBlur={(e) => {
                  const value = e.target.value.trim();
                  updateControlPanelValues({
                    groupKey: props.groupKey,
                    parameterKey: props.parameterKey,
                    valueKey: checkBoxDisplay,
                    updateKey: "tolPctMin",
                    value: e?.target?.value.trim(),
                  });
                }}
                endAdornment={
                  <InputAdornment className={styling.percentageIcon}>
                    %
                  </InputAdornment>
                }
              />
              <HvInput
                id={props.parameterKey + "-max"}
                className={styling.inputMaxBoxContainer}
                value={parameterDetails?.tolPctMax?.value}
                defaultValue={parameterDetails?.tolPctMax?.value}
                disableClear={true}
                placeholder={parameterDetails.tolPctMax.placeholder_text}
                // disabled={
                //   currentExecutingStatus || props.isProjectArchived
                //     ? true
                //     : props.type !== OUTPUT &&
                //     parameter?.tolPctMax !== null &&
                //     !parameter?.tolPctMax?.isEnabled
                // }
                // onChange={(e) => {
                  
                // }}
                // readOnly={
                //   props.isIntregrator || isexcutionSuccessorFailed
                //     ? true
                //     : false
                // }
                onBlur={(e) => {
                  const value = e.target.value.trim();
                  updateControlPanelValues({
                    groupKey: props.groupKey,
                    parameterKey: props.parameterKey,
                    valueKey: checkBoxDisplay,
                    updateKey: "tolPctMax",
                    value: e?.target?.value.trim(),
                  });
                }}
                endAdornment={
                  <InputAdornment className={styling.percentageIcon}>
                    %
                  </InputAdornment>
                }
              />
            </div>
          )}
        {<div
            // className={
            //   props.aggregatorPanel
            //     ? styling.warningIconAggr
            //     : styling.warningIcon
            // }
          >
            {parameterDetails.isErrorMessages && parameterDetails.isErrorMessages.length ? (
              <HvTooltip title={getToolTip(parameterDetails.isErrorMessages)}>
                <img src={ICONS.WARNINGTRIANGLE} />
              </HvTooltip>
            ) : (
              <div style={{ minWidth: 32 }}></div>
            )}
          </div>}
      </HvGrid>
    </HvGrid>
  );
}

export default React.memo(Parameter);
