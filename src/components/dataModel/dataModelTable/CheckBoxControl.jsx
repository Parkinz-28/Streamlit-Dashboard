import { HvCheckBox } from "@hitachivantara/uikit-react-core";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateControlPanelValues } from "pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";

function CheckBoxControl(props) {
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const { groupKey, parameterKey, checkBoxDisplay, defaultValue, currentExecutingStatus, readOnly, checkBoxEnable } = props;
  const [tempCheckBox, setTempCheckBox] = useState(defaultValue);
  const dispatch = useDispatch();
  const checkBoxChange = (value,eventType) => {
    setTempCheckBox(value);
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
    <HvCheckBox
      id={groupKey + parameterKey + checkBoxDisplay + "-checkbox"}
      checked={tempCheckBox}
      disabled={currentExecutingStatus || readOnly || isPublished || checkBoxEnable ? true : false}
      onChange={(e) => {
        checkBoxChange(e?.target?.checked, e?.type);
      }}
    />
  );
}

export default React.memo(CheckBoxControl);
