import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateControlPanelValues } from "@pages/workflowManagement/components/store/workspaceSlice";
import { HvCheckBoxWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import styles from "./styles";

function CheckBoxControl(props) {
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const { groupKey, parameterKey, checkBoxDisplay, defaultValue, currentExecutingStatus, readOnly, checkBoxEnable } = props;
  const dispatch = useDispatch();
  const { getControlPermission } = useControlPermissionService();
  const checkBoxPermission = getControlPermission(AccessData.inputPanelAccess.accessId);
  const isFileEstimationRequired =  useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration?.isFileEstimationRequired ?? false);
  const styling = styles;

  const checkBoxChange = (value,eventType) => {
    dispatch(
      updateControlPanelValues({
        groupKey: groupKey,
        parameterKey: parameterKey,
        valueKey: checkBoxDisplay,
        updateKey: "value",
        value: value,
        eventType: eventType,
        isFileEstimationRequired: isFileEstimationRequired
      })
    );
  };

  return (
    <HvCheckBoxWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
      andAccess={currentExecutingStatus || readOnly || isPublished}
      id={groupKey + parameterKey + checkBoxDisplay + "-checkbox"}
      checked={defaultValue}
      className = {!checkBoxPermission ? styling.cursorInput : "" }
      disabled={checkBoxEnable || !checkBoxPermission}
      onChange={(e) => {
        checkBoxChange(e?.target?.checked, e?.type);
      }}
    />
  );
}

export default React.memo(CheckBoxControl);
