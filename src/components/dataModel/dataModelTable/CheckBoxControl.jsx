import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { HvCheckBoxWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import styles from "./styles";
import PropTypes from "prop-types";
import { updateControlPanelValues } from "@pages/workflowManagement/components/store/workspaceSlice";
import DataBindingControl from "../dataBinding/DataBindingControl";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import metaDataService from "@core/utilities/metaDataService";
import { convertToBoolean } from "@core/utilities/misc";

function CheckBoxControl(props) {
  const {
    groupKey,
    parameterKey,
    checkBoxDisplay,
    defaultValue,
    currentExecutingStatus,
    readOnly,
    checkBoxEnable,
    parameterDetails,
  } = props;
  const dispatch = useDispatch();
  const { getControlPermission } = useControlPermissionService();
  const checkBoxPermission = getControlPermission(AccessData.inputPanelAccess.accessId);
  const styling = styles;
  const inputMetaDataDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode?.InputMetadata);
  const { resolve } = metaDataService(inputMetaDataDetails);
  const isBinding = defaultValue?.isBinding ?? false;
  const resolvedValue = isBinding ? convertToBoolean(resolve(defaultValue?.[checkBoxDisplay])) : defaultValue?.[checkBoxDisplay];

  const checkBoxChange = (value, eventType) => {
    dispatch(
      updateControlPanelValues({
        groupKey: groupKey,
        parameterKey: parameterKey,
        valueKey: checkBoxDisplay,
        updateKey: "value",
        value: value,
        eventType: eventType,
      })
    );
  };

  const showIndeterminate = () => {
    return resolvedValue === "" || resolvedValue === null || resolvedValue === "null";
  }

  const getClassName = () => {
    let className = "";
    if (!checkBoxPermission) className += `${styling.cursorInput} `;
    if (isBinding) {
      className += `${styling.bindedCheckbox} `
      className += resolvedValue || showIndeterminate() ? `${styling.truthyCheckbox} ` : `${styling.falsyCheckbox} `;
    }
    return className.trim();
  }

  return (
    <DataBindingControl
      groupKey={groupKey}
      parameterKey={parameterKey}
      valueKey={checkBoxDisplay}
      keyPath=""
      selectedValue={defaultValue}
      readOnly={readOnly}
      parameterDetails={parameterDetails}
      disabled={checkBoxEnable || !checkBoxPermission || isBinding}
      hasAccessPermission={checkBoxPermission}
    >
      <HvCheckBoxWrapper
        {...AccessData.inputPanelAccess}
        accessType={AccessType.readOnly}
        andAccess={currentExecutingStatus || readOnly}
        id={groupKey + parameterKey + checkBoxDisplay + "-checkbox"}
        indeterminate={showIndeterminate()}
        checked={showIndeterminate() ? false : resolvedValue}
        disabled={checkBoxEnable || !checkBoxPermission || isBinding}
        onChange={(e) => {
          checkBoxChange(e?.target?.checked, e?.type);
        }}
        className={getClassName()}
      />
    </DataBindingControl>
  );
}

CheckBoxControl.propTypes = {
  groupKey: PropTypes.string,
  parameterKey: PropTypes.string,
  checkBoxDisplay: PropTypes.string,
  defaultValue: PropTypes.object,
  currentExecutingStatus: PropTypes.string,
  readOnly: PropTypes.bool,
  checkBoxEnable: PropTypes.bool,
  parameterDetails: PropTypes.object,
};

export default React.memo(CheckBoxControl);
