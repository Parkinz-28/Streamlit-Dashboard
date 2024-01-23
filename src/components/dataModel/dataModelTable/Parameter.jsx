import {
  HvGrid,
  HvInput,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import React from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { Caution } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import useStyles from "./styles";
import { updateControlPanelValues } from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import {
  AC_DC_ARRESTOR_GROUP_IDS,
  CONFIG_TYPE,
  DAT,
  DROPDOWN,
  MCP_CREEPAGE_GROUP_ID,
  MMT_TASKID,
  OBJECT,
  MAX_CHAR_CTRL_PANAL_INPUT,
  ARCHIVED,
  MODEL_KEYS,
  GENERAL_INPUTS
} from "@core/constants";
import { InputAdornment } from "@mui/material";
import { useTranslation } from "react-i18next";
import { orderSelectedObject } from "@core/utilities/arresterTableUtilities";
import ParameterInputDisplay from "./ParameterInputDisplay";
import CheckBoxControl from "./CheckBoxControl";
import DropDownControl from "./DropDownControl";
import { readOnlyExecutionStatus, taskExecutionStatus, publishType } from "@core/enums";
import { getParsedValues } from "@core/utilities/dataModelUtilities";
import ArresterTextboxDisplay from "./ArresterTextboxDisplay";

function Parameter(props) {
  const {
    groupKey,
    parameterKey,
    outputToggle,
    parameterDetails,
    keyPath
  } = props;
  const styling = useStyles(props.parentPaddingLeft);
  const studyResourceGroupId = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode?.nodeDetails?.data
        ?.study_resource_group_id
  );
  const taskId = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.taskId
  ); 
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const initInputValues = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initInputValues);
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const InputValue =
    parameterDetails?.value?.value_type === OBJECT
      ? orderSelectedObject(initInputValues[parameterKey]?.value)
      : initInputValues[parameterKey]?.value;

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

  const readOnly = isViewerRole || Object.values(readOnlyExecutionStatus).includes(nodeStatus);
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
      className={`${styling.rightBase} ${styling.parameterPadding}`}
      data-error={
        parameterDetails?.errors && parameterDetails?.errors?.length > 0
          ? true
          : false
      }
    >
      <div
        className={styling.parameterDisplayName}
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
      {parameterDetails[checkBoxDisplay]?.ui_type === "Checkbox" && Object.keys(initInputValues).length !== 0 && (
        <div
          className={`${!("guiunit" in parameterDetails) &&
            !("value" in parameterDetails)
            ? styling.checkBox
            : styling.checkBoxProperty
            }`}
        >
          <CheckBoxControl
            groupKey={groupKey}
            parameterKey={parameterKey}
            checkBoxDisplay={checkBoxDisplay}
            defaultValue={initInputValues[parameterKey][checkBoxDisplay]}
            currentExecutingStatus={currentExecutingStatus}
            checkBoxEnable={!parameterDetails[checkBoxDisplay]?.isEnabled ||  workspaceOutdated === ARCHIVED}
            readOnly={readOnly || isPreliminaryApproved}
          ></CheckBoxControl>
        </div>
      )}
      {parameterDetails?.value?.ui_type === "Checkbox" && Object.keys(initInputValues).length !== 0 && (
        <div
          className={`${!("guiunit" in parameterDetails) 
            ? styling.checkBox
            : styling.checkBoxProperty
            }`}
        >
          <CheckBoxControl
            groupKey={groupKey}
            parameterKey={parameterKey}
            checkBoxDisplay={"value"}
            defaultValue={initInputValues[parameterKey]["value"]}
            currentExecutingStatus={currentExecutingStatus}
            checkBoxEnable={!parameterDetails["value"]?.isEnabled ||  workspaceOutdated === ARCHIVED}
            readOnly={readOnly || isPreliminaryApproved}
          ></CheckBoxControl>
        </div>
      )}
      {datDisplay && Object.keys(initInputValues).length !== 0 &&(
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
            keyPath={keyPath}
            selectedDropDownValue={initInputValues[parameterKey][datDisplay]}
            dropDownOptions={parameterDetails[datDisplay]?.options}
            readOnly={readOnly}
            currentExecutingStatus={currentExecutingStatus}
            isPreliminaryApproved={isPreliminaryApproved}
            isProjectArchived={workspaceOutdated === ARCHIVED}
            isEnabledConditional={!parameterDetails[datDisplay]?.isEnabled}
            isEnabled={!parameterDetails[datDisplay]?.isEnabled || isPreliminaryApproved ||  workspaceOutdated === ARCHIVED}
            initInputValues={initInputValues}
          />
        </div>
      )}
      {parameterDetails?.value?.ui_type === "Textbox" && Object.keys(initInputValues).length !== 0 && <ParameterInputDisplay
        groupKey={groupKey}
        parameterKey={parameterKey}
        keyPath={keyPath}
        defaultValue={InputValue}
        parameterDetails={parameterDetails}
        nodeStatus={nodeStatus}
        aggregatorPanel={props.aggregatorPanel}
        displayFormulaDialogWindow={props.displayFormulaDialogWindow}
        executionStatus={props.executionStatus}
        initInputKeys={initInputValues[parameterKey]}
      />}
      {parameterDetails?.value?.ui_type === DROPDOWN &&
        (groupKey !== GENERAL_INPUTS &&
        !AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId) &&
        parameterDetails?.valueKey !== CONFIG_TYPE &&
        !MCP_CREEPAGE_GROUP_ID?.includes(studyResourceGroupId) ? (
          <div className={styling.singleDropDown}>
            <DropDownControl
              groupKey={groupKey}
              parameterKey={parameterKey}
              valueKey={MODEL_KEYS.value}
              keyPath={keyPath}
              selectedDropDownValue={initInputValues[parameterKey]?.value}
              dropDownOptions={parameterDetails?.value?.options}
              readOnly={readOnly}
              currentExecutingStatus={currentExecutingStatus}
              isEnabled={!parameterDetails?.value?.isEnabled || isPreliminaryApproved || workspaceOutdated === ARCHIVED}
              isProjectArchived={isProjectArchived}
            />
          </div>
        ) : (
          <ArresterTextboxDisplay
            groupKey={groupKey}
            parameterKey={parameterKey}
            parameterDetails={parameterDetails}
            isEnabled={currentExecutingStatus || isPreliminaryApproved || isexcutionSuccessorFailed || isProjectArchived || workspaceOutdated === ARCHIVED}
          />
        ))}
      {"guiunit" in parameterDetails ? (
        <div>
          {false ? (
            <div
              className={styling.textboxUnit}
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
                `${groupKey === t("GENERAL_INPUTS") &&
                      AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId)
                      ? styling.dropdownArresterProperty
                      : styling.dropdownProperty} ${parameterDetails["guiunit"]?.options?.length < 2 ? styling.displayArrow : ""}`
              }
            >
              <DropDownControl
                groupKey={groupKey}
                parameterKey={parameterKey}
                valueKey={"guiunit"}
                keyPath={keyPath}
                selectedDropDownValue={initInputValues[parameterKey]?.guiunit}
                dropDownOptions={parameterDetails["guiunit"]?.options}
                readOnly={readOnly || parameterDetails["guiunit"]?.options?.length < 2}
                currentExecutingStatus={currentExecutingStatus}
                isEnabled={(!parameterDetails["guiunit"]?.isEnabled && !(groupKey === t("GENERAL_INPUTS") &&
                  AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId))) || isPreliminaryApproved ||  workspaceOutdated === ARCHIVED}
                aggregatorPanel={props.aggregatorPanel}
                isProjectArchived={isProjectArchived}
              />
            </div>
          )}
        </div>
      ) : taskId !== MMT_TASKID ? (
        <div
          className={styling.emptyDropdown}
        ></div>
      ) : (
        ""
      )}
      {
        "tolPctMax" in parameterDetails && (
          <div className={styling.inputPropertyMinMax}>
            <HvTooltip
              title={initInputValues[parameterKey]?.tolPctMin?.toString().length > MAX_CHAR_CTRL_PANAL_INPUT ?
                <HvTypography>{initInputValues[parameterKey]?.tolPctMin}</HvTypography> : ""}
            >
              <div>
                <HvInput
                  id={parameterKey + "-min"}
                  inputProps={{autoComplete: "off"}}
                  className={styling.inputMinBoxContainer}
                  value={ initInputValues[parameterKey]?.tolPctMin } 
                  defaultValue = {initInputValues[parameterKey]?.tolPctMin}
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
                        eventType: e?.type,
                      })
                    );
                  }}
                  readOnly={readOnly}
                  onBlur={(e) => {
                    if (!readOnly) {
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
                    }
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
              title={initInputValues[parameterKey]?.tolPctMax?.toString().length > MAX_CHAR_CTRL_PANAL_INPUT ?
                <HvTypography>{initInputValues[parameterKey]?.tolPctMax}</HvTypography> : ""}
            >
              <div>
                <HvInput
                  id={parameterKey + "-max"}
                  inputProps={{autoComplete: "off"}}
                  className={styling.inputMaxBoxContainer}
                  value={initInputValues[parameterKey]?.tolPctMax}
                  defaultValue={initInputValues[parameterKey]?.tolPctMax}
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
                    if (!readOnly) {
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
                    }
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
      {<div
          className={styling.warningIcon}
        >
          {parameterDetails?.errors && parameterDetails?.errors?.length ? (
            <HvTooltip title={getToolTip(parameterDetails?.errors)}>
              <img alt="warning-icon" src={ICONS.WARNINGTRIANGLE} />
            </HvTooltip>
          ) : (
            <div style={{ minWidth: 32 }}></div>
          )}
        </div>}
    </HvGrid>
  );
}
Parameter.propTypes = {
  parameterDetails: PropTypes.shape({
    value: PropTypes.shape({
      ui_type: PropTypes.string,
    })
  })
};
export default React.memo(Parameter);
