import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { HvDropdownWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import styles from "./styles";
import PropTypes from "prop-types";
import { updateControlPanelValues } from "@pages/workflowManagement/components/store/workspaceSlice";
import DataBindingControl from "../dataBinding/DataBindingControl";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import metaDataService from "@core/utilities/metaDataService";
import { EventType } from "@core/constants";

function DropDownControl(props) {
  const {
    groupKey,
    parameterKey,
    valueKey,
    keyPath,
    selectedDropDownValue,
    dropDownOptions,
    readOnly,
    parameterDetails,
  } = props;
  const dispatch = useDispatch();
  const styling = styles;
  const { getControlPermission } = useControlPermissionService();
  const hasAccessPermission = getControlPermission(AccessData.inputPanelAccess.accessId);
  const inputMetaDataDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode?.InputMetadata);
  const { resolve } = metaDataService(inputMetaDataDetails);
  const isBinding = selectedDropDownValue?.isBinding ?? false;
  const selectedValue = isBinding ? resolve(selectedDropDownValue[valueKey]) : selectedDropDownValue[valueKey];

  return (
    <DataBindingControl
      groupKey={groupKey}
      parameterKey={parameterKey}
      valueKey={valueKey}
      keyPath={keyPath}
      selectedValue={selectedDropDownValue}
      readOnly={readOnly || AccessType.readOnly}
      parameterDetails={parameterDetails}
      disabled={props?.isEnabled || !hasAccessPermission}
    >
      <HvDropdownWrapper
        {...AccessData.inputPanelAccess}
        accessType={AccessType.readOnly}
        andAccess={readOnly}
        id={parameterKey + "-dropdown1"}
        singleSelectionToggle={false}
        disabled={props?.isEnabled || !hasAccessPermission || isBinding}
        classes={{
          rootList: styling.dropdownListContainerInner,
          container: styling.dropdownListContainerOuter,
        }}
        className={isBinding && valueKey !== "guiunit" ? styling.bindedDropdown : ""}
        value={selectedValue}
        disablePortal={true}
        values={dropDownOptions?.map((option) => {
          // most dropdowns will have only string options. 
          // however sometimes we need to have objects (eg. in index match when the user has to select a parameter)
          // so the actual value that's store in data model vs what's displayed to the user could be different
          // the options in deopdown options list can either be string or an object.
          return typeof option === "string"
            ? {
                label: option,
                selected: option === selectedValue,
              }
            : {
                label: option.label,
                // here to check for "selected", we compare the parameter value (selectedDropdownValue) with option.id or option.value
                // TO-DO we should finalize on only one (id or value) in the backend data models, and make the change here
                // Currently "value" seems like a better fit. Only reason to use "id" would be if HvComponents work well with id or something (unsure)
                selected:
                  (option.id && option.id === selectedValue) ||
                  (option.value && option.value === selectedValue),
              };
        })}
        onChange={(option) => {
          dispatch(
            updateControlPanelValues({
              groupKey: groupKey,
              parameterKey: parameterKey,
              keyPath: keyPath + "." + valueKey + ".value",
              valueKey: valueKey,
              updateKey: "value",
              value: option && (option.id || option.value || option.label),
              eventType: EventType.onChange,
            })
          );
        }}
        hasTooltips={true}
        title={selectedValue}
        variableWidth={props.variableWidth}
      />
    </DataBindingControl>
  );
}

DropDownControl.propTypes = {
  groupKey: PropTypes.string,
  parameterKey: PropTypes.string,
  valueKey: PropTypes.string,
  keyPath: PropTypes.string,
  selectedDropDownValue: PropTypes.object,
  dropDownOptions: PropTypes.array,
  readOnly: PropTypes.bool,
  parameterDetails: PropTypes.object,
  isEnabled: PropTypes.bool,
  variableWidth: PropTypes.bool,
};

export default React.memo(DropDownControl);