import { HvDropdown } from "@hitachivantara/uikit-react-core";
import { updateControlPanelValues } from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import useStyles from './styles';
function DropDownControl(props) {
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const {
    groupKey,
    parameterKey,
    valueKey,
    selectedDropDownValue,
    dropDownOptions,
    readOnly,
    isEnabled,
    currentExecutingStatus
  } = props;
  const dispatch = useDispatch();
  const styling = useStyles();
  return (
    <HvDropdown
      id={parameterKey + "-dropdown1"}
      singleSelectionToggle={false}
      disabled={ (currentExecutingStatus && !props.aggregatorPanel) || isPublished ? true : isEnabled}
      readOnly={readOnly}

      classes={{ rootList: styling.dropdownListContainerInner}}
      value={selectedDropDownValue}
      values={dropDownOptions?.map((option) => {
        return {
          label: option,
          selected: option === selectedDropDownValue,
        };
      })}
      onChange={(e) => {
        dispatch(
          updateControlPanelValues({
            groupKey: groupKey,
            parameterKey: parameterKey,
            valueKey: valueKey,
            updateKey: "value",
            value: e?.label,
            eventType: e?.type
          })
        );
      }}
      hasTooltips={true}
      title={selectedDropDownValue}
    />
  );
}

export default DropDownControl;
