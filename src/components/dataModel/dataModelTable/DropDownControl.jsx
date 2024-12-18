import { updateControlPanelValues } from "@pages/workflowManagement/components/store/workspaceSlice";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import styles from './styles';
import PropTypes from "prop-types";
import { EventType } from "@core/constants";
import { HvDropdownWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "@core/controls/useControlPermissionService";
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
  const styling = styles;
  const { getControlPermission } = useControlPermissionService();
  const hasAccessPermission = getControlPermission(AccessData.inputPanelAccess.accessId);
  const isFileEstimationRequired =  useSelector((state) => !!state.workspaceStore.canvas.selectedNode.additional_configuration?.isFileEstimationRequired);
  return (
    <HvDropdownWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
      andAccess={readOnly || isPublished}
      id={parameterKey + "-dropdown1"}
      singleSelectionToggle={false}
      disabled={props?.isEnabled || !hasAccessPermission}
      classes={{ rootList: styling.dropdownListContainerInner, container:styling.dropdownListContainerOuter, }}
      value={selectedDropDownValue}
      disablePortal={true}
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
            eventType: EventType.onChange,
            isFileEstimationRequired: isFileEstimationRequired
        })
        );
      }}
      hasTooltips={true}
      title={selectedDropDownValue}
      variableWidth = {props.variableWidth}
    />
  );
}

DropDownControl.propTypes = {
  keyPath: PropTypes.string,
  readOnly: PropTypes.bool,
  isEnabled: PropTypes.bool,
  variableWidth: PropTypes.bool
};

export default React.memo(DropDownControl);
