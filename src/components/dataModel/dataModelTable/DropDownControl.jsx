import { HvDropdown } from "@hitachivantara/uikit-react-core";
import { updateControlPanelValues } from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import useStyles from './styles';
import PropTypes from "prop-types";
import { EventType } from "@core/constants";
function DropDownControl(props) {
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const {
    groupKey,
    parameterKey,
    valueKey,
    selectedDropDownValue,
    dropDownOptions,
    readOnly,
    keyPath
  } = props;
  const dispatch = useDispatch();
  const styling = useStyles();
  return (
    <HvDropdown
      id={parameterKey + "-dropdown1"}
      singleSelectionToggle={false}
      readOnly={readOnly || isPublished}
      disabled={props?.isEnabled}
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
            keyPath:keyPath+'.'+valueKey+'.value',
            valueKey: valueKey,
            updateKey: "value",
            value: e?.label,
            eventType: EventType.onChange
        })
        );
      }}
      hasTooltips={true}
      title={selectedDropDownValue}
    />
  );
}

DropDownControl.propTypes = {
  keyPath: PropTypes.string,
  readOnly: PropTypes.bool,
  isEnabled: PropTypes.bool
};

export default DropDownControl;
