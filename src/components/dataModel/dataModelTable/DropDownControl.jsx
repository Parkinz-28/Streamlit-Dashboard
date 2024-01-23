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
    isEnabled,
    currentExecutingStatus,
    keyPath,
    isPreliminaryApproved,
    isProjectArchived,
    isEnabledConditional
  } = props;
  const dispatch = useDispatch();
  const styling = useStyles();
  return (
    <HvDropdown
      id={parameterKey + "-dropdown1"}
      singleSelectionToggle={false}
      readOnly={readOnly || (currentExecutingStatus && !props.aggregatorPanel) || isPublished || isPreliminaryApproved || isProjectArchived || isEnabled}
      disabled={isEnabledConditional}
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
  aggregatorPanel: PropTypes.bool,
  isPreliminaryApproved: PropTypes.bool,
  isProjectArchived: PropTypes.bool,
  keyPath: PropTypes.string
};

export default DropDownControl;
