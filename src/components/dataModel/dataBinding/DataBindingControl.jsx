import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  HvButton,
  HvGrid,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import HvTypographyWrapper from "@core/controls/HvTypographyWrapper";
import DataBindingView from "../dataBinding/DataBindingView";
import EditDataBindingPopup from "../dataBinding/EditDataBindingPopup";
import { ICONS } from "@assets/icons/icons";
import metaDataService from "@core/utilities/metaDataService";
import { extractAliasName } from "@core/utilities/metaDataUtilities";
import { sourceNodeDetails, boundedPathValue } from "@core/utilities/misc";
import PropTypes from "prop-types";
import styles from "./styles";
import { AGGREGATOR } from "@core/constants";
import {
  setAggregatorPanelDirty,
  updatedBindingValueInControlPanel,
  removeBindingValueInControlPanel,
} from "@pages/workflowManagement/components/store/workspaceSlice";
import { replaceNulltoItalic } from "@core/utilities/dataModelUtilities";
import useHandleTaskNodeBindNavigation from "../dataModelTable/useHandleTaskNodeBindNavigation";

const DataBindingControl = ({
  groupKey,
  parameterKey,
  valueKey,
  keyPath,
  selectedValue,
  parameterDetails,
  children,
  disabled,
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
    setOpenDataBindingDialog(false);
    setUnitValue([]);
  };

  const handleBindingRightClick = (event, item, paramDetails) => {
    event.preventDefault();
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
    if (taskType === AGGREGATOR[1]) {
      dispatch(setAggregatorPanelDirty(true));
    }
    dispatch(
      removeBindingValueInControlPanel({
        groupKey: groupKey,
        parameterKey: parameterKey,
        valueKey: valueKey,
        updateKey: "value",
        valueToBeDeleted: extractAliasName(bindingItemData?.value?.value),
      })
    );
  };

  const boundedValue = () => {
    return boundedPathValue(
      selectedValue,
      workSpaceNodes,
      inputMetaDataDetails
    );
  };

  return (
    <HvGrid display="flex" flex="1" alignItems="center">
      {valueKey === "value" &&
        (isBinding ? (
          <HvTooltip
            title={
              <HvTypography
                className={styling.tooltipStyle}
                dangerouslySetInnerHTML={{
                  __html: replaceNulltoItalic(boundedValue()),
                }}
              />
            }
          >
            <HvTypographyWrapper
              variant="link"
              onContextMenu={(event) => {
                handleBindingRightClick(event, selectedValue, parameterDetails);
              }}
            >
              <HvButton
                className={styling.bindingBtnStyle}
                variant="secondaryGhost"
                onClick={() => {
                  validateAndNavigateToNode(selectedValue);
                }}
                icon
              >
                <img alt="binded-value" src={ICONS.AMPERSAND} />
              </HvButton>
            </HvTypographyWrapper>
          </HvTooltip>
        ) : (
          <HvButton
            icon
            onClick={() => setOpenDataBindingDialog(true)}
            disabled={disabled}
            className={styling.dropDownBindingButton}
          >
            <img alt="" src={ICONS.BIND} className={styling.dropDownBindingButton}/>
          </HvButton>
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
};

export default DataBindingControl;
