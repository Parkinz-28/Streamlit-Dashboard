import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateControlPanelValues } from "@pages/workflowManagement/components/store/workspaceSlice";
import { HvCheckBoxWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";

function CheckBoxControl(props) {
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const { groupKey, parameterKey, checkBoxDisplay, defaultValue, currentExecutingStatus, readOnly, checkBoxEnable } = props;
  const dispatch = useDispatch();

  const checkBoxChange = (value,eventType) => {
    dispatch(
      updateControlPanelValues({
        groupKey: groupKey,
        parameterKey: parameterKey,
        valueKey: checkBoxDisplay,
        updateKey: "value",
        value: value,
        eventType: eventType
      })
    );
  };

  return (
    <HvCheckBoxWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
      andAccess={currentExecutingStatus || readOnly || isPublished}
      id={groupKey + parameterKey + checkBoxDisplay + "-checkbox"}
      checked={defaultValue}
      disabled={checkBoxEnable}
      onChange={(e) => {
        checkBoxChange(e?.target?.checked, e?.type);
      }}
    />
  );
}

export default React.memo(CheckBoxControl);
