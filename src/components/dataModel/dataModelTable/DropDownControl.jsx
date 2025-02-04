import { updateControlPanelValues } from "@pages/workflowManagement/components/store/workspaceSlice";
import React from "react";
import { useDispatch } from "react-redux";
import styles from './styles';
import PropTypes from "prop-types";
import { EventType } from "@core/constants";
import { HvDropdownWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import useControlPermissionService from "@core/controls/useControlPermissionService";
function DropDownControl(props) {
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

  return (
    <HvDropdownWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
      andAccess={readOnly}
      id={parameterKey + "-dropdown1"}
      singleSelectionToggle={false}
      disabled={props?.isEnabled || !hasAccessPermission}
      classes={{ rootList: styling.dropdownListContainerInner, container:styling.dropdownListContainerOuter, }}
      value={selectedDropDownValue}
      disablePortal={true}
      values={dropDownOptions?.map((option) => {
        // most dropdowns will have only string options. 
        // however sometimes we need to have objects (eg. in index match when the user has to select a parameter)
        // so the actual value that's store in data model vs what's displayed to the user could be different
        // the options in deopdown options list can either be string or an object.
        return typeof option === 'string' 
          ? {
            label: option, 
            selected: option === selectedDropDownValue
          }
          : {
            label: option.label, 
            // here to check for "selected", we compare the parameter value (selectedDropdownValue) with option.id or option.value
            // TO-DO we should finalize on only one (id or value) in the backend data models, and make the change here
            // Currently "value" seems like a better fit. Only reason to use "id" would be if HvComponents work well with id or something (unsure)
            selected: (option.id && option.id === selectedDropDownValue)
              || (option.value && option.value === selectedDropDownValue)
          }
      })}
      onChange={(option) => {
        dispatch(
          updateControlPanelValues({
            groupKey: groupKey,
            parameterKey: parameterKey,
            keyPath:keyPath+'.'+valueKey+'.value',
            valueKey: valueKey,
            updateKey: "value",
            // give preference to id / value attributes over the label attribute of option
            // TO-DO we should finalize on only one (id or value) in the backend data models, and make the change here
            value: option && (option.id || option.value || option.label),
            eventType: EventType.onChange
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
