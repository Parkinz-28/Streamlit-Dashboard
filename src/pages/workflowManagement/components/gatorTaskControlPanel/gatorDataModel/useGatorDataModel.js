import { useEffect, useState } from "react";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from "react-redux";
import { updatedBindingValuesinAggIntTable, removeBindingValueInControlPanel } from "../store/gatorSlice";
import { getAliasesData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { convertBindingValueToString } from "@core/utilities/misc";
import { ALIAS_START, ALIAS_END } from "@core/constants";
import { setSelectedNodeDetails } from "../../workspaceCanvas/store/workspaceSlice";
import { useSearchParams } from 'react-router-dom';

const useGatorDataModel = (props) => {
    const dispatch = useDispatch();
    const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
    const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
    const availableNodesForBinding = workSpaceNodes?.filter((e) => e?.id !== selectedTaskNodeDetails?.id);
    const workSpaceId = useSelector(
        (state) => state.workspaceStore.canvas.workSpace.workspaceId
    );
    const gatorData = useSelector((state) => state.gatorStore.gatorRenderData);
    let gatorDataValues = useSelector((state) => state.gatorStore.gatorDataValues);
    const inputMetaDataDetails = useSelector((state) => state.gatorStore?.InputMetadata);
    const [searchParams, setSearchParams] = useSearchParams();

    // States for dataBinding
    const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
    const [unitValue, setUnitValue] = useState([]);
    const [anchorEl, setAnchorEl] = useState(null);
    const [bindingItemData, setBindingItemData] = useState({});
    const [sourceNodeName, setSourceNodeName] = useState("");
    const [colAndRow, setColAndRow] = useState("");

    // States for Input
    const [tempText, setTempText] = useState(gatorDataValues);

    const handleBinidngBtnClick = (column, param) => {
        setColAndRow(`${column.key}-${param}`);
        setOpenDataBindingDialog(true);
    }

    const hasBinding = (item) => {
        return (
            item?.isFormulaGenerated ||
            item?.isBinding ||
            item?.isVectorGenerated
        );
    };

    const sourceNodePathName = (item) => {
        const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
        const result = workSpaceNodes?.find((data) => {
            return data?.id == aliaseData?.sourceNodeId;
        });
        return result;
    };

    //get the completed bounded path
    const boundedPathValue = (item) => {
        const result = sourceNodePathName(item);
        const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
        const value = convertBindingValueToString(aliaseData?.sourceValue);
        return `${result?.data?.label}.${aliaseData?.path}(${value} ${aliaseData?.sourceUnit})`
    };

    const boundedValue = (item) => {
        if (item?.isVectorGenerated) {
            return item?.value;
        }
        let outPut;
        const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
        outPut = convertBindingValueToString(aliaseData?.sourceValue);
        return outPut;
    };

    const handleBindingRightClick = (event, item) => {
        event.preventDefault();
        // setUnitValue(item?.guiunit);
        const selectedUnitVal = item?.guiunit;
        setUnitValue((prevValue) => [
            ...prevValue,
            { id: 0, label: selectedUnitVal, selected: true },
        ]);
        setAnchorEl(event.target.parentElement);
        let result = sourceNodePathName(item);
        setSourceNodeName(result?.data?.label);
        // setSourceNodeId(sourceNodePathName(item)?.id)
        setBindingItemData(item);
    };

    const handleBindNavigation = (e, item) => {
        // let isDirty = workSpaceSliceInfo?.canvas?.selectedNode?.Input.IsInputDirty
        // if (isDirty) {
        //     const selectedNodeData = sourceNodePathName(item);
        //     workSpaceSliceInfo?.confirmtionModalPopup();
        //     dispatch(updateNavigationNodeDetails(selectedNodeData));
        // } else {
        //     if (isAggregatorPanelOpen) {
        //         dispatch(setIsAggregatorPanelOpen(false));
        //     }
            // setSearchParams({});
            const selectedNodeData = sourceNodePathName(item);
            dispatch(setSelectedNodeDetails(selectedNodeData));
            setSearchParams({ expand: selectedNodeData?.data?.label?.toLowerCase() });
        // }
    };

    const onEditBindingHandler = () => {
        setOpenDataBindingDialog(true);
    };

    const onDeleteBindingHandler = () => {
        dispatch(
            removeBindingValueInControlPanel({
                groupKey: colAndRow,
                valueToBeDeleted: bindingItemData?.value?.value
                  ?.replace(ALIAS_START, "")
                  .replace(ALIAS_END, ""),
            })
        );
        // deleteEdgesFunction(sourceNodeId)
        // setUnitValue([]);
    };

    const boundDataCallBack = (
        data,
        boundpath,
        sourceParamValue,
        sourceParamUnitValue,
        sourceNodeId,
        taskName,
        origin
    ) => {
        setOpenDataBindingDialog(false);
        let pathWithOutNodeLabel;
        if (taskName !== "" && taskName !== undefined) {
            let taskIndex = boundpath.indexOf(taskName);
            if (taskIndex !== -1) {
                pathWithOutNodeLabel = boundpath.slice(taskIndex + taskName.length);
            }
            let index = pathWithOutNodeLabel.indexOf(".");
            if (index !== -1) {
                pathWithOutNodeLabel =
                    pathWithOutNodeLabel.slice(0, index) +
                    pathWithOutNodeLabel.slice(index + 1); // Removes the character at the found index
            }
        }

        let allBindingKeys = Object.keys(inputMetaDataDetails?.aliases)
        const editBindingKey = bindingItemData?.value?.value?.split("[[").join("").split("]]").join("")

        let metaDataKey =
            Object.keys(inputMetaDataDetails?.aliases || {})?.length === 0
                ? "V1"
                : `V${parseInt(
                    Object.keys(inputMetaDataDetails?.aliases)
                        ?.pop()
                        ?.replace("V", "")
                ) + 1
                }`;

        if (allBindingKeys && editBindingKey) {
            allBindingKeys.forEach((data) => {
                if (data === editBindingKey) {
                    metaDataKey = data
                }
            })
        }

        const aliasesData = {
            sourceNodeId: parseInt(sourceNodeId),
            path: pathWithOutNodeLabel,
            sourceValue: sourceParamValue,
            origin: origin,
            sourceUnit: sourceParamUnitValue,
        };

        const newValue = {
            value: `[[${metaDataKey}]]`,
            unit_conversion: {
                operator: data?.targetUnitOperatorValue
                    ? data?.targetUnitOperatorValue
                    : "",
                operand: data?.targetUnitValue
                    ? data?.targetUnitValue
                    : data?.targetUnitValue === 0
                        ? 0
                        : "",
                targetUnitValue: data?.Unit ? data?.Unit : "",
            },
        };

        dispatch(
            updatedBindingValuesinAggIntTable({
                groupKey: colAndRow,
                // parameterKey: parameterKey,
                valueKey: "value",
                updateKey: "value",
                value: newValue,
                metaDataKey: metaDataKey,
                aliasesData: aliasesData,
            })
        );
        // setColAndRow("");
        setUnitValue([]);
    };

    return {
        openDataBindingDialog,
        handleBinidngBtnClick,
        setOpenDataBindingDialog,
        setUnitValue,
        unitValue,
        setBindingItemData,
        bindingItemData,
        setSourceNodeName,
        sourceNodeName,
        availableNodesForBinding,
        workSpaceId,
        selectedTaskNodeDetails,
        boundDataCallBack,
        gatorData,
        gatorDataValues,
        hasBinding,
        inputMetaDataDetails,
        tempText, setTempText,
        boundedPathValue,
        handleBindingRightClick,
        handleBindNavigation,
        boundedValue,
        anchorEl, setAnchorEl,
        onEditBindingHandler,
        onDeleteBindingHandler
    };
};

export default useGatorDataModel;
