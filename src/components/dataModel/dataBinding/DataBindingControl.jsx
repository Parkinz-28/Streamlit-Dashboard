import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  HvButton,
  HvGrid,
} from "@hitachivantara/uikit-react-core";
import DataBindingView from "../dataBinding/DataBindingView";
import EditDataBindingPopup from "../dataBinding/EditDataBindingPopup";
import { ICONS } from "@assets/icons/icons";
import metaDataService from "@core/utilities/metaDataService";
import { extractAliasName } from "@core/utilities/metaDataUtilities";
import { sourceNodeDetails } from "@core/utilities/misc";
import PropTypes from "prop-types";
import styles from "./styles";
import { AGGREGATOR, CONTROL_PANEL_ID,ID } from "@core/constants";
import {
  updatedBindingValueInControlPanel,
  removeBindingValueInControlPanel,
} from "@pages/workflowManagement/components/store/workspaceSlice";
import useHandleTaskNodeBindNavigation from "../dataModelTable/useHandleTaskNodeBindNavigation";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import BoundIcon from "@components/boundIcon/BoundIcon";
import { AccessData, AccessType } from "@core/controlAccessIds";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import { readOnlyExecutionStatus } from "@core/enums";
import { useSearchParams } from "react-router-dom";

const DataBindingControl = ({
  groupKey,
  parameterKey,
  valueKey,
  keyPath,
  selectedValue,
  parameterDetails,
  children,
  disabled,
  hasAccessPermission
}) => {
  const dispatch = useDispatch();
  const { validateAndNavigateToNode } = useHandleTaskNodeBindNavigation();
  const styling = styles;

  // States for dataBinding
  const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
  const [unitValue, setUnitValue] = useState([]);
  const [bindingItemData, setBindingItemData] = useState({});
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [sourceNodeId, setSourceNodeId] = useState("");
  const [displayEdit, setDisplayEdit] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);

  const label = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.label);
  const taskType = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.taskType);
  const inputMetaDataDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode?.InputMetadata);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const isAggregatorPanel = taskType === AGGREGATOR[0];

  const { setupNodeBindingData } = metaDataService(inputMetaDataDetails);
  const isBinding = selectedValue?.isBinding ?? false;
  const { isCanvasLocked } = useCanvasLocked();
  const [searchParams] = useSearchParams();
    const taskInstanceId = searchParams?.get(ID);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);
  const currentExecutingStatus = Object.values(readOnlyExecutionStatus).includes(
      nodeStatus
    );
  const readOnly = isCanvasLocked || currentExecutingStatus;

  const boundDataCallBack = (
    sourceParameterPath,
    sourceParamValue,
    sourceParamUnitValue,
    sourceNodeId,
    sourceParamterOrigin,
    setButtonLoader,
    sourceParameterName
  ) => {
    const nodeData = {
      sourceParamValue,
      sourceParamUnitValue,
      sourceNodeId,
      sourceParamterOrigin,
      sourceParameterPath,
      sourceParameterName,
      inputMetaDataDetails,
      bindingItemValue: bindingItemData?.value?.value,
      targetParameterDetails: parameterDetails,
    };
    const { metaDataKey, aliasesData } = setupNodeBindingData(nodeData);
    dispatch(
      updatedBindingValueInControlPanel({
        groupKey: groupKey,
        parameterKey: parameterKey,
        keyPath: keyPath + "." + valueKey + ".value",
        valueKey: valueKey,
        updateKey: "value",
        metaDataKey: metaDataKey,
        aliasesData: aliasesData,
      })
    );
    setButtonLoader(false);
    setOpenDataBindingDialog(false);
    setUnitValue([]);
  };

  const handleBindingRightClick = (event, item, paramDetails) => {
    let result = sourceNodeDetails(item, workSpaceNodes, inputMetaDataDetails);
    setSourceNodeName(result?.data?.label);
    setSourceNodeId(result?.data?.id);
    setAnchorEl(event.target.parentElement);
    if (result === undefined) {
      setDisplayEdit(false);
    }
    const bindingItem = {
      value: item,
    };
    setBindingItemData(bindingItem);
  };

  const onEditBindingHandler = () => {
    setOpenDataBindingDialog(true)
  };

  const onDeleteBindingHandler = () => {
    dispatch(
      removeBindingValueInControlPanel({
        groupKey: groupKey,
        parameterKey: parameterKey,
        valueKey: valueKey,
        updateKey: "value",
        valueToBeDeleted: extractAliasName(bindingItemData?.value?.value),
      })
    );
    setBindingItemData({});
    setSourceNodeName("");
    setSourceNodeId("");
  };

  return (
    <HvGrid display="flex" flex="1" alignItems="center">
      {valueKey === "value" &&
        (isBinding ? (
          <HvButton
            data-automation-tag={"binded-ampersand"}
            className={styling.bindingBtnStyle}
            variant="secondaryGhost"
            onClick={() => {
              validateAndNavigateToNode(selectedValue);
            }}
            onContextMenu={(event) => {
              if (hasAccessPermission && !readOnly && !parameterDetails?.value?.uneditableBinding) {
                event.preventDefault();
                handleBindingRightClick(event, selectedValue, parameterDetails);
              }
            }}
            icon
          >
            <BoundIcon value={selectedValue.value} inputMetadata={inputMetaDataDetails} tooltipContainerId={CONTROL_PANEL_ID} />
          </HvButton>
        ) : (
          !parameterDetails?.value?.restrictBinding && <HvButtonWrapper
            {...AccessData.inputPanelAccess}
            accessType={AccessType.enablement}
            andAccess={readOnly || disabled}
            icon
            onClick={() => setOpenDataBindingDialog(true)}
            className={`${styling.dropDownBindingButton} ${isCanvasLocked ? styling.opacityClass : ''}`}
          >
            <img alt="" src={ICONS.BIND} className={styling.dropDownBindingButton}/>
          </HvButtonWrapper>
        ))}
      {children}
      {openDataBindingDialog && (
        <DataBindingView
          sourceNodeId={sourceNodeId}
          setSourceNodeId={setSourceNodeId}
          openDataBindingDialog={openDataBindingDialog}
          setOpenDataBindingDialog={setOpenDataBindingDialog}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          title={parameterDetails?.displayName}
          isAggregator={isAggregatorPanel}
          taskLabel={label}
          boundDataCallBack={boundDataCallBack}
          valueType={parameterDetails?.value?.value_type}
          parameterDetails={parameterDetails}
        ></DataBindingView>
      )}
      {anchorEl !== null && (
        <EditDataBindingPopup
          anchorEl={anchorEl}
          setAnchorEl={setAnchorEl}
          onEdit={onEditBindingHandler}
          onDelete={onDeleteBindingHandler}
          displayEdit={displayEdit}
        />
      )}
    </HvGrid>
  );
};

DataBindingControl.propTypes = {
  groupKey: PropTypes.string,
  parameterKey: PropTypes.string,
  valueKey: PropTypes.string,
  keyPath: PropTypes.string,
  selectedValue: PropTypes.object,
  parameterDetails: PropTypes.object,
  children: PropTypes.node,
  disabled: PropTypes.bool,
  hasAccessPermission: PropTypes.bool
};

export default DataBindingControl;
