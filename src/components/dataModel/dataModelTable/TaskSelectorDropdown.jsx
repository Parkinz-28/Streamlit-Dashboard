import { HvDropdownWrapper } from "@core/controls/Wrappers";
import styles from "./styles";
import TaskControlIcon from '@components/dataModel/dataBinding/TaskControlIcon';
import { useSelector, useDispatch } from "react-redux"
import { ICONS } from "@assets/icons/icons";
import { updatedBindingValueInControlPanel, validateBindingValueInControlPanel } from "@pages/workflowManagement/components/store/workspaceSlice";
import { SOURCENODEID, BINDING, VALUE } from "@core/constants";
import metaDataService from "@core/utilities/metaDataService";
import { HvButton } from "@hitachivantara/uikit-react-core";
import useHandleTaskNodeBindNavigation from "./useHandleTaskNodeBindNavigation";
import { useQuery } from "@apollo/client";
import { GET_NODE_SELECTOR_BINDING_OPTIONS } from "@core/services/dataService/workSpace/queries";
import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { useTranslation } from "react-i18next";
import BoundIcon from "@components/boundIcon/BoundIcon";

function TaskSelectorDropdown({nodeSelectorFilter, parameterKey, groupKey, parameterDetails, initInputKeys, isEnabled, readOnly}) {

  const workSpaceId = useSelector((state) => state.workSpaceSaveInfo?.workSpaceId);
  const { t } = useTranslation();

  const dispatch = useDispatch();
  const styling = styles;
  const inputMetaDataDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);
  const targetNodeId = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails?.data?.id);
  const { resolve, setupNodeBindingData } = metaDataService(inputMetaDataDetails);
  const selectedNodeId = resolve(initInputKeys?.value, {resolveKey: SOURCENODEID})

  const { data: nodeSelectorBindingOptions } = useQuery(
    GET_NODE_SELECTOR_BINDING_OPTIONS,
    {
      variables: {
        p_workspace_id: workSpaceId,
        p_target_task_instance_id: targetNodeId,
        p_node_selector_filter: nodeSelectorFilter,
        p_option_code: BINDING,
      },
      onCompleted: (data) => {
        // it's possible that the selected node no longer is part of the query list of possible nodes to bind to
        // this usually happens on blue nodes where the selected source has been deleted.
        // in such cases we want to trigger validtion for this param immediately, so that the undefined source error is seen in UI
        if (selectedNodeId && !data.nodeOptions.find(option => option.node_id === selectedNodeId)) {
          dispatch(validateBindingValueInControlPanel({ groupKey, parameterKey, valueKey: VALUE }));
        }
      }
    },
  );

  // the list of options from query might or might not contain the selected node id
  // this happens when the selected source node is deleted. 
  // Ideally we should only see this in blue nodes, because backend should set this value to null for white nodes
  // Either way, if the option isn't present in the dropdown list, we need to add a fake item with label: 'Deleted source'
  const dropdownNodeOptions = useMemo(() => {
    if (!nodeSelectorBindingOptions) { return null; }

    // if the original options contains the selected node id, or there is no selected node id, return the options as normal
    // else we add a fake option in the dropdown
    const originalOptions = nodeSelectorBindingOptions.nodeOptions;
    if (!selectedNodeId) { return originalOptions; }
    if (originalOptions.find(option => option.node_id.toString() === selectedNodeId.toString())) {
      return originalOptions;
    }

    // adding the fake option that will show the "Deleted source" text
    // user shouldn't actually be able to see this option in the option list dropdown, 
    // because we only expect this scenario to happen in blue nodes, where the parameter will be uneditable. 
    return [...originalOptions, { node_label: t("ControlPanel.SourceNotFound"), node_id: selectedNodeId, disabled: true }];

  }, [nodeSelectorBindingOptions, selectedNodeId]);

  const { validateAndNavigateToNode } = useHandleTaskNodeBindNavigation()
  const hasBinding = (item) => { //need to check
    return (
      item?.isFormulaGenerated ||
      item?.isBinding ||
      item?.isVectorGenerated
    );
  };

  const onTaskNodeSelection = (selectedNode) => {
    const sourceNodeId = selectedNode.id;
    const nodeData = {
      sourceParamValue :  selectedNode.param_for_data_binding?.value,
      sourceParamUnitValue : selectedNode.param_for_data_binding?.guiunit,
      sourceNodeId,
      sourceParamterOrigin : selectedNode.param_for_data_binding?.origin,
      sourceParameterPath : selectedNode.param_for_data_binding?.param_path,
      sourceParameterName: selectedNode.param_for_data_binding?.display_name,
      inputMetaDataDetails,
      bindingItemValue: initInputKeys?.value,
      targetParameterDetails: parameterDetails
    };

    const { metaDataKey, aliasesData } = setupNodeBindingData(nodeData);
    dispatch(
      updatedBindingValueInControlPanel({
        groupKey: groupKey,
        parameterKey: parameterKey,
        valueKey: "value",
        updateKey: "value",
        metaDataKey: metaDataKey,
        aliasesData: aliasesData,
      })
    );
  };

  return (
    <div
      tabIndex={-1}
      id={parameterKey + "taskSelectorDataModel"}
      className={`${styling.taskSelectorBindingBtn} ${
        hasBinding(initInputKeys) && styling.dropdownBindingStyle
      }`}
    >
      { hasBinding(initInputKeys) ? (
         <HvButton
          data-automation-tag={"binded-ampersand"}
          classes={{ root: styling.taskSelectorBindedBtnStyle }}
          className={`${styling.bindingBtnStyle} ${ (!isEnabled || readOnly) && styling.disabledBindingBackground}`}
          variant="secondaryGhost"
          onClick={() => {
              validateAndNavigateToNode(initInputKeys);
          }}
        >
          <BoundIcon value={initInputKeys.value} inputMetadata={inputMetaDataDetails} hideTooltip={true} />
       </HvButton>
      ) : (
        <HvButton icon
          className={`${!isEnabled && styling.opacityClass} ${
            styling.dropdownBindIcon}`}
          variant="secondaryGhost"
        >
          <img alt="bind-value" src={ICONS.BIND} />
        </HvButton>
      )}

      <HvDropdownWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
        singleSelectionToggle={false}
        andAccess = {readOnly || !isEnabled}
        className={`${styling.dropDownWithIcon} ${ (!isEnabled || readOnly) && styling.disabledBindingBackground}`}
        classes={{
          rootList: styling.dropDownList,
        }}
        id = {parameterKey + "InputValue"}
        status="valid"
        variableWidth={ true }
        placeholder={t("Placeholders.Select_Task")}
        disabled= {!isEnabled || readOnly}
        values={ dropdownNodeOptions && !dropdownNodeOptions?.length 
          ? [{ disabled: true, label: t('Placeholders.NoCompatibleSourcesMessage') }]
          : dropdownNodeOptions?.map((option) => {
          return {
            id: option.node_id,
            ...option,
            label: (
              <TaskControlIcon
                type={option?.node_type}
                label={option?.node_label}
                id={ option.node_id }
                station={option.station_name}
                Status = { option.node_status }
                isCircularReference = {option.is_circular_ref_node}
                disabledTask = {option.is_circular_ref_node}
              />
            ),
            selected:
              option.node_id.toString() === selectedNodeId?.toString(),
            disabled: option.is_circular_ref_node
          };
        })}
        onChange={onTaskNodeSelection}
      />
    </div>
  );
}

TaskSelectorDropdown.propTypes = {
  nodeSelectorFilter: PropTypes.string,
  parameterKey: PropTypes.string,
  groupKey: PropTypes.string,
  parameterDetails: PropTypes.object,
  initInputKeys: PropTypes.array,
  isEnabled: PropTypes.bool,
  readOnly: PropTypes.bool
};

export default React.memo(TaskSelectorDropdown);

