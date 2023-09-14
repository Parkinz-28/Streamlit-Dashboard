import React, { useState, useEffect, useRef } from "react";
import {
  HvButton,
  HvTypography,
  HvDropdown,
  HvGrid,
  HvCheckBox,
  HvOverflowTooltip,
  HvInput,
  HvTooltip,
  HvBadge,
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { Down } from "@hitachivantara/uikit-react-icons";
import PropTypes from "prop-types";
import { useSelector, useDispatch } from "react-redux";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  InputAdornment,
} from "@mui/material";
import { DropRightXS, Caution } from "@hitachivantara/uikit-react-icons";

import {
  OUTPUT,
  FLOAT,
  PARAMETER,
  AMPERSAND,
  MIN_CHAR_INPUT_LIMIT_DMT,
  MIN_CHAR_OUTPUT_LIMIT_DMT,
  STRING,
  UNIT_CONVERSION,
  VALUE,
  OBJECT,
  MCP_CREEPAGE_GROUP_ID,
  CONFIG_TYPE,
  AC_DC_ARRESTOR_GROUP_IDS,
  UC,
  CCOV,
  EMPTY_VAL,
  ARROWDOWN,
  ARROWUP
} from "core/constants";
import { defaultAppStyles } from "core/themes/defaultAppStyles";
import { ICONS } from "assets/icons/icons";
import { displayArrayToVector } from "core/utilities/misc";
import { taskExecutionStatus } from "core/enums";
import EditTextModelPopUp from "./dataModelTable/EditTextModelPopUp";
import useDataModel from "./useDataModel";
import DataBindingView from "./dataBinding/DataBindingView";
import EditDataBindingPopup from "./dataBinding/EditDataBindingPopup";
import { resolveAlias } from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import ArresterTable from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/ArresterTable";
import { setData, setInitialControlPanelData, setToggleTableArresterWindow } from "pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { orderSelectedObject } from "core/utilities/arresterTableUtilities";
import { replaceNulltoItalic } from "core/utilities/dataModelUtilities";
import { sanitize } from 'dompurify';

function DataModelTable(props) {
  const { t } = useTranslation();
  const inputRef = useRef(EMPTY_VAL);
  const {
    updateModelJson,
    showTextModel,
    handleEditTextClick,
    handleOutputValues,
    handleCancelDialog,
    editInputInfo,
    setShowTextModel,
    handleBinidngBtnClick,
    setOpenDataBindingDialog,
    openDataBindingDialog,
    bindingItemData,
    setBindingItemData,
    unitValue,
    setUnitValue,
    sourceNodeName,
    setSourceNodeName,
    title,
    boundDataCallBack,
    hasBinding,
    boundedPathValue,
    boundedValue,
    handleBindNavigation,
    handleBindingRightClick,
    anchorEl,
    setAnchorEl,
    boundedPath,
    handleIsDirty,
    parameter,
    setParameter,
    updateValue,
    tempText,
    setTempText,
    onEditBindingHandler,
    onDeleteBindingHandler,
    formulaExpressionValues,
    generateArresterData,
    isLoading,
    MMT_TASKID,
    keyDownHandler
  } = useDataModel(props);

  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const currentExecutingStatus =
    (workSpaceSliceInfo.nodeStatus === taskExecutionStatus.Initiated ||
      workSpaceSliceInfo.nodeStatus === taskExecutionStatus.Queued ||
      props.executionStatus === taskExecutionStatus.Calculating) &&
    !props.aggregatorPanel;
  const isexcutionSuccessorFailed =
    props.executionStatus === taskExecutionStatus.Success ||
    props.executionStatus === taskExecutionStatus.Failed;
  const [openArrester, setOpenArrester] = useState(false);
  const dispatch = useDispatch();
  const getParameterData = () => {
    const data = props?.modelData;
    if (data) {
      const getProcessedData =
        data &&
        processObjectToArray(data).sort((a, b) => {
          return a["order"] - b["order"];
        });
      setParameter(getProcessedData);
    }
  };

  const handleArresterBtnClick = (page) => {
    if (page === t("Arrester_Table_First_Step")) {
      dispatch(setToggleTableArresterWindow(false));
    } else if (page === t("Arrester_Table_Second_Step")) {
      generateArresterData();
      dispatch(setToggleTableArresterWindow(true));
    }
    dispatch(setData({ input: props.modelData }));
    dispatch(setInitialControlPanelData({ input: JSON.parse(JSON.stringify(props?.modelData)) }));
    setOpenArrester(true);
  };

  const handleArresterTableDialogPopup = () => {
    setOpenArrester(false);
  };

  useEffect(() => {
    getParameterData();
  }, [props.modelData]);
  /**
   * To Process API data from Object to Array
   */
  const processObjectToArray = (modelData) => {
    if (modelData !== undefined && modelData !== null) {
      let output = [];
      Object.entries(modelData).forEach((item) => {
        const [key, value] = item;
        if (Object.keys(value).length) {
          output.push({ ...value, groupKey: key });
        }
      });
      return output;
    }
  };

  const getToolTip = (errorMessages) => {
    return (
      <div>
        <div className={styling.headerStyles}>
          <Caution />
          <HvTypography variant="xsTitle">Data Validation</HvTypography>
        </div>
        {errorMessages.map((e) => (
          <div className={styling.bodyStyles}>
            <HvTypography
              style={{ color: "#CC0000" }}
              className={styling.bodyTextStyles}
            >
              {e}
            </HvTypography>
          </div>
        ))}
      </div>
    );
  };

  const getAccordion = () => {
    return parameter
      .sort((a, b) => a.order - b.order)
      .map((group, groupIndex) => {
        return (
          <Accordion
            className={styling.accordionHeader}
            classes={{ root: styling.accordionRoot }}
            defaultExpanded
          >
            <AccordionSummary
              expandIcon={<Down />}
              className={`${styling.accordionContainer} ${props.isIntregrator || props.aggregatorPanel
                ? styling.accordionContainerAggInt
                : ""
                }`}
            >
              <HvGrid container spacing={0}>
                <HvGrid item md={12} lg={12} xl={12}>
                  <HvTypography
                    variant={
                      props.type === OUTPUT && props.outputToggle
                        ? "disabledText"
                        : ""
                    }
                  >
                    {" "}
                    {group.displayName}
                  </HvTypography>
                </HvGrid>
              </HvGrid>
            </AccordionSummary>
            <AccordionDetails
              className={`${styling.dataAccordionTable} ${props.isIntregrator || props.aggregatorPanel
                ? styling.dataAccordionTableAggInt
                : ""
                }`}
            >
              {Object.entries(group)
                .filter((parameter) => parameter[1]?.type === PARAMETER)
                .sort((a, b) => a[1]?.order - b[1]?.order)
                .map((parameter, index) => {
                  return getCheckBoxAndParameter(
                    {
                      ...parameter[1],
                      valueKey: parameter[0],
                      groupKey: group.groupKey,
                    },
                    index,
                    groupIndex
                  );
                })}
            </AccordionDetails>
          </Accordion>
        );
      });
  };

  const getCheckBoxAndParameter = (parameter, index, groupIndex) => {
    return (
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={`${styling.rightBase}
            ${props.isIntregrator || props.aggregatorPanel
            ? styling.rightBaseAggInt
            : ""
          }`}
        data-error={
          (parameter.isErrorMessages && parameter.isErrorMessages.length) || (props.aggregatorPanel && hasBinding(parameter) && parameter.isErrorMessages)
            ? true
            : false
        }
      >
        <div
          className={
            props.aggregatorPanel
              ? styling.parameterDisplayNameAggre
              : props.isIntregrator
                ? styling.parameterDisplaNameInt
                : styling.parameterDisplayName
          }
        >
          <HvTooltip
            title={<HvTypography>{parameter?.description}</HvTypography>}
            placement="top-start"
          >
            <HvTypography
              id={parameter?.path?.split(".")[1]}
              variant={
                props.type === OUTPUT && props.outputToggle
                  ? "disabledText"
                  : ""
              }
            >
              {parameter.displayName}
            </HvTypography>
          </HvTooltip>
        </div>

        {(parameter[parameter.valueKey]?.ui_type === "Checkbox" ||
          parameter[parameter.valueKey + "cb"]?.ui_type === "Checkbox") && (
            <div
              className={`${!Object.keys(parameter).includes("guiunit") &&
                !Object.keys(parameter).includes("value")
                ? styling.checkBox
                : styling.checkBoxProperty
                } ${props.isIntregrator || props.aggregatorPanel
                  ? styling.checkBoxAggInt
                  : ""
                }`}
            >
              <HvCheckBox
                id={parameter?.path?.split(".")[1] + "-checkbox"}
                checked={
                  parameter[`${parameter.valueKey}cb`]?.value !== undefined
                    ? parameter[`${parameter.valueKey}cb`]?.value
                    : parameter[parameter.valueKey]?.value
                }
                disabled={
                  currentExecutingStatus ||
                    props.isProjectArchived ||
                    isexcutionSuccessorFailed ||
                    props.isIntregrator
                    ? true
                    : false
                }
                onChange={(e) => {
                  const value = e.target.checked;
                  updateValue(
                    value,
                    parameter.groupKey,
                    parameter.valueKey,
                    parameter[`${parameter.valueKey}cb`]?.value !== undefined
                      ? `${parameter.valueKey}cb`
                      : parameter.valueKey
                  );
                  updateModelJson(
                    parameter[`${parameter.valueKey}cb`]?.value !== undefined
                      ? parameter[`${parameter.valueKey}cb`] + ".value"
                      : parameter[parameter.valueKey] + ".value",
                    value,
                    false,
                    parameter[`${parameter.valueKey}cb`]?.value !== undefined
                      ? parameter[`${parameter.valueKey}cb`]?.rules
                      : parameter[parameter.valueKey]?.rules
                  );
                  handleIsDirty();
                }}
              />
            </div>
          )}

        {Object.keys(parameter)
          .filter((e) => e.endsWith("dat"))
          .pop() ? (
          <div
            className={
              !Object.keys(parameter).includes("guiunit") &&
                !Object.keys(parameter).includes("value")
                ? styling.singleDropDown
                : styling.dropdownProperty
            }
          >
            <HvDropdown
              id={parameter?.path?.split(".")[1] + "-dropdown1"}
              singleSelectionToggle={false}
              disabled={
                currentExecutingStatus ||
                  props.isProjectArchived ||
                  isexcutionSuccessorFailed
                  ? true
                  : !parameter[
                    Object.keys(parameter)
                      .filter((e) => e.endsWith("dat"))
                      .pop()
                  ]?.isEnabled
              }
              readOnly={isexcutionSuccessorFailed || props.isIntregrator}
              classes={{ rootList: styling.dropdownListContainerInner }}
              value={
                parameter[
                  Object.keys(parameter)
                    .filter((e) => e.endsWith("dat"))
                    .pop()
                ]?.value
              }
              values={parameter[
                Object.keys(parameter)
                  .filter((e) => e.endsWith("dat"))
                  .pop()
              ]?.options?.map((option) => {
                return {
                  label: option,
                  selected:
                    option ===
                    parameter[
                      Object.keys(parameter)
                        .filter((e) => e.endsWith("dat"))
                        .pop()
                    ]?.value,
                };
              })}
              onChange={(e) => {
                const value = e?.label;
                updateValue(
                  value,
                  parameter.groupKey,
                  parameter.valueKey,
                  Object.keys(parameter)
                    .filter((e) => e.endsWith("dat"))
                    .pop()
                );
                updateModelJson(
                  parameter[
                  Object.keys(parameter)
                    .filter((e) => e.endsWith("dat"))
                    .pop()
                  ] + ".value",
                  value,
                  false,
                  parameter[
                    Object.keys(parameter)
                      .filter((e) => e.endsWith("dat"))
                      .pop()
                  ]?.rules
                );
                handleIsDirty();
              }}
              hasTooltips={true}
              title={
                parameter[
                  Object.keys(parameter)
                    .filter((e) => e.endsWith("dat"))
                    .pop()
                ]?.value
              }
            />
          </div>
        ) : (
          parameter[parameter.valueKey] &&
          parameter[parameter.valueKey]?.ui_type === "Dropdown" &&
          (parameter?.groupKey !== t("GENERAL_INPUTS") &&
            !AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId) &&
            parameter?.valueKey !== CONFIG_TYPE &&
            !MCP_CREEPAGE_GROUP_ID?.includes(props?.groupId) ? (
            <div
              className={
                (!Object.keys(parameter).includes("guiunit") &&
                  !Object.keys(parameter).includes("value")) ||
                  (Object.keys(parameter).includes("guiunit") &&
                    !Object.keys(parameter).includes("value"))
                  ? styling.singleDropDown
                  : styling.dropdownProperty
              }
            >
              <HvDropdown
                id={parameter?.path?.split(".")[1] + "-dropdown2"}
                singleSelectionToggle={false}
                disabled={
                  currentExecutingStatus ||
                    props.isProjectArchived ||
                    props.isIntregrator ||
                    isexcutionSuccessorFailed
                    ? true
                    : !parameter[parameter.valueKey]?.isEnabled
                }
                classes={{ rootList: styling.dropdownListContainerInner }}
                value={parameter[parameter.valueKey].value}
                values={parameter[parameter.valueKey]?.options?.map(
                  (option) => {
                    return {
                      label: parameter?.guiunit
                        ? option + " " + parameter?.guiunit?.value
                        : option,
                      selected: option === parameter[parameter.valueKey]?.value,
                      value: option,
                    };
                  }
                )}
                onChange={(e) => {
                  const value = e?.value;
                  updateValue(
                    value,
                    parameter.groupKey,
                    parameter.valueKey,
                    parameter.valueKey
                  );
                  updateModelJson(
                    parameter[parameter.valueKey] + ".value",
                    value,
                    false,
                    parameter[parameter.valueKey]?.rules
                  );
                  handleIsDirty();
                }}
                hasTooltips={true}
                title={parameter[parameter.valueKey]?.value}
              />
            </div>
          ) : (
            <div
              className={
                !AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId)
                  ? styling.configTypeDropdownMCPCreep
                  : styling.textboxDropdownArrester
              }
            >
              <HvButton
                id={parameter?.path?.split(".")[1] + "-blueHighlightButton1"}
                category="ghost"
                className={`${(parameter?.isArresterTable ||
                  parameter?.groupKey === t("GENERAL_INPUTS")) &&
                  AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId) &&
                  (!isexcutionSuccessorFailed || !currentExecutingStatus)
                  ? styling.tableIconStyle
                  : styling.tableIconDisabledStyle
                  }`}
                startIcon={
                  AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId) && (
                    <img src={ICONS.BLUEARRESTERTABLE} />
                  )
                }
                readOnly={props.type === OUTPUT || props.isIntregrator}
                disabled={isexcutionSuccessorFailed || currentExecutingStatus}
                onClick={() => {
                  parameter?.groupKey === t("GENERAL_INPUTS")
                    ? handleArresterBtnClick(t("Arrester_Table_First_Step"))
                    : handleArresterBtnClick(t("Arrester_Table_Second_Step"));
                }}
                focusVisibleClassName={appStyles.bindingButtonShadowStyles}
              ></HvButton>
              <HvTypography
                id={parameter?.path?.split(".")[1] + "-dropdownArrester"}
                nowrap={true}
                className={styling.dropdownArresterStyle}
              >
                {parameter?.guiunit
                  ? parameter[parameter.valueKey]?.value +
                  " " +
                  parameter?.guiunit?.value
                  : parameter[parameter.valueKey]?.value}
              </HvTypography>
            </div>
          ))
        )}
        {parameter?.value?.ui_type === "Textbox" && (
          <>
            {props.type !== OUTPUT ? (
              <>
                {!hasBinding(parameter) ||
                  parameter?.valueKey === UC ||
                  (parameter?.valueKey === CCOV &&
                    parameter?.value?.isBinding) ? (
                  <div
                    id="bindingInDataModel"
                    className={
                      props.aggregatorPanel || props.isIntregrator
                        ? styling.bindingBtnBorder
                        : parameter?.groupKey === t("GENERAL_INPUTS") &&
                          AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId)
                          ? styling.textboxDropdownArrester
                          : styling.bindingBtn
                    }
                  >
                    {!props.isIntregrator &&
                      ((parameter?.isArresterTable ||
                        parameter?.groupKey === t("GENERAL_INPUTS")) &&
                        AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId) ? (
                        <HvButton
                          id={parameter?.path?.split(".")[1] + "-button1"}
                          category="ghost"
                          className={`${(parameter?.isArresterTable ||
                            parameter?.groupKey === t("GENERAL_INPUTS")) &&
                            (!isexcutionSuccessorFailed ||
                              !currentExecutingStatus)
                            ? styling.tableIconStyle
                            : styling.tableIconDisabledStyle
                            }`}
                          startIcon={<img src={ICONS.BLUEARRESTERTABLE} />}
                          readOnly={
                            props.type === OUTPUT || props.isIntregrator
                          }
                          disabled={
                            isexcutionSuccessorFailed || currentExecutingStatus
                          }
                          onClick={() => {
                            parameter?.groupKey === t("GENERAL_INPUTS")
                              ? handleArresterBtnClick(
                                t("Arrester_Table_First_Step")
                              )
                              : handleArresterBtnClick(
                                t("Arrester_Table_Second_Step")
                              );
                          }}
                          focusVisibleClassName={
                            appStyles.bindingButtonShadowStyles
                          }
                        ></HvButton>
                      ) : (
                        <HvButton
                          id={parameter?.path?.split(".")[1] + "-button1"}
                          category="ghost"
                          className={`${currentExecutingStatus ||
                            props.isProjectArchived ||
                            (parameter?.value !== null &&
                              (parameter?.value?.value_type === STRING ||
                                !parameter?.value?.isEnabled))
                            ? styling.opacityClass
                            : ""
                            }`}
                          startIcon={<img src={ICONS.BIND} />}
                          readOnly={
                            props.type === OUTPUT || props.isIntregrator
                          }
                          disabled={
                            currentExecutingStatus ||
                            props.isProjectArchived ||
                            props.isIntregrator ||
                            (parameter?.value !== null &&
                              (parameter?.value?.value_type === STRING ||
                                !parameter?.value?.isEnabled)) ||
                            isexcutionSuccessorFailed
                          }
                          onClick={() => {
                            handleBinidngBtnClick(parameter);
                          }}
                          focusVisibleClassName={
                            appStyles.bindingButtonShadowStyles
                          }
                        ></HvButton>
                      ))}
                    <HvTooltip
                      title={
                        parameter?.value?.value?.toString()?.length >
                          MIN_CHAR_INPUT_LIMIT_DMT ? (
                          parameter?.value?.value == null ||
                            parameter?.value?.value == "" ? (
                            ""
                          ) : parameter.value.value_type === OBJECT ? (
                            <HvTypography>
                              {orderSelectedObject(parameter?.value?.value)}
                            </HvTypography>
                          ) : (
                            <div className={styling.tooltipStyling}>
                              <HvTypography>
                                {handleOutputValues(parameter?.value?.value)}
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
                          id={parameter?.path?.split(".")[1] + "-input1"}
                          ref={inputRef}
                          disabled={
                            currentExecutingStatus || props.isProjectArchived
                              ? true
                              : (parameter?.groupKey === t("GENERAL_INPUTS") &&
                                AC_DC_ARRESTOR_GROUP_IDS.includes(
                                  props?.groupId
                                )) ?
                                false :
                                props.type !== OUTPUT &&
                                parameter?.value !== null &&
                                !parameter?.value?.isEnabled
                          }
                          value={
                            tempText.groupIndex === groupIndex &&
                              tempText.index === index &&
                              parameter.value.value_type !== OBJECT
                              ? displayArrayToVector(tempText.value)
                              : parameter.value.value_type === OBJECT
                                ? orderSelectedObject(parameter?.value?.value)
                                : parameter?.value?.isBinding
                                  ? resolveAlias(
                                    parameter?.value?.value,
                                    props.inputMetaData?.aliases
                                  )
                                  : displayArrayToVector(parameter?.value?.value)
                          }
                          defaultValue={
                            parameter.value.value_type === OBJECT
                              ? orderSelectedObject(parameter?.value?.value)
                              : parameter?.value?.value
                          }
                          className={`${styling.modelInputStyle} ${props.isIntregrator
                            ? styling.modelInputStyleInt
                            : ""
                            } ${(parameter?.isArresterTable ||
                              parameter?.groupKey === t("GENERAL_INPUTS")) &&
                              AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId)
                              ? styling.tableStyle
                              : ""
                            } ${parameter?.value?.value === EMPTY_VAL && (inputRef?.current?.disabled || props.isIntregrator ||
                              isexcutionSuccessorFailed ||
                              ((parameter?.isArresterTable ||
                                parameter?.groupKey === t("GENERAL_INPUTS")) &&
                                AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId))) ? styling.fontAggItalicStyle : ""}`}
                          disableClear={true}
                          onChange={(e) => {
                            setTempText({
                              value: e.target.value,
                              index: index,
                              groupIndex: groupIndex,
                            });
                            handleIsDirty();
                          }}
                          readOnly={
                            props.isIntregrator ||
                              isexcutionSuccessorFailed ||
                              ((parameter?.isArresterTable ||
                                parameter?.groupKey === t("GENERAL_INPUTS")) &&
                                AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId))
                              ? true
                              : false
                          }
                           onBlur={(e) => {
                            if (!isexcutionSuccessorFailed) {
                              const value = e.target.value.trim();
                              setTempText({});
                              updateValue(
                                value,
                                parameter.groupKey,
                                parameter.valueKey,
                                "value"
                              );
                              updateModelJson(parameter.value, value, true);
                            }
                          }}
                          endAdornment={
                            !currentExecutingStatus &&
                            !props.isIntregrator && (
                              <DropRightXS
                                disabled={props.isIntregrator}
                                className={styling.inputEditIconStyle}
                                onClick={() => {
                                  handleEditTextClick(
                                    parameter,
                                    parameter.groupKey,
                                    parameter.valueKey,
                                    index,
                                    groupIndex
                                  );
                                }}
                              />
                            )
                          }
                          onKeyDown={(event) => {
                            if (event.key === ARROWDOWN || event.key === ARROWUP)
                              keyDownHandler(event, parameter);
                          }}
                        />
                      </div>
                    </HvTooltip>
                  </div>
                ) : !parameter?.value?.isVectorGenerated &&
                  !parameter?.value?.isFormulaGenerated ? (
                  <div
                    className={`${[
                      (parameter.isErrorMessages &&
                        parameter.isErrorMessages.length) == true
                        ? styling.rightBase
                        : styling.bindingBackground,
                    ]} ${props.aggregatorPanel
                      ? styling.rightBaseBindingAggInt
                      : ""
                      } ${props.isIntregrator == true
                        ? styling.modelInputStyleInt
                        : ""
                      }`}
                  >
                    {!props.isIntregrator && (
                      <HvTooltip
                        className={`${styling.bindingBtnStyle}`}
                        title={
                          boundedPathValue(parameter)?.toString()?.length >
                            MIN_CHAR_INPUT_LIMIT_DMT ? (
                            <HvTypography className={styling.tooltipStyle} dangerouslySetInnerHTML={{ __html: sanitize(replaceNulltoItalic(boundedPathValue(parameter))) }} />
                          ) : (
                            ""
                          )
                        }
                      >
                        <HvTypography
                          variant="link"
                          onClick={(e) => {
                            handleBindNavigation(e, parameter);
                          }}
                          onContextMenu={(event) => {
                            if (
                              !isexcutionSuccessorFailed &&
                              !currentExecutingStatus &&
                              !props.isProjectArchived
                            ) {
                              handleBindingRightClick(event, parameter);
                            }
                          }}
                        >
                          {AMPERSAND}
                        </HvTypography>
                      </HvTooltip>
                    )}
                    <HvTooltip
                      title={
                        boundedValue(parameter)?.toString()?.length >
                          MIN_CHAR_INPUT_LIMIT_DMT ? (
                          <HvTypography className={styling.tooltipStyle}>
                            {boundedValue(parameter)}
                          </HvTypography>
                        ) : (
                          ""
                        )
                      }
                    >
                      <HvTypography
                        variant="link"
                        className={`${[
                          (parameter?.isErrorMessages &&
                            parameter?.isErrorMessages.length) == true
                            ? styling.inputLinkStyle
                            : styling.bindingStyle,
                        ]} ${props.isIntregrator ? styling.bindingStyleInt : ""
                          } ${boundedValue(parameter) === EMPTY_VAL && !props.aggregatorPanel ? styling.fontItalicStyle : boundedValue(parameter) === EMPTY_VAL && props.aggregatorPanel ? styling.fontAggItalicStyle : ""}`}
                      >
                        <HvOverflowTooltip
                          open={false}
                          data={boundedValue(parameter)}
                        />
                      </HvTypography>
                    </HvTooltip>
                  </div>
                ) : !parameter?.value?.isFormulaGenerated ? (
                  <div className={styling.bindingBtn}>
                    <HvBadge
                      id="bindingAmpersandBtn"
                      category="ghost"
                      className={
                        props.isProjectArchived
                          ? styling.vectoriconArchiveStyle
                          : `${parameter?.value_type !== FLOAT ? "" : ""} ${styling.vectoriconStyle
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
                      disabled={
                        parameter?.value_type !== FLOAT ||
                        isexcutionSuccessorFailed ||
                        props.isIntregrator
                      }
                    ></HvBadge>
                    <HvTooltip
                      title={
                        resolveAlias(
                          parameter?.value?.value,
                          props.inputMetaData?.aliases,
                          true
                        )?.toString()?.length > MIN_CHAR_INPUT_LIMIT_DMT ? (
                          <HvTypography>
                            {resolveAlias(
                              parameter?.value?.value,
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
                          classes={{ input: styling.outputStyle }}
                          readOnly={
                            props.isIntregrator || isexcutionSuccessorFailed
                              ? true
                              : false
                          }
                          value={resolveAlias(
                            parameter?.value?.value,
                            props.inputMetaData?.aliases,
                            true
                          )}
                          endAdornment={
                            <DropRightXS
                              className={styling.inputEditIconStyle}
                              onClick={() => {
                                handleEditTextClick({
                                  ...parameter,
                                  isEnabled: false,
                                });
                              }}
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
                          : `${parameter?.value_type !== FLOAT ? "" : ""} ${styling.formulaiconStyle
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
                      disabled={
                        parameter?.value_type !== FLOAT ||
                        isexcutionSuccessorFailed ||
                        props.isIntregrator
                      }
                    ></HvBadge>
                    <HvTypography
                      variant="link"
                      className={`${styling.bindingStyle} ${formulaExpressionValues[parameter?.displayName]?.value === EMPTY_VAL ? styling.fontItalicStyle : ""}`}
                    >
                      <HvOverflowTooltip
                        data={
                          formulaExpressionValues[parameter?.displayName]?.value
                        }
                      />
                    </HvTypography>
                  </div>
                )}
              </>
            ) : (
              <div>
                <HvTooltip
                  title={
                    parameter?.value?.value?.toString()?.length >
                      MIN_CHAR_OUTPUT_LIMIT_DMT ?
                      <div className={styling.tooltipStyling}>
                        <HvTypography>
                          {handleOutputValues(parameter?.value?.value)}
                        </HvTypography>
                      </div> : (
                        ""
                      )
                  }
                >
                  <div>
                    <HvInput
                      id={parameter?.path?.split(".")[1] + "-output"}
                      value={handleOutputValues(parameter?.value?.value)}
                      className={`${styling.outputProperty} ${handleOutputValues(parameter?.value?.value) === EMPTY_VAL ? styling.fontItalicStyle : ""}`}
                      disableClear={true}
                      readOnly={true}
                      classes={
                        props.outputToggle
                          ? { input: styling.calculatedoutputStyle }
                          : { input: styling.outputStyle }
                      }
                      output-toggle={props.outputToggle}
                      endAdornment={
                        !currentExecutingStatus &&
                        !props.isIntregrator && (
                          <DropRightXS
                            className={styling.inputEditIconStyle}
                            onClick={() => {
                              handleEditTextClick(
                                parameter,
                                parameter.groupKey,
                                parameter.valueKey
                              );
                            }}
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
        {Object.keys(parameter).includes("guiunit") &&
          Object.keys(parameter).includes("value") ? (
          <div>
            {props.type === OUTPUT || props.isIntregrator ? (
              <div
                className={`${styling.textboxUnit} ${props.isIntregrator ? styling.textboxUnitAgg : ""
                  }`}
              >
                {!props.outputToggle ? (
                  <HvTooltip
                    title={
                      <HvTypography>{parameter?.guiunit?.value}</HvTypography>
                    }
                  >
                    <HvTypography
                      id={parameter?.path?.split(".")[1] + "-guiunit"}
                      className={styling.outputArea}
                      nowrap={true}
                    >
                      {parameter?.guiunit?.value}
                    </HvTypography>
                  </HvTooltip>
                ) : (
                  <HvTypography
                    className={styling.outputArea}
                    variant="disabledText"
                    nowrap={true}
                  >
                    {parameter?.guiunit?.value}
                  </HvTypography>
                )}
              </div>
            ) : (
              <div
                className={
                  props.aggregatorPanel
                    ? styling.dropdownPropertyAggre
                    : parameter?.groupKey === t("GENERAL_INPUTS") &&
                      AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId)
                      ? styling.dropdownArresterProperty
                      : styling.dropdownProperty
                }
              >
                <HvDropdown
                  id={parameter?.path?.split(".")[1] + "-dropdown3"}
                  singleSelectionToggle={false}
                  classes={{ rootList: styling.dropdownListContainerInner }}
                  value={
                    parameter?.value?.unit_conversion?.targetUnitValue
                      ? parameter?.value?.unit_conversion?.targetUnitValue
                      : parameter?.guiunit?.value
                  }
                  values={parameter?.guiunit?.options.map((option) => {
                    const unitVal =
                      parameter?.value?.unit_conversion?.targetUnitValue;
                    const isBinding = parameter?.value?.isBinding;
                    if (unitVal && isBinding) {
                      return { label: option, selected: option === unitVal };
                    } else {
                      return {
                        label: option,
                        selected: option === parameter?.guiunit?.value,
                      };
                    }
                  })}
                  title={parameter?.guiunit?.value}
                  onChange={(e) => {
                    const value = e?.label;
                    updateValue(
                      value,
                      parameter?.groupKey,
                      parameter?.valueKey,
                      "guiunit"
                    );
                    handleIsDirty();
                    if (hasBinding(parameter)) {
                      updateModelJson(
                        parameter[parameter.valueKey] + ".value",
                        value,
                        false,
                        parameter[parameter.valueKey]?.rules
                      );
                    }
                  }}
                  hasTooltips={true}
                  disablePortal={false}
                  readOnly={
                    props.isIntregrator ||
                      isexcutionSuccessorFailed ||
                      (parameter?.groupKey === t("GENERAL_INPUTS") &&
                        AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId))
                      ? true
                      : false
                  }
                  disabled={
                    currentExecutingStatus || props.isProjectArchived
                      ? true
                      : props.type !== OUTPUT &&
                      !parameter?.guiunit?.isEnabled &&
                      parameter?.groupKey !== t("GENERAL_INPUTS")
                  }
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

        {parameter?.tolPctMax !== null &&
          Object.keys(parameter).includes("tolPctMax") && (
            <div className={styling.inputPropertyMinMax}>
              <HvInput
                id={parameter?.path?.split(".")[1] + "-min"}
                className={styling.inputMinBoxContainer}
                value={parameter?.tolPctMin?.value}
                defaultValue={parameter?.tolPctMin?.value}
                disableClear={true}
                placeholder={parameter.tolPctMin.placeholder_text}
                disabled={
                  currentExecutingStatus || props.isProjectArchived
                    ? true
                    : props.type !== OUTPUT &&
                    parameter?.tolPctMin !== null &&
                    !parameter?.tolPctMin?.isEnabled
                }
                onChange={(e) => {
                  updateValue(
                    e.target.value,
                    parameter.groupKey,
                    parameter.valueKey,
                    "tolPctMin"
                  );
                  handleIsDirty();
                }}
                readOnly={
                  props.isIntregrator || isexcutionSuccessorFailed
                    ? true
                    : false
                }
                onBlur={(e) => {
                  const value = e.target.value.trim();
                  updateValue(
                    value,
                    parameter.groupKey,
                    parameter.valueKey,
                    "tolPctMin"
                  );
                  updateModelJson(parameter.tolPctMin, value, true);
                }}
                endAdornment={
                  <InputAdornment className={styling.percentageIcon}>
                    %
                  </InputAdornment>
                }
              />
              <HvInput
                id={parameter?.path?.split(".")[1] + "-max"}
                className={styling.inputMaxBoxContainer}
                value={parameter?.tolPctMax?.value}
                defaultValue={parameter?.tolPctMax?.value}
                disableClear={true}
                placeholder={parameter.tolPctMax.placeholder_text}
                disabled={
                  currentExecutingStatus || props.isProjectArchived
                    ? true
                    : props.type !== OUTPUT &&
                    parameter?.tolPctMax !== null &&
                    !parameter?.tolPctMax?.isEnabled
                }
                onChange={(e) => {
                  updateValue(
                    e.target.value,
                    parameter.groupKey,
                    parameter.valueKey,
                    "tolPctMax"
                  );
                  handleIsDirty();
                }}
                readOnly={
                  props.isIntregrator || isexcutionSuccessorFailed
                    ? true
                    : false
                }
                onBlur={(e) => {
                  const value = e.target.value.trim();
                  updateValue(
                    value,
                    parameter.groupKey,
                    parameter.valueKey,
                    "tolPctMax"
                  );
                  updateModelJson(parameter.tolPctMax, value, true);
                }}
                endAdornment={
                  <InputAdornment className={styling.percentageIcon}>
                    %
                  </InputAdornment>
                }
              />
            </div>
          )}

        {props.type !== OUTPUT && !props.isIntregrator && (
          <div
            className={
              props.aggregatorPanel
                ? styling.warningIconAggr
                : styling.warningIcon
            }
          >
            {parameter.isErrorMessages && parameter.isErrorMessages.length ? (
              <HvTooltip title={getToolTip(parameter.isErrorMessages)}>
                <img src={ICONS.WARNINGTRIANGLE} />
              </HvTooltip>
            ) : (
              <div style={{ minWidth: 32 }}></div>
            )}
          </div>
        )}
      </HvGrid>
    );
  };

  const useStyles = makeStyles((theme) => ({
    disableOutput: {
      width: 200,
      marginLeft: 0,
      paddingRight: 8.5,
      display: "flex",
      justifyContent: "flex-end",
      alignContent: "center",
      flexWrap: "wrap",
      height: 32,
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    inputEditIconStyle: {
      cursor: "pointer",
      visibility: "hidden",
      "&:hover": {
        visibility: "visible",
      },
    },
    calculatedoutputStyle: {
      textAlign: "right",
      color: `${theme.hv.palette.atmosphere.atmo5}`,
    },
    tableIconStyle: {
      "&:hover": {
        backgroundColor: theme.hv.palette.semantic.sema7,
      },
      backgroundColor: theme.hv.palette.semantic.sema7,
      borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    tableIconDisabledStyle: {
      backgroundColor: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    vectoroutputStyle: {
      "& .HvBaseInput-inputRoot": {
        height: "32px",
        marginLeft: "1px",
        backgroundColor: theme.hv.palette.semantic.sema7,
      },
    },
    vectoroutputArchiveStyle: {
      "& .HvBaseInput-inputRoot": {
        height: "32px",
        marginLeft: "1px",
        backgroundColor: theme.hv.palette.atmosphere.atmo3,
      },
    },
    vectoriconArchiveStyle: {
      height: "31px",
      width: "70px",
      paddingLeft: "15px",
      backgroundColor: theme.hv.palette.atmosphere.atmo3,
    },
    vectoriconStyle: {
      height: "30px",
      width: "70px",
      paddingLeft: "15px",
      backgroundColor: theme.hv.palette.semantic.sema7,
    },
    formulaiconStyle: {
      height: "30px",
      width: "70px",
      padding: "8px 0px 0px 22px",
      backgroundColor: theme.hv.palette.semantic.sema7,
    },
    formulaiconArchiveStyle: {
      height: "30px",
      width: "70px",
      padding: "8px 0px 0px 22px",
      backgroundColor: theme.hv.palette.atmosphere.atmo3,
    },
    vectoriconStyleBgc: {
      background: theme.hv.palette.semantic.sema7,
    },
    textboxUnit: {
      height: 32,
      width: 100,
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    textboxDropdownArrester: {
      height: 32,
      width: 221,
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      background: theme.hv.palette.semantic.sema7,
      display: "flex",
      borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    configTypeDropdownMCPCreep: {
      height: 32,
      width: 221,
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      display: "flex",
    },
    textboxUnitAgg: {
      width: 60,
      border: 0,
    },
    bindingBackground: {
      display: "flex",
      alignItems: "center",
      width: 221,
      height: 31,
      justifyContent: "right",
      background: theme.hv.palette.semantic.sema7,
    },
    outputStyle: {
      textAlign: "right",
    },
    inputEditIconStyle: {
      cursor: "pointer",
      visibility: "hidden",
    },
    accordionContainer: {
      width: "100%",
      maxHeight: "32px",
      minHeight: "32px !important",
      margin: "0",
      backgroundColor: theme.hv.palette.atmosphere.atmo2,
      flexDirection: "row-reverse",
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      "&:hover": {
        "& $rightBase": {
          visibility: "visible",
        },
      },
      "& .MuiAccordionSummary-expandIconWrapper.Mui-expanded": {
        transform: "rotate(180deg)",
      },
      "& .MuiAccordionSummary-content": {
        marginLeft: theme.spacing(1),
        display: "flow-root",
      },
    },
    dropdownArresterStyle: {
      position: "relative",
      top: "0.5rem",
      marginLeft: "auto",
      right: "34px",
    },
    accordionContainerAggInt: {
      backgroundColor: `${theme.hv.palette.atmosphere.atmo6}`,
    },
    bindingBtn: {
      display: "flex",
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    bindingBtnBorder: {
      display: "flex",
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      height: "32px",
      marginLeft: 10
    },
    checkBox: {
      marginRight: 220,
      position: "relative",
      borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    checkBoxAggInt: {
      borderRight: 0,
      marginRight: 205,
    },
    checkBoxProperty: {
      marginLeft: "5px",
      position: "relative",
    },
    singleDropDown: {
      width: 221,
      "& .HvDropdown-root": {
        marginLeft: '1px'
      },
      "& .HvBaseDropdown-header": {
        border: "none",
        height: "32px",
        background: "initial",
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      },
    },
    bodyTextStyles: {
      color: theme.hv.palette.accent.acce3,
      padding: "5px",
    },
    headerStyles: {
      display: "flex",
      alignItems: "center",
      paddingBottom: "10px",
    },
    bodyStyles: {
      border: `1px solid ${theme.hv.palette.accent.acce3}`,
      display: "flex",
      marginBottom: "5px",
    },
    opacityClass: {
      opacity: "0.5",
    },
    outputArea: {
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      marginLeft: 5,
      position: "relative",
      top: 8,
    },
    dataAccordionTable: {
      padding: "0",
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    dataAccordionTableAggInt: {
      border: 0,
    },
    bindingBtnStyle: {
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      textDecoration: "none",
      height: 30,
      display: "flex",
      alignContent: "center",
      flexWrap: "wrap",
      paddingLeft: 23,
      fontSize: "small",
      flex: "auto",
      paddingRight: 23,
      background: theme.hv.palette.semantic.sema7,
      marginRight: 11
    },
    singleOutTextbox: {
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      width: 200,
      marginLeft: 0,
      height: "32px",
      paddingRight: "1.5px",
      "& .HvBaseInput-readOnly": {
        "& .HvBaseInput-inputRootFocused": {
          boxShadow: "none",
          outline: "none",
        },
      },
      "& .HvBaseInput-inputBorderContainer": {
        display: "none",
      },
      "& .HvBaseInput-root": {
        "& .HvBaseInput-inputRoot": {
          height: 31,
        },
      },
      "&:hover ": {
        "& $inputEditIconStyle": {
          visibility: "visible",
        },
      },
    },
    outText: {
      marginRight: 99,
    },
    outputProperty: {
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      width: "200px",
      marginLeft: 0,
      height: "32px",
      paddingRight: "1.5px",
      "& .HvBaseInput-inputBorderContainer": {
        display: "none",
      },
      "& .HvBaseInput-root": {
        "& .HvBaseInput-inputRoot": {
          height: 30,
          marginTop: 1,
        },
      },
      "& .HvBaseInput-readOnly": {
        "& .HvBaseInput-inputRootFocused": {
          boxShadow: "none",
          outline: "none",
        },
      },
      "&:hover ": {
        "& $inputEditIconStyle": {
          visibility: "visible",
        },
      },
    },
    inputProperty: {
      width: 150,
      marginLeft: 0,
      height: "32px",
      paddingRight: "2px",
      textAlign: "right",
      "& .HvBaseInput-inputBorderContainer": {
        display: "none",
        backgroundColor: "none",
      },
      "& .HvBaseInput-input": {
        textAlign: "right",
        marginLeft: 5,
        marginRight: 5,
      },
      "& .HvBaseInput-root": {
        background: "none",
        "& .HvBaseInput-inputRoot": {
          height: 32,
          borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        },
      },
    },
    inputPropertyMinMax: {
      marginLeft: 0,
      paddingRight: 2,
      paddingBottom: 3,
      height: 32,
      display: "flex",
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      "& .HvBaseInput-inputBorderContainer": {
        display: "none",
        backgroundColor: "none",
      },
      "& .HvBaseInput-input": {
        textAlign: "right",
        marginLeft: 5,
        marginRight: 5,
        marginTop: -2,
      },
      "& .HvBaseInput-root": {
        "& .HvBaseInput-inputRoot": {
          height: 31,
        },
      },
    },
    inputMinBoxContainer: {
      width: "80px",
      paddingLeft: "1px",
      borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    inputMaxBoxContainer: {
      paddingLeft: "1px",
      width: "79px",
      borderRight: `${theme.hv.palette.atmosphere.atmo4}`,
    },
    percentageIcon: {
      padding: "3.5px",
      marginRight: "-12px",
      alignSelf: "center",
    },
    checkBoxContainer: {
      borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      padding: "5px 16px 5px 16px",
      display: "flex",
    },
    accordionRoot: {
      borderLeft: 0,
    },
    dialogTitlePara: {
      fontSize: "14px",
      fontWeight: 400,
      lineHeight: "20px",
      letterSpacing: "0.36px",
      margin: "10px 0 15px 0",
    },
    parameterEmpty: {
      fontSize: "10px",
      fontWeight: 700,
      lineHeight: "14px",
      color: "#CCCED0",
      letterSpacing: "0.36px",
      margin: "51px 0 20px 0",
    },
    levelDropDown: {
      paddingTop: "5px",
    },
    accordionHeader: {
      margin: "0 !important",
    },
    tagsInput: {
      display: "block",
      height: "30px",
    },
    inputTagContainer: {
      marginTop: "28px",
    },
    panelRoot: {
      padding: "0",
      maxHeight: "116px",
      minHeight: "50px",
      overflow: "auto",
      position: "relative",
      marginTop: "23px",
      zIndex: "9",
      width: "100%",
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    selectionListRoot: {
      width: "100%",
      "& .HvSelectionList-listbox": {
        paddingBottom: "0",
      },
    },
    tagCheckBox: {
      padding: "3px 0",
    },
    buttonsWrapper: {
      display: "flex",
      width: "98%",
      height: "inherit",
      justifyContent: "center",
      marginRight: "10px",
      alignItems: "center",
      flexFlow: "column",
    },
    dropDown: {
      height: "110px",
    },
    emptyDropdown: {
      width: 100,
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      height: 32,
    },
    emptyDropdownAggre: {
      width: 100,
      borderLeft: "none",
      height: 32,
    },
    emptyDropdownInt: {
      width: 100,
      borderLeft: 0,
      height: 32,
    },
    dropdownProperty: {
      marginLeft: "0px",
      width: 100,
      "& .HvBaseDropdown-header": {
        marginLeft: "1px",
        border: "none",
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      },
    },
    dropdownArresterProperty: {
      marginLeft: "0px",
      width: 100,
      "& .HvBaseDropdown-header": {
        border: "none",
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        background: theme.hv.palette.semantic.sema7,
      },
    },
    dropdownPropertyAggre: {
      marginLeft: "10px",
      width: 66,
    },
    modelInputStyle: {
      width: 150,
      marginLeft: 0,
      paddingBottom: 3,
      height: 30,
      "& .HvBaseInput-inputBorderContainer": {
        display: "none",
        backgroundColor: "none",
      },
      "& .HvBaseInput-input": {
        height: "5px",
        textAlign: "right",
        marginLeft: 5,
        marginRight: 5,
      },
      "& .HvBaseInput-root": {
        "& .HvBaseInput-inputRoot": {
          height: 29,
          marginTop: 1,
        },
      },
      "&:hover ": {
        "& $inputEditIconStyle": {
          visibility: "visible",
        },
      },
    },
    modelInputStyleInt: {
      width: 228,
    },
    dropdownListContainerInner: {
      minWidth: 100,
      "& .HvDropdownList-listContainer": {
        padding: 5,
      },
    },
    rightBase: {
      display: "flex",
      justifyContent: "flex-end",
      paddingRight: "1px",
      height: "32px",
      alignItems: "center",
      borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      "&[data-error='true']": {
        background: theme.hv.palette.semantic.sema9,
        "& .HvBaseDropdown-header": {
          backgroundColor: theme.hv.palette.semantic.sema9,
        },
      },
      "&[data-error='false']": {
        "&:hover": {
          cursor: "pointer",
          background: theme.hv.palette.atmosphere.atmo3,
        },
      },
    },
    rightBaseAggInt: {
      border: 0,
      margin: "5px 0",
      paddingLeft: "10px",
      "&[data-error='true']": {
        "& .HvBaseDropdown-header": {
          backgroundColor: "none",
        },
      },
      "&[data-error='false']": {
        "&:hover": {
          cursor: "pointer",
          background: "none",
        },
      },
    },
    rightBaseBindingAggInt: {
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      paddingLeft: 0,
      margin: "5px 0",
      width: 224,
      borderRadius: 2,
      "&[data-error='true']": {
        "& .HvBaseDropdown-header": {
          backgroundColor: "none",
        },
      },
      "&[data-error='false']": {
        "&:hover": {
          cursor: "pointer",
          background: "none",
        },
      },
    },
    inputLinkStyle: {
      textDecoration: "none",
      paddingRight: 25,
      fontSize: "small",
      textAlign: "right",
      width: 150,
      color: theme.hv.palette.accent.acce1,
      fontStyle: 'italic',
      "& .HvOverflowTooltip-tooltipAnchor": {
        color: theme.hv.palette.accent.acce2,
      }
    },
    inputInlineEdit: {
      display: "flex",
      "& .HvBaseInput-readOnly": {
        "& .HvBaseInput-inputRootFocused": {
          boxShadow: "none",
          outline: "none",
        },
      },
      "& .HvButton-ghostDisabled": {
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      },
    },
    warningIcon: {
      minWidth: 30,
      display: "revert",
      height: 32,
      borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    warningIconAggr: {
      minWidth: 30,
      display: "revert",
      height: 32,
      borderLeft: "none",
    },
    parameterDisplayName: {
      flex: "auto",
      paddingLeft: 23,
      "& .HvTypography-normalText": {
        width: 170,
      },
    },
    parameterDisplayNameAggre: {
      flex: "auto",
      paddingLeft: "20px",
      width: 140,
      minWidth: 138,
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
      "& .HvTypography-normalText": {
        width: "150px",
      },
    },
    parameterDisplaNameInt: {
      flex: "auto",
      width: 280,
      overflow: "hidden",
      whiteSpace: "nowrap",
      paddingLeft: 20,
      textOverflow: "ellipsis",
    },
    bindingStyle: {
      textDecoration: "none",
      paddingRight: 35,
      fontSize: "small",
      textAlign: "right",
      width: 150,
      "& .HvOverflowTooltip-tooltipAnchor": {
        overflow: "visible !important"
      }
    },
    fontItalicStyle: {
      fontStyle: "italic"
    },
    fontAggItalicStyle: {
      fontStyle: "italic",
      textAlign: "center",
      paddingRight: 0,
      paddingLeft: 56
    }
    ,
    tooltipStyle: {
      maxHeight: 220,
      overflow: "auto !important",
      maxWidth: 450
    },
    bindingStyleInt: {
      width: 230,
      padding: "8px 5px",
      height: 34,
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      borderRadius: 2,
    },
    tableStyle: {
      "& .HvBaseInput-root": {
        "& .HvBaseInput-inputRoot": {
          height: 32,
          backgroundColor: theme.hv.palette.semantic.sema7,
          borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        },
      },
    },
    tooltipStyling: {
      maxHeight: 250,
      overflow: "auto",
      "& .HvTypography-root": {
        wordBreak: 'break-all'
      }
    }
  }));

  const styling = useStyles();
  const appStyles = defaultAppStyles();
  return (
    <>
      {getAccordion()}
      {showTextModel && (
        <EditTextModelPopUp
          setIsDirty={props.setIsDirty}
          setShowTextModel={setShowTextModel}
          editInputInfo={editInputInfo}
          showTextModel={showTextModel}
          isProjectArchived={props.isProjectArchived}
          executionStatus={props.executionStatus}
          handleCancelDialog={handleCancelDialog}
          updateJson={updateModelJson}
          type={props.type}
          updateValue={updateValue}
          setTempText={setTempText}
        />
      )}
      {openDataBindingDialog && (
        <DataBindingView
          nodes={props.nodes}
          setOpenDataBindingDialog={setOpenDataBindingDialog}
          workspaceId={props.workspaceId}
          dataBindingNodes={props.dataBindingNodes}
          openDataBindingDialog={openDataBindingDialog}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          title={title}
          isAggrigator={props.aggregatorPanel}
          searchParams={props.searchParams}
          boundDataCallBack={boundDataCallBack}
          bindingItemData={bindingItemData}
          sourceNodeName={sourceNodeName}
          setBindingItemData={setBindingItemData}
          setSourceNodeName={setSourceNodeName}
          inputMetaData={props.inputMetaData}
          isMMT={props.taskId === MMT_TASKID}
          taskLabel={props?.taskLabel}
        ></DataBindingView>
      )}
      {openArrester && (
        <ArresterTable
          workspaceId={props.workspaceId}
          nodes={props.nodes}
          showArresterTable={openArrester}
          handleArresterTableDialogPopup={handleArresterTableDialogPopup}
          taskID={props.taskId}
          isProjectArchived={props.isProjectArchived}
          inputMetaData={props.inputMetaData}
          setInputMetaData={props.setInputMetaData}
          setIsDirty={props.setIsDirty}
          isDirty={props.isDirty}
          isLoading={isLoading}
          taskLabel={props?.taskLabel}
          setSearchParams={props.setSearchParams}
          setboundValue={props.setboundValue}
          modelData={props.modelDataInputOutput}
          setModelData={props.setModelData}
          groupId={props?.groupId}
          boundValue={props.boundValue}
        />
      )}
      <EditDataBindingPopup
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        id="popper"
        bindingItemData={bindingItemData}
        setOpenDataBindingDialog={setOpenDataBindingDialog}
        path={boundedPath}
        modelData={props.modelData}
        handleIsDirty={handleIsDirty}
        inputMetaData={props.inputMetaData}
        setUnitValue={setUnitValue}
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
        taskLabel={props?.taskLabel}
      />
    </>
  );
}

DataModelTable.propTypes = {
  aggregatorPanel: PropTypes.bool,
};
DataModelTable.defaultProps = {
  aggregatorPanel: false,
};

export default React.memo(DataModelTable);
