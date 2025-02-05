import { HvDropdownWrapper } from "@core/controls/Wrappers";
import styles from "./styles";
import TaskControlIcon from "../TaskControlIcon/TaskControlIcon";
import { useSelector, useDispatch } from "react-redux"
import { ICONS } from "@assets/icons/icons";
import { updatedBindingValueInControlPanel } from "@pages/workflowManagement/components/store/workspaceSlice";
import { SOURCENODEID, BINDING } from "@core/constants";
import metaDataService from "@core/utilities/metaDataService";
import { HvButton } from "@hitachivantara/uikit-react-core";
import useHandleTaskNodeBindNavigation from "./useHandleTaskNodeBindNavigation";
import { useQuery } from "@apollo/client";
import { GET_NODE_SELECTOR_BINDING_OPTIONS } from "@core/services/dataService/workSpace/queries";
import React from "react";
import PropTypes from "prop-types";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { useTranslation } from "react-i18next";

function TaskSelectorDropdown({nodeSelectorFilter, parameterKey, groupKey, parameterDetails, initInputKeys, isEnabled, readOnly}) {

  const workSpaceId = useSelector((state) => state.workSpaceSaveInfo?.workSpaceId);
  const { t } = useTranslation();

  const dispatch = useDispatch();
  const styling = styles;
  const inputMetaDataDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);
  const targetNodeId = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails?.data?.id);

  const { data: nodeSelectorBindingOptions } = useQuery(
    GET_NODE_SELECTOR_BINDING_OPTIONS,
    {
      variables: {
        p_workspace_id: workSpaceId,
        p_target_task_instance_id: targetNodeId,
        p_node_selector_filter: nodeSelectorFilter,
        p_option_code: BINDING,
      },
      fetchPolicy: "no-cache"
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
      sourceParamUnitValue : selectedNode.param_for_data_binding?.guiunit,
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
      id={parameterKey + "taskSelectorDataModel"}
      className={`${styling.taskSelectorBindingBtn} ${
        hasBinding(initInputKeys) && styling.dropdownBindingStyle
      }`}
    >
      { hasBinding(initInputKeys) ? (
         <HvButton
          classes={{ root: styling.taskSelectorBindedBtnStyle }}
          className={`${styling.bindingBtnStyle} ${ (!isEnabled || readOnly) && styling.disabledBindingBackground}`}
          variant="secondaryGhost"
          onClick={() => {
              validateAndNavigateToNode(initInputKeys);
          }}
        >
          <img alt="binded-value" src={ICONS.AMPERSAND} />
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
        id = {parameterKey + "InputValue"}
        status="valid"
        variableWidth={ true }
        placeholder={t("Placeholders.Select_Task")}
        disabled= {!isEnabled || readOnly}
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
                Status = { option.node_status }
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
    initInputKeys: PropTypes.array,
    isEnabled: PropTypes.bool,
    readOnly: PropTypes.bool
};

export default React.memo(TaskSelectorDropdown);

