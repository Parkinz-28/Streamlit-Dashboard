import { HvButtonWrapper, HvDropdownWrapper } from "@core/controls/Wrappers";
import styles from "./styles";
import TaskControlIcon from "../TaskControlIcon/TaskControlIcon";
import { useSelector, useDispatch } from "react-redux"
import { ICONS } from "@assets/icons/icons";
import { updatedBindingValueInControlPanel } from "@pages/workflowManagement/components/store/workspaceSlice";
import { SOURCENODEID } from "@core/constants";
import metaDataService from "@core/utilities/metaDataService";
import { HvButton } from "@hitachivantara/uikit-react-core";
import useHandleTaskNodeBindNavigation from "./useHandleTaskNodeBindNavigation";
import { useQuery } from "@apollo/client";
import { GET_NODE_SELECTOR_BINDING_OPTIONS } from "@core/services/dataService/workSpace/queries";
import { createSelector } from "@reduxjs/toolkit";
import React from "react";
import PropTypes from "prop-types";

function TaskSelectorDropdown({nodeSelectorFilter, parameterKey, groupKey, parameterDetails, initInputKeys}) {

  const workSpaceId = useSelector((state) => state.workSpaceSaveInfo?.workSpaceId);


  const dispatch = useDispatch();
  const styling = styles;
  const getSelectedNodeData = (state) => state.workspaceStore.canvas.selectedNode;

  const getInputMetaDataDetails = createSelector(
    getSelectedNodeData,
    (selectedNodeData) => selectedNodeData.InputMetadata
  );
  const getTargetNodeId = createSelector(
    getSelectedNodeData,
    (selectedNodeData) => selectedNodeData?.nodeDetails?.data?.id
  );

  const inputMetaDataDetails = useSelector(getInputMetaDataDetails);
  const targetNodeId = useSelector(getTargetNodeId);

  const { data: nodeSelectorBindingOptions } = useQuery(
    GET_NODE_SELECTOR_BINDING_OPTIONS,
    {
      variables: {
        p_workspace_id: workSpaceId,
        p_target_task_instance_id: targetNodeId,
        p_node_selector_filter: nodeSelectorFilter,
        p_option_code: "binding",
      },
    }
  );

  
  const { resolve, setupNodeBindingData } = metaDataService(inputMetaDataDetails);

  const selectedNodeId = resolve(initInputKeys?.value,{resolveKey: SOURCENODEID})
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
      sourceParamUnitValue : null,
      sourceNodeId,
      sourceParamterOrigin : selectedNode.param_for_data_binding?.origin,
      sourceParameterPath : selectedNode.param_for_data_binding?.param_path,
      sourceParameterName: selectedNode.param_for_data_binding?.display_name,
      inputMetaDataDetails,
      bindingItemValue: initInputKeys?.value,
      targetParameterDetails: parameterDetails
    }

    const { metaDataKey, aliasesData } = setupNodeBindingData(nodeData)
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
      id={parameterKey + "tasSelectorDataModel"}
      className={`${styling.taskSelectorBindingBtn} ${
        hasBinding(initInputKeys) && styling.dropdownBindingStyle
      }`}
    >
      { hasBinding(initInputKeys) ? (
         <HvButton
          classes={{ root: styling.taskSelectorBindedBtnStyle }}
          className={styling.bindingBtnStyle}
          variant="secondaryGhost"
          onClick={() => {
              validateAndNavigateToNode(initInputKeys);
          }}
        >
          <img alt="binded-value" src={ICONS.AMPERSAND} />
       </HvButton>
      ) : (
        <HvButtonWrapper
          variant="secondaryGhost"
          className={styling.bindIcon}
          startIcon={<img alt="" src={ICONS.BIND} />}
        />
      )}

      <HvDropdownWrapper
        className={`${styling.dropDownWithIcon}`}
        classes={{ rootList: styling.dropdownListContainerInner, container:styling.dropdownListContainerOuter }}
        id = {parameterKey + "InputValue"}
        status="valid"
        variableWidth={ true }
        values={ nodeSelectorBindingOptions?.nodeOptions.map((option) => {
          return {
            id: option.node_id,
            ...option,
            label: (
              <TaskControlIcon
                type={option?.node_type}
                label={option?.node_label}
                id={ option.node_id }
                station={option.station_name}
                status = { option.node_status }
              />
            ),
            selected:
              option.node_id.toString() === selectedNodeId?.toString()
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
    initInputKeys: PropTypes.array
};

export default React.memo(TaskSelectorDropdown);

