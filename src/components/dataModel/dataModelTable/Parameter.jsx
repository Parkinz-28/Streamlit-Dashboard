import {
  HvGrid,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import React from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { Caution } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import styles from "./styles";
import { updateControlPanelValues, setControlPanelDirty } from "@pages/workflowManagement/components/store/workspaceSlice";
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
  GUIUNIT,
  VALUE,
  GENERAL_INPUTS
} from "@core/constants";
import { InputAdornment } from "@mui/material";
import { useTranslation } from "react-i18next";
import { orderSelectedObject } from "@core/utilities/arresterTableUtilities";
import ParameterInputDisplay from "./ParameterInputDisplay";
import TaskSelectorDropdown from "./TaskSelectorDropdown";
import CheckBoxControl from "./CheckBoxControl";
import DropDownControl from "./DropDownControl";
import { readOnlyExecutionStatus, publishType } from "@core/enums";
import { getParsedValues } from "@core/utilities/dataModelUtilities";
import ArresterTextboxDisplay from "./ArresterTextboxDisplay";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { HvInputWrapper } from "@core/controls/Wrappers";
import useControlPermissionService from "@core/controls/useControlPermissionService";

const ParameterTooltip = ({ title, children }) => (
  <HvTooltip title={<HvTypography>{title}</HvTypography>} placement="top-start">
    {children}
  </HvTooltip>
);

const ParameterCheckBoxControl = ({
  parameterDetails,
  groupKey,
  parameterKey,
  checkBoxDisplay,
  defaultValue,
  currentExecutingStatus,
  isEnabled,
  readOnly,
  styling,
}) => {
  const { getControlPermission } = useControlPermissionService();
  const hasAccessPermission = getControlPermission(AccessData.inputPanelAccess.accessId);
  return ( <div
    className={
      `{ ${!("guiunit" in parameterDetails) && !("value" in parameterDetails)
        ? styling.checkBox
        : styling.checkBoxProperty}
        ${!hasAccessPermission ? styling.cursorInput : ''}
        }`
    }
  >
    <CheckBoxControl
      groupKey={groupKey}
      parameterKey={parameterKey}
      checkBoxDisplay={checkBoxDisplay}
      defaultValue={defaultValue}
      currentExecutingStatus={currentExecutingStatus}
      checkBoxEnable={!isEnabled}
      readOnly={readOnly}
    />
  </div>
)};

const ParameterDropDownControl = ({
  groupKey,
  parameterKey,
  valueKey,
  keyPath,
  selectedDropDownValue,
  dropDownOptions,
  readOnly,
  isEnabled,
  initInputValues,
  styling,
}) => (
  <div className={styling.dropDownControlClass}>
    <DropDownControl
      groupKey={groupKey}
      parameterKey={parameterKey}
      valueKey={valueKey}
      keyPath={keyPath}
      selectedDropDownValue={selectedDropDownValue}
      dropDownOptions={dropDownOptions}
      readOnly={readOnly}
      isEnabled={isEnabled}
      initInputValues={initInputValues}
    />
  </div>
);



const ParameterToleranceInput = ({
  id,
  defaultValue,
  placeholder,
  readOnly,
  onBlur,
  styling,
  isPublished,
  onChange
}) => (
  <HvTooltip
    title={
      defaultValue?.length > MAX_CHAR_CTRL_PANAL_INPUT ? (
        <HvTypography>{defaultValue}</HvTypography>
      ) : (
        ""
      )
    }
  >
    <HvInputWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly} andAccess = {isPublished || readOnly}
      id={id}
      inputProps={{ autoComplete: "off" }}
      className={styling?.inputMinBoxContainer}
      defaultValue={defaultValue}
      disableClear={true}
      placeholder={placeholder}
      onBlur={onBlur}
      onChange={onChange}
      endAdornment={
        <InputAdornment className={styling?.percentageIcon}>
          %
        </InputAdornment>
      }
    />
  </HvTooltip>
);

const Parameter = (props) => {
  const {
    groupKey,
    parameterKey,
    outputToggle,
    parameterDetails,
    keyPath,
  } = props;

  const styling = styles; //useStyles(props.parentPaddingLeft); NEED TO FIND ALTERNATIVE FOR THIS AS THIS IS NOT FUNCTION ANY MORE

  const { getControlPermission } = useControlPermissionService();
  const hasAccessPermission = getControlPermission(AccessData.inputPanelAccess.accessId);

  const studyResourceGroupId = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode?.nodeDetails?.data
        ?.study_resource_group_id
  );
  const taskId = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.taskId
  );
  const selectedTaskNodeDetails = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.nodeDetails
  );
  const initInputValues = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.Input.initInputValues
  );
  const isViewerRole = useSelector(
    (appSlice) => appSlice.appPrivileges.isViewerRole
  );

  let inputValue = initInputValues[parameterKey]?.value;
  if (parameterDetails?.value?.value_type === OBJECT) {
    inputValue = orderSelectedObject(initInputValues[parameterKey]?.value);
  }

  let checkBoxDisplay = `${parameterKey}cb`;
  if (parameterDetails[parameterKey] !== undefined) {
    checkBoxDisplay = parameterKey;
  }

  const datDisplay = Object.keys(parameterDetails)
    .filter((e) =>
      e.endsWith(DAT)
        ? e.endsWith(DAT)
        : parameterDetails[e]?.ui_type === DROPDOWN &&
          !AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId) &&
          !MCP_CREEPAGE_GROUP_ID?.includes(studyResourceGroupId) &&
          e === parameterKey
        ? e
        : ""
    )
    .pop();
  const workspaceOutdated = useSelector(
    (store) => store.workSpaceSaveInfo.workspaceOutdated
  );

  const dispatch = useDispatch();
  const { t } = useTranslation();

  const getToolTip = (errorMessages) => {
    return (
      <div>
        <div className={styling.headerStyles}>
          <Caution />
          <HvTypography variant="title3">{t("DataValidation")}</HvTypography>
        </div>
        {errorMessages.map((e) => (
          <div className={styling.bodyStyles}>
            <HvTypography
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

  const currentExecutingStatus = Object.values(readOnlyExecutionStatus).includes(
    nodeStatus
  );
  const statuses = [publishType.Preliminary, publishType.Approved];
  const isPreliminaryApproved = statuses.includes(
    selectedTaskNodeDetails?.data?.current_status
  );
  const isProjectArchived = useSelector(
    (state) =>
      state.workspaceStore.selectedProject?.projectStatus === ARCHIVED
  );
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);

  const readOnly =
    isViewerRole ||
    isPreliminaryApproved ||
    workspaceOutdated === ARCHIVED ||
    currentExecutingStatus ||
    isProjectArchived ||
    isPublished;

  const isFirstGreaterThanSecond = (firstValue, secondValue) => {
    return firstValue > secondValue;
  };

  const isGenralInputs = groupKey === GENERAL_INPUTS.toUpperCase();
  const isAcDcGroupIds = AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId);
  const guiunitOptions = isFirstGreaterThanSecond(
    2,
    parameterDetails[GUIUNIT]?.options?.length
  );
  const dropdownClass =
    isGenralInputs && isAcDcGroupIds
      ? styling.dropdownArresterProperty
      : styling.dropdownProperty;
  const parameterOption = guiunitOptions ? styling.displayArrow : "";
  const paramValueKey = parameterDetails?.valueKey === CONFIG_TYPE;
  const isMcpCreepageNode = MCP_CREEPAGE_GROUP_ID?.includes(studyResourceGroupId);
  const guiunitValue = !(GUIUNIT in parameterDetails) && !(VALUE in parameterDetails);
  const guiunitDropdown =
    GUIUNIT in parameterDetails && parameterDetails[parameterKey]?.ui_type === DROPDOWN;

  let dropDownControlClass = styling.dropdownProperty;
  if (guiunitValue || guiunitDropdown) {
    dropDownControlClass = styling.singleDropDown;
  }

  const renderParameterGrid = () => {
    return (
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={`${styling.rightBase} ${styling.parameterPadding}`}
        data-error={
          hasAccessPermission && parameterDetails?.errors && parameterDetails?.errors?.length > 0
            ? true
            : false
        }
        key={parameterKey}
      >
        <div className={` ${styling.parameterDisplayName} ${!hasAccessPermission ? styling.cursorInput : ''} `}>
          <ParameterTooltip title={parameterDetails?.description}>
            <HvTypography id={`${parameterKey}${"_"}${t("INPUT")}`}>
              {parameterDetails?.displayName}
            </HvTypography>
          </ParameterTooltip>
        </div>

        {parameterDetails[checkBoxDisplay]?.ui_type === "Checkbox" &&
          Object.keys(initInputValues).length !== 0 && (
            <ParameterCheckBoxControl
              parameterDetails={parameterDetails}
              groupKey={groupKey}
              parameterKey={parameterKey}
              checkBoxDisplay={checkBoxDisplay}
              defaultValue={initInputValues[parameterKey][checkBoxDisplay]}
              currentExecutingStatus={currentExecutingStatus}
              isEnabled={parameterDetails[checkBoxDisplay]?.isEnabled}
              readOnly={readOnly}
              styling={styling}
            />
          )}

        {parameterDetails?.value?.ui_type === "Checkbox" &&
          Object.keys(initInputValues).length !== 0 && (
            <ParameterCheckBoxControl
              parameterDetails={parameterDetails}
              groupKey={groupKey}
              parameterKey={parameterKey}
              checkBoxDisplay={"value"}
              defaultValue={initInputValues[parameterKey]["value"]}
              currentExecutingStatus={currentExecutingStatus}
              isEnabled={parameterDetails["value"]?.isEnabled}
              readOnly={readOnly}
              styling={styling}
            />
          )}

        {datDisplay && Object.keys(initInputValues).length !== 0 && (
          <ParameterDropDownControl
            groupKey={groupKey}
            parameterKey={parameterKey}
            valueKey={datDisplay}
            keyPath={keyPath}
            selectedDropDownValue={initInputValues[parameterKey][datDisplay]}
            dropDownOptions={parameterDetails[datDisplay]?.options}
            readOnly={parameterDetails[datDisplay]?.isReadOnly || readOnly}
            isEnabled={!parameterDetails[datDisplay]?.isEnabled}
            initInputValues={initInputValues}
            styling={{ dropDownControlClass }}
          />
        )}

        {/* {parameterDetails?.value?.ui_type === "Textbox" &&
          Object.keys(initInputValues).length !== 0 && (
            <ParameterInputDisplay
              groupKey={groupKey}
              parameterKey={parameterKey}
              keyPath={keyPath}
              parameterDetails={parameterDetails}
              nodeStatus={nodeStatus}
              displayFormulaDialogWindow={props.displayFormulaDialogWindow}
              executionStatus={props.executionStatus}
              initInputKeys={initInputValues[parameterKey]}
            />
          )} */}


{/* task selector ui type which is used for the task nodes which has only one default paramter */}
{parameterDetails?.value?.ui_type === "Textbox" &&
          Object.keys(initInputValues).length !== 0 && (
            <TaskSelectorDropdown
              groupKey={groupKey}
              parameterKey={parameterKey}
              keyPath={keyPath}
              defaultValue={inputValue}
              parameterDetails={parameterDetails}
              nodeStatus={nodeStatus}
              displayFormulaDialogWindow={props.displayFormulaDialogWindow}
              executionStatus={props.executionStatus}
              nodeFilterParams = {["Computing"]}
              initInputKeys={initInputValues[parameterKey]}
            />
          )}

        {parameterDetails?.value?.ui_type === DROPDOWN &&
          (!isGenralInputs &&
          !isAcDcGroupIds &&
          !paramValueKey &&
          !isMcpCreepageNode ? (
            <div className={`${styling.singleDropDown} ${!hasAccessPermission ? styling.cursorInput : ''}`}>
              <DropDownControl
                groupKey={groupKey}
                parameterKey={parameterKey}
                valueKey={MODEL_KEYS.value}
                keyPath={keyPath}
                selectedDropDownValue={initInputValues[parameterKey]?.value}
                dropDownOptions={parameterDetails?.value?.options}
                readOnly={parameterDetails?.value?.isReadOnly || readOnly}
                isEnabled={!parameterDetails?.value?.isEnabled}
              />
            </div>
          ) : (
            <ArresterTextboxDisplay
              groupKey={groupKey}
              parameterKey={parameterKey}
              readOnly={readOnly}
            />
          ))}

        {parameterDetails?.value?.ui_type !== "Textbox" && ("guiunit" in parameterDetails ? (
          <div>
            {false ? (
              <div className={styling.textboxUnit}>
                {!outputToggle ? (
                  <HvTooltip
                    title={<HvTypography>{parameterDetails?.guiunit?.value}</HvTypography>}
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
              <div className={`${dropdownClass} ${parameterOption} ${!hasAccessPermission ? styling.cursorInput : ''}`}>
                <DropDownControl
                  groupKey={groupKey}
                  parameterKey={parameterKey}
                  valueKey={"guiunit"}
                  keyPath={keyPath}
                  selectedDropDownValue={initInputValues[parameterKey]?.guiunit}
                  dropDownOptions={parameterDetails["guiunit"]?.options}
                  readOnly={readOnly || guiunitOptions || (isGenralInputs && isAcDcGroupIds)}
                />
              </div>
            )}
          </div>
        ) : !MMT_TASKID?.includes(taskId) ? (
          <div className={` ${styling.emptyDropdown} ${!hasAccessPermission ? styling.cursorInput : ''} `}></div>
        ) : (
          ""
        ))}

        {"tolPctMax" in parameterDetails && (
          <div className={styling.inputPropertyMinMax}>
            <ParameterToleranceInput
              id={`${parameterKey}-min`}
              defaultValue={initInputValues[parameterKey]?.tolPctMin}
              placeholder={parameterDetails?.tolPctMin?.placeholder_text}
              readOnly={readOnly}
              isPublished = {isPublished }
              onChange={() => dispatch(setControlPanelDirty(true))}
              onBlur={(e) => {
                if (!readOnly) {
                  const parsedValue = getParsedValues(e?.target?.value);
                  dispatch(
                    updateControlPanelValues({
                      groupKey: groupKey,
                      parameterKey: parameterKey,
                      valueKey: "tolPctMin",
                      updateKey: "value",
                      value: parsedValue,
                      eventType: e?.type,
                    })
                  );
                }
              }}
              styling={styling}
            />

            <ParameterToleranceInput
              id={`${parameterKey}-max`}
              defaultValue={initInputValues[parameterKey]?.tolPctMax}
              placeholder={parameterDetails?.tolPctMax?.placeholder_text}
              readOnly={readOnly}
              onChange={() => dispatch(setControlPanelDirty(true))}
              onBlur={(e) => {
                if (!readOnly) {
                  const parsedValue = getParsedValues(e?.target?.value);
                  dispatch(
                    updateControlPanelValues({
                      groupKey: groupKey,
                      parameterKey: parameterKey,
                      valueKey: "tolPctMax",
                      updateKey: "value",
                      value: parsedValue,
                      eventType: e?.type,
                    })
                  );
                }
              }}
              styling={styling}
              isPublished={isPublished}
            />
          </div>
        )}

        {hasAccessPermission && (<div className={styling.warningIcon}>
          {parameterDetails?.errors?.length ? (
            <HvTooltip title={getToolTip(parameterDetails?.errors)}>
              <img id={`warning_${parameterKey}`} alt="warning-icon" src={ICONS.WARNINGTRIANGLE} />
            </HvTooltip>
          ) : (
            <div style={{ minWidth: 32 }}></div>
          )}
        </div>)}
      </HvGrid>
    );
  };

  return parameterDetails && Object.keys(initInputValues).length !== 0 && renderParameterGrid();
};

Parameter.propTypes = {
  parameterDetails: PropTypes.shape({
    value: PropTypes.shape({
      ui_type: PropTypes.string,
      isReadOnly: PropTypes.bool,
      isEnabled: PropTypes.bool,
      value_type: PropTypes.object
    }),
    guiunit:PropTypes.shape({
      options:PropTypes.array
    }),
    valueKey:PropTypes.shape({
      options:PropTypes.string
    })
  })
};
export default React.memo(Parameter);
