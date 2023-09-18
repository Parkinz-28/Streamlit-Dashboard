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
import ParameterInputDisplay from "./ParameterInputDisplay";

function Parameter(props) {
  const styling = useStyles();
  const appStyles = defaultAppStyles();
  const parameterDetails = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.Input_jsonb[
        props.groupKey
      ][props.parameterKey]
  );
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode);

  const checkBoxDisplay =
    parameterDetails[props.parameterKey] !== undefined
      ? props.parameterKey
      : `${props.parameterKey}cb`;
  const datDisplay = Object.keys(parameterDetails)
    .filter((e) => e.endsWith("dat"))
    .pop();
  const dispatch = useDispatch();
  const { t } = useTranslation();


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
         <ParameterInputDisplay groupKey={props.groupKey} parameterKey={props.parameterKey}/>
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
                    dispatch(updateControlPanelValues({
                      groupKey: props.groupKey,
                      parameterKey: props.parameterKey,
                      valueKey: "guiunit",
                      updateKey: "value",
                      value: e?.label,
                    }));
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
          ("tolPctMax" in parameterDetails) && (
            <div className={styling.inputPropertyMinMax}>
              <HvInput
                id={props.parameterKey + "-min"}
                className={styling.inputMinBoxContainer}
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
                  dispatch(updateControlPanelValues({
                    groupKey: props.groupKey,
                    parameterKey: props.parameterKey,
                    valueKey: checkBoxDisplay,
                    updateKey: "tolPctMin",
                    value: e?.target?.value.trim(),
                  }));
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
                  dispatch(updateControlPanelValues({
                    groupKey: props.groupKey,
                    parameterKey: props.parameterKey,
                    valueKey: checkBoxDisplay,
                    updateKey: "tolPctMax",
                    value: e?.target?.value.trim(),
                  }));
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
