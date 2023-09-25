import { HvCheckBox } from "@hitachivantara/uikit-react-core";
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { updateControlPanelValues } from "pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";

function CheckBoxControl(props) {
  const { groupKey, parameterKey, checkBoxDisplay, defaultValue, currentExecutingStatus, readOnly } = props;
  const [tempCheckBox, setTempCheckBox] = useState(defaultValue);
  const dispatch = useDispatch();
  const checkBoxChange = (value) => {
    setTempCheckBox(value);
    dispatch(
      updateControlPanelValues({
        groupKey: groupKey,
        parameterKey: parameterKey,
        valueKey: checkBoxDisplay,
        updateKey: "value",
        value: value,
      })
    );
  };

  return (
    <HvCheckBox
      id={groupKey + parameterKey + checkBoxDisplay + "-checkbox"}
      checked={tempCheckBox}
      disabled={currentExecutingStatus || readOnly ? true : false}
      onChange={(e) => {
        checkBoxChange(e.target.checked);
      }}
    />
  );
}

export default React.memo(CheckBoxControl);
