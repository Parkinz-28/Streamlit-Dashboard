import {
  HvGrid,
  HvInput,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Caution } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import useStyles from "./styles";
import { updateControlPanelValues } from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import {
  AC_DC_ARRESTOR_GROUP_IDS,
  AGGREGATOR,
  CONFIG_TYPE,
  DAT,
  DROPDOWN,
  INTEGRATOR,
  MCP_CREEPAGE_GROUP_ID,
  MMT_TASKID,
  OBJECT,
  MAX_CHAR_CTRL_PANAL_INPUT,
  ARCHIVED
} from "@core/constants";
import { InputAdornment } from "@mui/material";
import { useTranslation } from "react-i18next";
import { orderSelectedObject } from "@core/utilities/arresterTableUtilities";
import ParameterInputDisplay from "./ParameterInputDisplay";
import CheckBoxControl from "./CheckBoxControl";
import DropDownControl from "./DropDownControl";
import { taskExecutionStatus, publishType } from "@core/enums";
import { getParsedValues } from "@core/utilities/dataModelUtilities";
import ArresterTextboxDisplay from "./ArresterTextboxDisplay";

function Parameter(props) {
  const styling = useStyles();
  const {
    groupKey,
    parameterKey,
    isIntregrator,
    outputToggle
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
  const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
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
    nodeStatus === taskExecutionStatus.Failed ||
    selectedTaskNodeDetails?.type === INTEGRATOR[0]
    ;
  const currentExecutingStatus =
    nodeStatus === taskExecutionStatus.Initiated ||
    nodeStatus === taskExecutionStatus.Queued ||
    nodeStatus === taskExecutionStatus.Calculating;

  const isPreliminaryApproved = selectedTaskNodeDetails?.data?.current_status === publishType.Preliminary || selectedTaskNodeDetails?.data?.current_status === publishType.Approved;
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === ARCHIVED);
  const isexcutionSuccessorFailed = nodeStatus === taskExecutionStatus.Success || nodeStatus === taskExecutionStatus.Failed;
  return (
    <HvGrid
      item
      md={12}
      lg={12}
      xl={12}
      className={`${styling.rightBase}
        ${selectedTaskNodeDetails?.type === INTEGRATOR[0] || selectedTaskNodeDetails?.type === AGGREGATOR[0] || props.aggregatorPanel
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
          selectedTaskNodeDetails?.type === AGGREGATOR[0] || props.aggregatorPanel
            ? styling.parameterDisplayNameAggre
            : selectedTaskNodeDetails?.type === INTEGRATOR[0]
              ? styling.parameterDisplaNameInt
              : styling.parameterDisplayName
        }
      >
        <HvTooltip
          title={<HvTypography>{parameterDetails?.description}</HvTypography>}
          placement="top-start"
        >
          <HvTypography
            id={`${parameterKey}${"_"}${t("INPUT")}`}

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
            } ${selectedTaskNodeDetails?.type === AGGREGATOR[0] || selectedTaskNodeDetails?.type === INTEGRATOR[0] || props.aggregatorPanel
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
            checkBoxEnable={!parameterDetails[checkBoxDisplay]?.isEnabled ||  workspaceOutdated === ARCHIVED}
            readOnly={(readOnly && selectedTaskNodeDetails?.data?.taskType !== AGGREGATOR[1]) || isPreliminaryApproved}
          ></CheckBoxControl>
        </div>
      )}
      {datDisplay ? (
        <div
          className={
            !("guiunit" in parameterDetails) && !("value" in parameterDetails)
              ? styling.singleDropDown
              : ("guiunit" in parameterDetails) && parameterDetails[parameterKey]?.ui_type === "Dropdown" ? styling.singleDropDown : styling.dropdownProperty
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
            isEnabled={!parameterDetails[datDisplay]?.isEnabled || isPreliminaryApproved ||  workspaceOutdated === ARCHIVED}
          />
        </div>
      ) : (
        parameterDetails[parameterKey] &&
        parameterDetails[parameterKey]?.ui_type === "Dropdown" &&
        (groupKey !== "general_inputs" &&
          !AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId) &&
          parameterDetails?.valueKey !== CONFIG_TYPE &&
          !MCP_CREEPAGE_GROUP_ID?.includes(studyResourceGroupId) ? (
          <></>
        ) : (
          <ArresterTextboxDisplay groupKey={groupKey} parameterKey={parameterKey} parameterDetails={parameterDetails} isEnabled={currentExecutingStatus || isPreliminaryApproved || isexcutionSuccessorFailed || isProjectArchived ||  workspaceOutdated === ARCHIVED} />
        ))
      )}
      {parameterDetails?.value?.ui_type === "Textbox" && <ParameterInputDisplay
        groupKey={groupKey}
        parameterKey={parameterKey}
        defaultValue={InputValue}
        nodeStatus={nodeStatus}
        aggregatorPanel={props.aggregatorPanel}
        displayFormulaDialogWindow={props.displayFormulaDialogWindow}
        executionStatus={props.executionStatus}
      />}
      {"guiunit" in parameterDetails ? (
        <div>
          {false ? (
            <div
              className={`${styling.textboxUnit} ${isIntregrator ? styling.textboxUnitAgg : ""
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
                `${selectedTaskNodeDetails?.type === AGGREGATOR[0] || props.aggregatorPanel
                  ? styling.dropdownPropertyAggre
                  : selectedTaskNodeDetails?.type === INTEGRATOR[0]
                    ? styling.dropdownPropertyIntegrator
                    : groupKey === t("GENERAL_INPUTS") &&
                      AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId)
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
                isEnabled={(!parameterDetails["guiunit"]?.isEnabled && !(groupKey === t("GENERAL_INPUTS") &&
                  AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId))) || isPreliminaryApproved ||  workspaceOutdated === ARCHIVED}
                aggregatorPanel={props.aggregatorPanel}
              />
            </div>
          )}
        </div>
      ) : taskId !== MMT_TASKID ? (
        <div
          className={
            selectedTaskNodeDetails?.type === AGGREGATOR[0] || props.aggregatorPanel
              ? styling.emptyDropdownAggre
              : selectedTaskNodeDetails?.type === INTEGRATOR[0]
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
            <HvTooltip
              title={parameterDetails?.tolPctMin?.value?.toString().length > MAX_CHAR_CTRL_PANAL_INPUT ?
                <HvTypography>{parameterDetails?.tolPctMin?.value}</HvTypography> : ""}
            >
              <div>
                <HvInput
                  id={parameterKey + "-min"}
                  className={styling.inputMinBoxContainer}
                  value={ parameterDetails?.tolPctMin?.value } 
                  defaultValue = {parameterDetails?.tolPctMin?.value}
                  disableClear={true}
                  placeholder={parameterDetails.tolPctMin.placeholder_text}
                  onChange={(e) => {
                    dispatch(
                      updateControlPanelValues({
                        groupKey: groupKey,
                        parameterKey: parameterKey,
                        valueKey: "tolPctMin",
                        updateKey: "value",
                        value: e?.target?.value.trim(),
                        eventType: e?.type
                      })
                    );
                  }}
                  readOnly={readOnly}
                  onBlur={(e) => {
                    const parsedValue = getParsedValues(e?.target?.value)
                    dispatch(
                      updateControlPanelValues({
                        groupKey: groupKey,
                        parameterKey: parameterKey,
                        valueKey: "tolPctMin",
                        updateKey: "value",
                        value: parsedValue,
                        eventType: e?.type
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
            </HvTooltip>
            <HvTooltip
              title={parameterDetails?.tolPctMax?.value?.toString().length > MAX_CHAR_CTRL_PANAL_INPUT ?
                <HvTypography>{parameterDetails?.tolPctMax?.value}</HvTypography> : ""}
            >
              <div>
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
                        eventType: e?.type
                      })
                    );
                  }}
                  readOnly={readOnly}
                  onBlur={(e) => {
                    const parsedValue = getParsedValues(e?.target?.value)
                    dispatch(
                      updateControlPanelValues({
                        groupKey: groupKey,
                        parameterKey: parameterKey,
                        valueKey: "tolPctMax",
                        updateKey: "value",
                        value: parsedValue,
                        eventType: e?.type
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
            </HvTooltip>
          </div>

        )}
      {selectedTaskNodeDetails?.type !== INTEGRATOR[0] ?
        <div
          className={
            selectedTaskNodeDetails?.type === AGGREGATOR[0] || props.aggregatorPanel ? styling.warningIconAggr : styling.warningIcon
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
        : ""}
    </HvGrid>
  );
}

export default React.memo(Parameter);
