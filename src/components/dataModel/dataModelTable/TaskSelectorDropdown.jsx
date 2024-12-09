import { HvButtonWrapper, HvDropdownWrapper } from "@core/controls/Wrappers";
import styles from "./styles";
import TaskControlIcon from "../TaskControlIcon/TaskControlIcon";
import { useSelector, useDispatch } from "react-redux"
import { ICONS } from "@assets/icons/icons";
import { updatedBindingValueInControlPanel, setAggregatorPanelDirty, setControlPanelDirty, setSelectedNodeDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import { CIRCULAR_CONNECTION, SOURCENODEID } from "@core/constants";
import metaDataService from "@core/utilities/metaDataService";
import { HvButton } from "@hitachivantara/uikit-react-core";
import useHandleTaskNodeBindNavigation from "./useHandleTaskNodeBindNavigation";
import { useLazyQuery } from "@apollo/client";
import { GET_NODE_SELECTOR_BINDING_OPTIONS } from "@core/services/dataService/workSpace/queries";
import { createSelector } from "@reduxjs/toolkit";
import { useEffect, useState } from "react";

function TaskSelectorDropdown({nodeFilterParams, parameterKey, groupKey, parameterDetails, initInputKeys}) {

  const workSpaceId = useSelector((state) => state.workSpaceSaveInfo?.workSpaceId);

  const [nodeSelectorBindingOptions] = useLazyQuery(GET_NODE_SELECTOR_BINDING_OPTIONS, {
    fetchPolicy: "no-cache",
  });

  const dispatch = useDispatch();
  const styling = styles;
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes)
  const [taskNodeOptions, setTaskNodeOptions] = useState([])
  // add condition for node_id and targetNodeId

  const getWorkSpaceStoreData = createSelector((state)=> state.workspaceStore.canvas.selectedNode, (selectedNodeData)=> ({
    inputMetaDataDetails: selectedNodeData.InputMetadata,
    targetNodeId: selectedNodeData?.nodeDetails?.data?.id
  })); 
  const {inputMetaDataDetails, targetNodeId} = useSelector(getWorkSpaceStoreData);

  const { resolve, setupNodeBindingData } = metaDataService(inputMetaDataDetails);

  const selectedNodeId = resolve(initInputKeys.value,{resolveKey: SOURCENODEID})
  console.log(selectedNodeId)
  const { validateAndNavigateToNode } = useHandleTaskNodeBindNavigation({inputMetaDataDetails, workSpaceNodes})
  console.log(workSpaceId,targetNodeId)
  useEffect(() => {
    nodeSelectorBindingOptions({
        variables: { "p_workspace_id": workSpaceId , "p_target_task_instance_id" : targetNodeId,"p_node_selector_filter": "FileProducer", "p_option_code": "binding"}
    },
    {
      fetchPolicy: 'network-only'
    }).then((res) => {
      if(res){
       const dropdownBindingOptions = res?.data?.fn_get_node_selector_binding_options;
       console.log(dropdownBindingOptions, 'dropdownBindingOptions')
       const taskNodeOptions = dropdownBindingOptions.filter((node) => {
        return  node.node_id !== targetNodeId
       })
       setTaskNodeOptions(taskNodeOptions)

      }
    });
    }, [])

  const hasBinding = (item) => { //need to check
    console.log(item)
    return (
      item?.isFormulaGenerated ||
      item?.isBinding ||
      item?.isVectorGenerated
    );
  };

  const onTaskNodeSelection = (selectedNode) => {
    console.log(selectedNode, "selectedNode")
    const sourceNodeId = selectedNode.id;
    const nodeData = { // need to check
      sourceParamValue : null,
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
    const checkCircular = sessionStorage.getItem(CIRCULAR_CONNECTION); //need to remove

    if (checkCircular === "false" || checkCircular === null) {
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
    }
  };

  return (
    <div
      tabIndex={-1}
      id="bindingInDataModel"
      className={`${styling.taskSelectorBindingBtn} ${
        hasBinding(initInputKeys) && styling.dropdownBindingStyle
      }`}
    >
      { hasBinding(initInputKeys) ? (
         <HvButton
         classes={{root: styling.taskSelectorBindedBtnStyle}}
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
          startIcon={<img alt="" src={ICONS.BIND} />}
        />
      )}

      <HvDropdownWrapper
        className={`${styling.dropDownWithIcon}`}
        status="valid"
        variableWidth={ true }
        values={ taskNodeOptions.map((option) => {
          return {
            id: option.node_id,
            ...option,
            label: (
              <TaskControlIcon className={styling.taskContolIcon}
                type={option?.node_type}
                label={option?.node_label}
                id={ option.node_id }
                station={option.station_name}
                status = { option.node_status }
              />
            ),
            selected:
              option.node_id.toString() === selectedNodeId?.toString() &&
              hasBinding(initInputKeys),
          };
        })}
        onChange={onTaskNodeSelection}
      />
    </div>
  );
}
export default TaskSelectorDropdown;
