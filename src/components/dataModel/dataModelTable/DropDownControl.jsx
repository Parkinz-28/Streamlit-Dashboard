import { HvDropdown } from "@hitachivantara/uikit-react-core";
import { updateControlPanelValues } from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import useStyles from './styles';
import PropTypes from "prop-types";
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
    dataModelValues
  } = props;
  const dispatch = useDispatch();
  const styling = useStyles();
  return (
    <HvDropdown
      id={parameterKey + "-dropdown1"}
      singleSelectionToggle={false}
      disabled={isEnabled}
      readOnly={readOnly || (currentExecutingStatus && !props.aggregatorPanel) || isPublished || isPreliminaryApproved || isProjectArchived}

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
            eventType: e?.type,
            datKey: true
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
