import {
  HvGrid,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import React, { useRef } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { Caution } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import styles from "./styles";
import { updateControlPanelValues, setControlPanelDirty } from "@pages/workflowManagement/components/store/workspaceSlice";
import {
  CONFIG_TYPE,
  DAT,
  DROPDOWN,
  MAX_CHAR_CTRL_PANAL_INPUT,
  MODEL_KEYS,
  GUIUNIT,
  VALUE,
  GENERAL_INPUTS,
  NODESELECTOR,
  ID,
  CONTROL_PANEL_ID
} from "@core/constants";
import { InputAdornment } from "@mui/material";
import { useTranslation } from "react-i18next";
import ParameterInputDisplay from "./ParameterInputDisplay";
import CheckBoxControl from "./CheckBoxControl";
import DropDownControl from "./DropDownControl";
import { readOnlyExecutionStatus } from "@core/enums";
import { getParsedValues } from "@core/utilities/dataModelUtilities";
import ArresterTextboxDisplay from "./ArresterTextboxDisplay";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { HvInputWrapper } from "@core/controls/Wrappers";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import TaskSelectorDropdown from "./TaskSelectorDropdown";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import { useSearchParams } from "react-router-dom";
import { useReferencedUnmountAction } from "@customHooks/useReferencedUnmountAction";

const ParameterTooltip = ({ title, children }) => (
      <HvTooltip containerId={CONTROL_PANEL_ID} title={<HvTypography data-automation-tag={"paramter-displayName-tooltip"} >{title}</HvTypography>} placement="top-start">
        {children}
  </HvTooltip>
);

const ParameterCheckBoxControl = ({
  parameterDetails,
  groupKey,
  parameterKey,
  checkBoxPropertyKey,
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
      checkBoxPropertyKey={checkBoxPropertyKey}
      defaultValue={defaultValue}
      currentExecutingStatus={currentExecutingStatus}
      checkBoxEnable={!isEnabled}
      readOnly={readOnly}
      parameterDetails={parameterDetails}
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
  styling,
  parameterDetails,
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
      variableWidth={true}
      parameterDetails={parameterDetails}
    />
  </div>
);

ParameterDropDownControl.propTypes = {
  groupKey: PropTypes.string,
  parameterKey: PropTypes.string,
  valueKey: PropTypes.string,
  keyPath: PropTypes.string,
  selectedDropDownValue: PropTypes.object,
  dropDownOptions: PropTypes.array,
  readOnly: PropTypes.bool,
  isEnabled: PropTypes.bool,
  styling: PropTypes.object,
  parameterDetails: PropTypes.object
}

ParameterCheckBoxControl.propTypes = {
  parameterDetails:PropTypes.object,
  groupKey: PropTypes.string ,
  parameterKey: PropTypes.string,
  checkBoxPropertyKey: PropTypes.string,
  defaultValue: PropTypes.string,
  currentExecutingStatus: PropTypes.string,
  isEnabled: PropTypes.bool,
  readOnly: PropTypes.bool,
  styling: PropTypes.object
}

const ParameterToleranceInput = ({
  id,
  defaultValue,
  placeholder,
  readOnly,
  onBlur,
  styling,
  onChange
}) => {
  const hasUnDispatchedChangesRef = useRef(false);
  const inputValueRef = useRef(defaultValue);

  // make sure that before component unmounts, that it's latest changes are sent to redux store
  // this is needed if element has focus and user scrolls a lot, thus destroying this component.
  useReferencedUnmountAction(() => {
    if (hasUnDispatchedChangesRef.current) {
      onBlur(inputValueRef.current);
    }
  });

  return (
    <HvTooltip
      title={
        defaultValue?.length > MAX_CHAR_CTRL_PANAL_INPUT ? (
          <HvTypography>{defaultValue}</HvTypography>
        ) : (
          ""
        )
      }
      containerId={CONTROL_PANEL_ID}
    >
      <HvInputWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly} andAccess = {readOnly}
        id={id}
        inputProps={{ autoComplete: "off" }}
        className={styling?.inputMinBoxContainer}
        defaultValue={defaultValue}
        disableClear={true}
        placeholder={placeholder}
        onBlur={(e) => {
          hasUnDispatchedChangesRef.current = false;
          onBlur(e.target.value);
        }}
        onChange={(e) => {
          hasUnDispatchedChangesRef.current = true;
          inputValueRef.current = e.target.value;
          onChange(e);
        }}
        endAdornment={
          <InputAdornment className={styling?.percentageIcon}>
            %
          </InputAdornment>
        }
      />
    </HvTooltip>
  );
};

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
  const unitColumnNotRequired =  useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration?.unitColumnNotRequiredForInputs ?? false);
  const [searchParams] = useSearchParams();
  const taskInstanceId = searchParams?.get(ID);

  const initInputValues = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initInputValues?.[parameterKey]);

  const isArresterTask = useSelector(
    (state) => !!state.workspaceStore.canvas.selectedNode.additional_configuration?.arresterConfiguration 
  );

  let checkBoxPropertyKey = `${parameterKey}cb`;
  if (parameterDetails[parameterKey] !== undefined) {
    checkBoxPropertyKey = parameterKey;
  }

  const datDisplay = Object.keys(parameterDetails)
    .filter((e) =>
      e.endsWith(DAT)
        ? e.endsWith(DAT)
        : parameterDetails[e]?.ui_type === DROPDOWN &&
          e === parameterKey
        ? e
        : ""
    )
    .pop();
    const { isCanvasLocked } = useCanvasLocked();

  const dispatch = useDispatch();
  const { t } = useTranslation();

  const getToolTip = (errorMessages) => {
    return (
      <div>
        <div className={styling.headerStyles}>
          <Caution />
          <HvTypography variant="title3">{t("ControlPanel.DataValidation")}</HvTypography>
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

  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);
  const currentExecutingStatus = Object.values(readOnlyExecutionStatus).includes(
    nodeStatus
  );

  const readOnly = isCanvasLocked || currentExecutingStatus;

  const isFirstGreaterThanSecond = (firstValue, secondValue) => {
    return firstValue > secondValue;
  };

  const isGenralInputs = groupKey === GENERAL_INPUTS.toUpperCase();
  const guiunitOptions = isFirstGreaterThanSecond(
    2,
    parameterDetails[GUIUNIT]?.options?.length
  );
  const dropdownClass =
    isGenralInputs && isArresterTask
      ? styling.dropdownArresterProperty
      : styling.dropdownProperty;
  const parameterOption = guiunitOptions ? styling.displayArrow : "";
  const paramValueKey = parameterDetails?.valueKey === CONFIG_TYPE;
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
        <div data-automation-tag="parameter-display-name" className={` ${styling.parameterDisplayName} ${!hasAccessPermission ? styling.cursorInput : ''} `}>
          <ParameterTooltip title={parameterDetails?.description}>
            <HvTypography id={`${parameterKey}${"_"}${t("Parameters.INPUT")}`}>
              {parameterDetails?.displayName}
            </HvTypography>
          </ParameterTooltip>
        </div>

        {parameterDetails[checkBoxPropertyKey]?.ui_type === "Checkbox" &&
          (
            <ParameterCheckBoxControl
              parameterDetails={parameterDetails}
              groupKey={groupKey}
              parameterKey={parameterKey}
              checkBoxPropertyKey={checkBoxPropertyKey}
              defaultValue={initInputValues}
              currentExecutingStatus={currentExecutingStatus}
              isEnabled={parameterDetails[checkBoxPropertyKey]?.isEnabled}
              readOnly={readOnly}
              styling={styling}
            />
          )}

        {parameterDetails?.value?.ui_type === "Checkbox" &&
          (
            <ParameterCheckBoxControl
              parameterDetails={parameterDetails}
              groupKey={groupKey}
              parameterKey={parameterKey}
              checkBoxPropertyKey={"value"}
              defaultValue={initInputValues}
              currentExecutingStatus={currentExecutingStatus}
              isEnabled={parameterDetails["value"]?.isEnabled}
              readOnly={readOnly}
              styling={styling}
            />
          )}

        {datDisplay && (
          <ParameterDropDownControl
            groupKey={groupKey}
            parameterKey={parameterKey}
            valueKey={datDisplay}
            keyPath={keyPath}
            selectedDropDownValue={initInputValues}
            dropDownOptions={parameterDetails[datDisplay]?.options}
            readOnly={parameterDetails[datDisplay]?.isReadOnly || readOnly}
            isEnabled={!parameterDetails[datDisplay]?.isEnabled}
            styling={{ dropDownControlClass }}
            parameterDetails={parameterDetails}
          />
        )}

        {parameterDetails?.value?.ui_type === "Textbox" &&
          (
            <ParameterInputDisplay
              groupKey={groupKey}
              parameterKey={parameterKey}
              keyPath={keyPath}
              parameterDetails={parameterDetails}
              nodeStatus={nodeStatus}
              displayFormulaDialogWindow={props.displayFormulaDialogWindow}
              initInputKeys={initInputValues}
            />
          )}


{/* task selector ui type which is used for the task nodes which has only one default paramter */}
        {parameterDetails?.value?.ui_type === NODESELECTOR &&
          (
            <TaskSelectorDropdown
              groupKey={groupKey}
              parameterKey={parameterKey}
              parameterDetails={parameterDetails}
              nodeSelectorFilter={parameterDetails?.value?.nodeSelectorFilter}
              initInputKeys={initInputValues}
              isEnabled={parameterDetails.value?.isEnabled}
              readOnly={readOnly}
            />
          )
        }

        {parameterDetails?.value?.ui_type === DROPDOWN &&
          (!isGenralInputs &&
          !isArresterTask &&
          !paramValueKey ? (
            <div className={`${styling.inputDropDown} ${!hasAccessPermission ? styling.cursorInput : ''}`}>
              <DropDownControl
                groupKey={groupKey}
                parameterKey={parameterKey}
                valueKey={MODEL_KEYS.value}
                keyPath={keyPath}
                selectedDropDownValue={initInputValues}
                dropDownOptions={parameterDetails?.value?.options}
                readOnly={parameterDetails?.value?.isReadOnly || readOnly}
                isEnabled={!parameterDetails?.value?.isEnabled}
                parameterDetails={parameterDetails}
                variableWidth={true}
              />
            </div>
          ) : (
            <ArresterTextboxDisplay
              groupKey={groupKey}
              parameterKey={parameterKey}
              readOnly={readOnly}
            />
          ))}
      {(parameterDetails?.value?.ui_type !== "NodeSelector") && (!unitColumnNotRequired &&
        ("guiunit" in parameterDetails ? (
          <div>
            {false ? (
              <div className={styling.textboxUnit}>
                {!outputToggle ? (
                  <HvTooltip
                    containerId={CONTROL_PANEL_ID}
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
                  selectedDropDownValue={initInputValues}
                  dropDownOptions={parameterDetails["guiunit"]?.options}
                  readOnly={readOnly || guiunitOptions || (isGenralInputs && isArresterTask)}
                  parameterDetails={parameterDetails}
                  variableWidth={true}
                />
              </div>
            )}
          </div>
        ) : (
          <div className={` ${styling.emptyDropdown} ${!hasAccessPermission ? styling.cursorInput : ''} `}></div>
        )   
      ))}
        {"tolPctMax" in parameterDetails && (
          <div className={styling.inputPropertyMinMax}>
            <ParameterToleranceInput
              id={`${parameterKey}-min`}
              defaultValue={initInputValues?.tolPctMin}
              placeholder={parameterDetails?.tolPctMin?.placeholder_text}
              readOnly={readOnly}
              onChange={() => dispatch(setControlPanelDirty(true))}
              onBlur={(newValue) => {
                if (!readOnly) {
                  const parsedValue = getParsedValues(newValue);
                  dispatch(
                    updateControlPanelValues({
                      groupKey: groupKey,
                      parameterKey: parameterKey,
                      valueKey: "tolPctMin",
                      updateKey: "value",
                      value: parsedValue,
                    })
                  );
                }
              }}
              styling={styling}
            />

            <ParameterToleranceInput
              id={`${parameterKey}-max`}
              defaultValue={initInputValues?.tolPctMax}
              placeholder={parameterDetails?.tolPctMax?.placeholder_text}
              readOnly={readOnly}
              onChange={() => dispatch(setControlPanelDirty(true))}
              onBlur={(newValue) => {
                if (!readOnly) {
                  const parsedValue = getParsedValues(newValue);
                  dispatch(
                    updateControlPanelValues({
                      groupKey: groupKey,
                      parameterKey: parameterKey,
                      valueKey: "tolPctMax",
                      updateKey: "value",
                      value: parsedValue,
                    })
                  );
                }
              }}
              styling={styling}
            />
          </div>
        )}

        {hasAccessPermission && (<div className={styling.warningIcon}>
          {parameterDetails?.errors?.length ? (
            <HvTooltip title={getToolTip(parameterDetails?.errors)} containerId={CONTROL_PANEL_ID}>
              <img id={`warning_${parameterKey}`} alt="warning-icon" src={ICONS.WARNINGTRIANGLE} />
            </HvTooltip>
          ) : (
            <div style={{ minWidth: 32 }}></div>
          )}
        </div>)}
      </HvGrid>
    );
  };

  return parameterDetails && renderParameterGrid();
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
