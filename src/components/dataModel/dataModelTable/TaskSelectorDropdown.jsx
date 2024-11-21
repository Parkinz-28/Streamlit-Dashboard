import { HvButtonWrapper, HvDropdownWrapper } from "@core/controls/Wrappers";
import styles from "./styles";
import TaskControlIcon from "../TaskControlIcon/TaskControlIcon";
import { useSelector, useDispatch } from "react-redux"
import { ICONS } from "@assets/icons/icons";
import { setupNodeBindingData } from "@core/utilities/dataModelUtilities";
import { updatedBindingValueInControlPanel, setAggregatorPanelDirty, setControlPanelDirty, setSelectedNodeDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import { CIRCULAR_CONNECTION, SOURCENODEID } from "@core/constants";
import { resolveAliases } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { HvButton } from "@hitachivantara/uikit-react-core";
import useHandleTaskNodeBindNavigation from "./useHandleTaskNodeBindNavigation";


function TaskSelectorDropdown({nodeFilterParams, parameterKey, groupKey, parameterDetails, initInputKeys}) {
 
  const dispatch = useDispatch();
  const styling = styles;
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes)

  
  const taskNodeOptions = workSpaceNodes.filter((node) => {
   return nodeFilterParams.includes(node.data.taskType) 
  })

  const inputMetaDataDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);

  const selectedNodeId = resolveAliases(initInputKeys.value, inputMetaDataDetails, SOURCENODEID)
  const { validateAndNavigateToNode } = useHandleTaskNodeBindNavigation({inputMetaDataDetails, workSpaceNodes})
  
  const hasBinding = (item) => { //need to check
    return (
      item?.isFormulaGenerated ||
      item?.isBinding ||
      item?.isVectorGenerated
    );
  };

  const onTaskNodeSelection = (selectedNode) => {
    const sourceNodeId = selectedNode.id;

    const nodeData = { // need to check
      sourceParamValue : null,
      sourceParamUnitValue : null,
      sourceNodeId,
      origin : "input",
      boundpath : "RtotTMax",
      sourceParamName : "R tot max",
      inputMetaDataDetails,
      bindingItemValue: initInputKeys?.value,
      parameterDetails
    }

    const {newMetaDataValue, metaDataKey, aliasesData} = setupNodeBindingData(nodeData)
    const checkCircular = sessionStorage.getItem(CIRCULAR_CONNECTION); //need to remove

    if (checkCircular === "false" || checkCircular === null) {
      dispatch(
        updatedBindingValueInControlPanel({
          groupKey: groupKey,
          parameterKey: parameterKey,
          valueKey: "value",
          updateKey: "value",
          value: newMetaDataValue,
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
            ...option,
            id: option.id,
            label: (
              <TaskControlIcon className={styling.taskContolIcon}
                type={option?.type}
                label={option?.data.label}
                id={option.id}
                station={option.data.station}
              />
            ),
            selected:
              option.id === selectedNodeId?.toString() &&
              hasBinding(initInputKeys),
          };
        })}
        onChange={onTaskNodeSelection}
      />
    </div>
  );
}
export default TaskSelectorDropdown;
