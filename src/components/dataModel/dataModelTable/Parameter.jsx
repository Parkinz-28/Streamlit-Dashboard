import {
  HvButton,
  HvGrid,
  HvInput,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Caution } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "assets/icons/icons";
import useStyles from "./styles";
import { updateControlPanelValues } from "pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import { defaultAppStyles } from "core/themes/defaultAppStyles";
import {
  AC_DC_ARRESTOR_GROUP_IDS,
  AGGREGATOR,
  CONFIG_TYPE,
  DAT,
  DROPDOWN,
  INTEGRATOR,
  MCP_CREEPAGE_GROUP_ID,
  MMT_TASKID,
  OBJECT
} from "core/constants";
import { InputAdornment } from "@mui/material";
import { useTranslation } from "react-i18next";
import { orderSelectedObject } from "core/utilities/arresterTableUtilities";
import ParameterInputDisplay from "./ParameterInputDisplay";
import CheckBoxControl from "./CheckBoxControl";
import DropDownControl from "./DropDownControl";
import { taskExecutionStatus, publishType } from "core/enums";
import { getParsedValues } from "core/utilities/dataModelUtilities";

function Parameter(props) {
  const styling = useStyles();
  const appStyles = defaultAppStyles();
  const {
    groupKey,
    parameterKey,
    isIntregrator,
    isProjectArchived,
    outputToggle,
    aggregatorPanel,
    type
  } = props;
  const studyResourceGroupId = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode?.nodeDetails?.data
        ?.study_resource_group_id
  );
  const taskId = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.taskId
  );
  const parameterDetails = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.Input_jsonb[groupKey][
        parameterKey
      ]
  );
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const InputValue =
    parameterDetails?.value?.value_type === OBJECT
      ? orderSelectedObject(parameterDetails?.value?.value)
      : parameterDetails?.value?.value;

  const checkBoxDisplay =
    parameterDetails[parameterKey] !== undefined
      ? parameterKey
      : `${parameterKey}cb`;
  const datDisplay = Object.keys(parameterDetails)
    .filter((e) =>
      e.endsWith(DAT) ? e.endsWith(DAT) : parameterDetails[e]?.ui_type === DROPDOWN && !AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId) && !MCP_CREEPAGE_GROUP_ID?.includes(studyResourceGroupId) && e === parameterKey ? e : ''
    ).pop();
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const getToolTip = (errorMessages) => {
    return (
      <div>
        <div className={styling.headerStyles}>
          <Caution />
          <HvTypography variant="xsTitle">{t("DataValidation")}</HvTypography>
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

  const nodeStatus = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.nodeStatus
  );

  const readOnly =
    nodeStatus === taskExecutionStatus.Success ||
    nodeStatus === taskExecutionStatus.Failed||
    selectedTaskNodeDetails.type===INTEGRATOR[0]
    ;
  const currentExecutingStatus =
    nodeStatus === taskExecutionStatus.Initiated ||
    nodeStatus === taskExecutionStatus.Queued ||
    nodeStatus === taskExecutionStatus.Calculating;

    const isPreliminaryApproved = selectedTaskNodeDetails?.data?.current_status === publishType.Preliminary || selectedTaskNodeDetails?.data?.current_status === publishType.Approved;

  return (
    <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={`${styling.rightBase}
        ${selectedTaskNodeDetails.type===INTEGRATOR[0] || selectedTaskNodeDetails.type===AGGREGATOR[0]
              ? styling.rightBaseAggInt
              : styling.rightBase
            }`}
        data-error={
          parameterDetails?.errors && parameterDetails?.errors?.length > 0
            ? true
            : false
        }
      >
        <div
         className={
          selectedTaskNodeDetails.type===AGGREGATOR[0]
            ? styling.parameterDisplayNameAggre
            :selectedTaskNodeDetails.type===INTEGRATOR[0]
              ? styling.parameterDisplaNameInt
              : styling.parameterDisplayName
        }
        >
          <HvTooltip
            title={<HvTypography>{parameterDetails?.description}</HvTypography>}
            placement="top-start"
          >
            <HvTypography
              id={parameterDetails?.displayName}

            >
              {parameterDetails?.displayName}
            </HvTypography>
          </HvTooltip>
        </div>
        {parameterDetails[checkBoxDisplay]?.ui_type === "Checkbox" && (
          <div
          className={`${!Object.keys(parameterDetails).includes("guiunit") &&
          !Object.keys(parameterDetails).includes("value")
          ? styling.checkBox
          : styling.checkBoxProperty
          } ${selectedTaskNodeDetails.type===AGGREGATOR[0] || selectedTaskNodeDetails.type===INTEGRATOR[0]
            ? styling.checkBoxAggInt
            : ""
          }`}
          >
            <CheckBoxControl
              groupKey={groupKey}
              parameterKey={parameterKey}
              checkBoxDisplay={checkBoxDisplay}
              defaultValue={parameterDetails[checkBoxDisplay]?.value}
              currentExecutingStatus={currentExecutingStatus}
              readOnly={(readOnly && selectedTaskNodeDetails?.data?.taskType !== AGGREGATOR[1]) || isPreliminaryApproved}
            ></CheckBoxControl>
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
            <DropDownControl
              groupKey={groupKey}
              parameterKey={parameterKey}
              valueKey={datDisplay}
              selectedDropDownValue={parameterDetails[datDisplay]?.value}
              dropDownOptions={parameterDetails[datDisplay]?.options}
              readOnly={readOnly}
              currentExecutingStatus={currentExecutingStatus}
              isEnabled={!parameterDetails[datDisplay]?.isEnabled || isPreliminaryApproved}
            />
          </div>
        ) : (
          parameterDetails[parameterKey] &&
          parameterDetails[parameterKey]?.ui_type === "Dropdown" &&
          (groupKey !== "general_inputs" &&
          !AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId) &&
          parameterDetails?.valueKey !== CONFIG_TYPE &&
          !MCP_CREEPAGE_GROUP_ID?.includes(studyResourceGroupId) ? (
            <div
              className={
                (!("guiunit" in parameterDetails) &&
                  !("value" in parameterDetails)) ||
                ("guiunit" in parameterDetails &&
                  !("value" in parameterDetails))
                  ? styling.singleDropDown
                  : styling.dropdownProperty
              }
            >
              <DropDownControl
                groupKey={groupKey}
                parameterKey={parameterKey}
                valueKey={"guiunit"}
                selectedDropDownValue={parameterDetails["guiunit"]?.value}
                dropDownOptions={parameterDetails["guiunit"]?.options}
                readOnly={readOnly}
                currentExecutingStatus={currentExecutingStatus}
                isEnabled={!parameterDetails["guiunit"]?.isEnabled || isPreliminaryApproved}
              />
            </div>
          ) : (
            <div
              className={
                selectedTaskNodeDetails.type===AGGREGATOR[0] || selectedTaskNodeDetails.type===INTEGRATOR[0]
                ? styling.bindingBtnBorder
                :!AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId)
                  ? styling.configTypeDropdownMCPCreep
                  : styling.textboxDropdownArrester
              }
            >
              <HvButton
                id={parameterKey + "-blueHighlightButton1"}
                category="ghost"
                readOnly={false}
                disabled={false}
                focusVisibleClassName={appStyles.bindingButtonShadowStyles}
                className={
                  groupKey === t("GENERAL_INPUTS") &&
                  AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId)
                    ? styling.tableIconStyle
                    : ""
                }
                startIcon={
                  groupKey === t("GENERAL_INPUTS") &&
                  AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId) && (
                    <img alt="" src={ICONS.BLUEARRESTERTABLE}></img>
                  )
                }
              ></HvButton>
              <HvTypography
                id={parameterKey + "-dropdownArrester"}
                nowrap={"true"}
                className={styling.dropdownArresterStyle}
              >
                {parameterDetails?.guiunit
                  ? parameterDetails[parameterKey]?.value +
                    " " +
                    parameterDetails?.guiunit?.value
                  : parameterDetails[parameterKey]?.value}
              </HvTypography>
            </div>
          ))
        )}
        {parameterDetails?.value?.ui_type === "Textbox" && <ParameterInputDisplay
          groupKey={groupKey}
          parameterKey={parameterKey}
          defaultValue={InputValue}
          nodeStatus={nodeStatus}
          aggregatorPanel={props.aggregatorPanel}
          displayFormulaDialogWindow={props.displayFormulaDialogWindow}
        />}
        {"guiunit" in parameterDetails && "value" in parameterDetails ? (
          <div>
            {false ? (
              <div
                className={`${styling.textboxUnit} ${
                  isIntregrator ? styling.textboxUnitAgg : ""
                }`}
              >
                {!outputToggle ? (
                  <HvTooltip
                    title={
                      <HvTypography>
                        {parameterDetails?.guiunit?.value}
                      </HvTypography>
                    }
                  >
                    <HvTypography
                      id={parameterKey + "-guiunit"}
                      className={styling.outputArea}
                      nowrap={"true"}
                    >
                      {parameterDetails?.guiunit?.value}
                    </HvTypography>
                  </HvTooltip>
                ) : (
                  <HvTypography
                    className={styling.outputArea}
                    variant="disabledText"
                    nowrap={"true"}
                  >
                    {parameterDetails?.guiunit?.value}
                  </HvTypography>
                )}
              </div>
            ) : (
              <div
              className={
                `${selectedTaskNodeDetails.type===AGGREGATOR[0]
                  ? styling.dropdownPropertyAggre
                  :selectedTaskNodeDetails.type===INTEGRATOR[0]
                  ?styling.dropdownPropertyIntegrator
                  :groupKey === t("GENERAL_INPUTS") &&
                    AC_DC_ARRESTOR_GROUP_IDS.includes(props?.groupId)
                    ? styling.dropdownArresterProperty
                    : styling.dropdownProperty} ${parameterDetails["guiunit"]?.options?.length < 2 ? styling.displayArrow : ""}`
              }
              >
                <DropDownControl
                  groupKey={groupKey}
                  parameterKey={parameterKey}
                  valueKey={"guiunit"}
                  selectedDropDownValue={parameterDetails["guiunit"]?.value}
                  dropDownOptions={parameterDetails["guiunit"]?.options}
                  readOnly={(readOnly && selectedTaskNodeDetails?.data?.taskType !== AGGREGATOR[1]) || parameterDetails["guiunit"]?.options?.length < 2}
                  currentExecutingStatus={currentExecutingStatus}
                  isEnabled={!parameterDetails["guiunit"]?.isEnabled || isPreliminaryApproved}
                />
              </div>
            )}
          </div>
        ) : taskId !== MMT_TASKID ? (
          <div
            className={
              selectedTaskNodeDetails.type===AGGREGATOR[0]
                ? styling.emptyDropdownAggre
                :  selectedTaskNodeDetails.type===INTEGRATOR[0]
                ? styling.emptyDropdownInt
                : styling.emptyDropdown
            }
          ></div>
        ) : (
          ""
        )}
        {parameterDetails?.tolPctMax !== null &&
          "tolPctMax" in parameterDetails && (
            <div className={styling.inputPropertyMinMax}>
              <HvInput
                id={parameterKey + "-min"}
                className={styling.inputMinBoxContainer}
                value={parameterDetails?.tolPctMin?.value}
                defaultValue={parameterDetails?.tolPctMin?.value}
                disableClear={true}
                placeholder={parameterDetails.tolPctMin.placeholder_text}
                onChange={(e) => {
                  dispatch(
                    updateControlPanelValues({
                      groupKey: groupKey,
                      parameterKey: parameterKey,
                      valueKey: "tolPctMin",
                      updateKey: "value",
                      value:  e?.target?.value.trim(),
                    })
                  );
                }}
                onBlur={(e) => {
                  const parsedValue = getParsedValues(e.target.value)
                  dispatch(
                    updateControlPanelValues({
                      groupKey: groupKey,
                      parameterKey: parameterKey,
                      valueKey: "tolPctMin",
                      updateKey: "value",
                      value:  parsedValue,
                    })
                  );
                }}
                endAdornment={
                  <InputAdornment className={styling.percentageIcon}>
                    %
                  </InputAdornment>
                }
              />
              <HvInput
                id={parameterKey + "-max"}
                className={styling.inputMaxBoxContainer}
                value={parameterDetails?.tolPctMax?.value}
                defaultValue={parameterDetails?.tolPctMax?.value}
                disableClear={true}
                placeholder={parameterDetails.tolPctMax.placeholder_text}
                onChange={(e) => {
                  dispatch(
                    updateControlPanelValues({
                      groupKey: groupKey,
                      parameterKey: parameterKey,
                      valueKey: "tolPctMax",
                      updateKey: "value",
                      value: e?.target?.value.trim(),
                    })
                  );
                }}
                onBlur={(e) => {
                  const parsedValue = getParsedValues(e.target.value)
                  dispatch(
                    updateControlPanelValues({
                      groupKey: groupKey,
                      parameterKey: parameterKey,
                      valueKey: "tolPctMax",
                      updateKey: "value",
                      value: parsedValue,
                    })
                  );
                }}
                endAdornment={
                  <InputAdornment className={styling.percentageIcon}>
                    %
                  </InputAdornment>
                }
              />
            </div>
          )}
        { selectedTaskNodeDetails.type!==INTEGRATOR[0] ?
          <div
            className={
              selectedTaskNodeDetails.type===AGGREGATOR[0] ? styling.warningIconAggr : styling.warningIcon
            }
          >
            {parameterDetails?.errors && parameterDetails?.errors?.length ? (
              <HvTooltip title={getToolTip(parameterDetails?.errors)}>
              <img src={ICONS.WARNINGTRIANGLE} />
            </HvTooltip>
            ) : (
              <div style={{ minWidth: 32 }}></div>
            )}
          </div>
        :""}
    </HvGrid>
  );
}

export default React.memo(Parameter);
