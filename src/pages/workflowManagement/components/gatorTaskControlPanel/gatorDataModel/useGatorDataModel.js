import { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updatedBindingValuesinAggIntTable, removeBindingValueInControlPanel, deleteColumn, setAutoScrollBar, deleteRow, setAggregatorPanelDirty} from "../store/gatorSlice";
import { getAliasesData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { convertBindingValueToString } from "@core/utilities/misc";
import { ALIAS_START, ALIAS_END, EMPTY_VAL, FLOAT ,NULL} from "@core/constants";
import { setSelectedNodeDetails, updateNavigationNodeDetails,setControlPanelDirty} from "../../store/workspaceSlice";
import { useSearchParams } from 'react-router-dom';
import { aggregatorPanelStatus } from "@core/enums";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useTranslation } from "react-i18next";
import { isDimensionsAllowed, getMetaDataKey } from "@core/utilities/dataModelUtilities";
import { displayAutoBind } from "@components/dataModel/autoBind/store/autoBindSlice";
import useConfirmationService from "@core/utilities/useConfirmationService";

const useGatorDataModel = (props) => {
    const dispatch = useDispatch();
    const rowColAutoScroll = useRef(null);
    const {  displayDefaultConfirmation } = useConfirmationService();
    const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
    const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
    const availableNodesForBinding = workSpaceNodes?.filter((e) => e?.id !== selectedTaskNodeDetails?.id);
    const workSpaceId = useSelector(
        (state) => state.workspaceStore.canvas.workSpace.workspaceId
    );
    const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
    const gatorData = useSelector((state) => state.gatorStore.gatorRenderData);
    let gatorDataValues = useSelector((state) => state.gatorStore.gatorDataValues);
    const inputMetaDataDetails = useSelector((state) => state.gatorStore?.InputMetadata);
    const isPublished = useSelector((store) => store.workspaceStore.isPublished);
    const [, setSearchParams] = useSearchParams();
    const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
    const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
    const [unitValue, setUnitValue] = useState([]);
    const [anchorEl, setAnchorEl] = useState(null);
    const [bindingItemData, setBindingItemData] = useState({});
    const [sourceNodeName, setSourceNodeName] = useState("");
    const [sourceNodeId, setSourceNodeId] = useState("");
    const [colAndRow, setColAndRow] = useState("");
    const [currentParam, setCurrentParam] = useState();
    const [tempGatorDataValue, setTempGatorDataValue] = useState(gatorDataValues);
    const [openFormulaDialog, setOpenFormulaDialog] = useState(false)
    const additionalConfData = useSelector((state) => state.gatorStore.additionalConfData);
    const isVectorValidationRequired = isDimensionsAllowed(additionalConfData);
    const { displayErrorSnackBar } = useSnackBarService();
    const [openLargeView, setOpenLargeView] = useState(false);
    const [saveGatorTableData, setSaveGatorTableData] = useState({});
    const { t } = useTranslation();
    const autoScrollBar = useSelector((state)=>state.gatorStore.autoScrollBar);


    useEffect(() => {
        setTempGatorDataValue(gatorDataValues)
    },[gatorDataValues])

    useEffect(()=>{
        if(rowColAutoScroll.current && autoScrollBar === t("horizontal")){
            rowColAutoScroll.current.scrollLeft += rowColAutoScroll.current.scrollWidth;
            dispatch(setAutoScrollBar(""));
        }
        if(rowColAutoScroll.current && autoScrollBar === t("vertical")){
            rowColAutoScroll.current.scrollTop += rowColAutoScroll.current.scrollHeight;
            dispatch(setAutoScrollBar(""));
        }
    },[autoScrollBar])
    // Funtion to handle binding click
    const handleBinidngBtnClick = (column, param) => {
        setSourceNodeId("");
        setSourceNodeName("");
        setBindingItemData({});
        setCurrentParam(param);
        setColAndRow(`${column.key}.${param.key}`);
        setOpenDataBindingDialog(true);
        setUnitValue((prevValue) => [
            ...prevValue,
            { id: 0, label: param?.guiunit ? param?.guiunit :"", selected: true },
        ]);
    }

    const hasBinding = (item) => {
        return item?.isBinding;
    };

    const hasFormulaValue = (item) => {
        return item?.isFormulaGenerated;
    };
    //get source node path 
    const sourceNodeDetails = (item) => {
        const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
        const result = workSpaceNodes?.find((data) => {
            return data?.id == aliaseData?.sourceNodeId;
        });
        return result;
    };

    //get the completed bounded path
    const boundedPathValue = (item) => {
        const result = sourceNodeDetails(item);
        const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);

        const value = convertBindingValueToString(aliaseData?.sourceValue);
        const hasValue = value === EMPTY_VAL ? "" : aliaseData?.sourceUnit
        const displayName = aliaseData?.name || 
        (aliaseData?.columnSourceDisplayName !== NULL && aliaseData?.columnSourceDisplayName ? aliaseData.columnSourceDisplayName : '') + 
        (aliaseData?.sourceParamDisplayName ? (aliaseData?.columnSourceDisplayName !== NULL ? `.${aliaseData.sourceParamDisplayName}` : aliaseData.sourceParamDisplayName) : '');
        return `${result?.data?.label}.${displayName}(${value} ${hasValue})`;
    };

    //get bounded values
    const boundedValue = (item) => {
        if (item?.isVectorGenerated) {
            return item?.value;
        }
        let outPut;
        const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
        outPut = convertBindingValueToString(aliaseData?.sourceValue);
        return outPut;
    };

    //handle binding right click
    const handleBindingRightClick = (event, item, cellData, param) => {
        setColAndRow(cellData, item);
        setCurrentParam(param);
        event.preventDefault();
        const selectedUnitVal = param.guiunit;
        setUnitValue((prevValue) => [
            ...prevValue,
            { id: 0, label: selectedUnitVal, selected: true },
        ]);
        setAnchorEl(event.target.parentElement);
        let result = sourceNodeDetails(item);
        setSourceNodeName(result?.data?.label);
        setSourceNodeId(result?.data?.id);
        setBindingItemData({ "value": { ...item } });
    };

    const handleBindedNodeNavigation = (selectedNodeData) => {
        setSearchParams({
            expand: selectedNodeData?.data?.label?.toLowerCase(),
            id: selectedNodeData?.data?.id
        });
        dispatch(setSelectedNodeDetails(selectedNodeData));
        dispatch(setAggregatorPanelDirty(false));
        dispatch(setControlPanelDirty(false));
    };

    const handleBindNavigation = (e, item) => {
        const selectedNodeData = sourceNodeDetails(item);

        if (isAggregatorPanelDirty) {
            displayDefaultConfirmation({
                message: "AggregatorDirtyWarningMsg",
                onSubmitCallBackFn: () => handleBindedNodeNavigation(selectedNodeData)
            });
        } else {
            handleBindedNodeNavigation(selectedNodeData);
        }
    };

    const onEditBindingHandler = () => {
        setOpenDataBindingDialog(true);
    };

    //Delete Binding call
    const onDeleteBindingHandler = () => {
        dispatch(
            removeBindingValueInControlPanel({
                groupKey: colAndRow,
                valueToBeDeleted: bindingItemData?.value.value
                    ?.replace(ALIAS_START, "")
                    .replace(ALIAS_END, ""),
            })
        );
        setBindingItemData({});
        setSourceNodeId("");
        setSourceNodeName("");
        setUnitValue([]);
    };
    const aliasesSourceValue = (sourceParamValue)=>{
        if(sourceParamValue === EMPTY_VAL || sourceParamValue === null) {
            return null;
        } else if ((sourceParamValue.includes(",") || sourceParamValue.includes(";")) || isNaN(sourceParamValue)) {
            return sourceParamValue;
        }else {
            return parseFloat(sourceParamValue);
        }
    }
    const boundDataCallBack = (
        boundpath,
        sourceParamValue,
        sourceParamUnitValue,
        sourceNodeId,
        origin,
        setButtonLoader,
        name
    ) => {
        const isInvalidValue = isNaN(sourceParamValue) && sourceParamValue !== EMPTY_VAL && !isVectorValidationRequired && currentParam?.value_type === FLOAT;
        if (isInvalidValue) {
            displayErrorSnackBar(t("BindingDataTypeErrorMsg"));
            setButtonLoader(false);
        }
        else{
        let allBindingKeys = Object.keys(inputMetaDataDetails?.aliases)
        const editBindingKey = bindingItemData?.value?.value?.split("[[").join("").split("]]").join("")

        let metaDataKey = getMetaDataKey(inputMetaDataDetails);   
         
        if (allBindingKeys && editBindingKey) {
            allBindingKeys.forEach((data) => {
                if (data === editBindingKey) {
                    metaDataKey = data
                }
            })
        }

        const aliasesData = {
            name:name,
            sourceNodeId: parseInt(sourceNodeId),
            path: boundpath,
            sourceValue: aliasesSourceValue(sourceParamValue),
            origin: origin,
            sourceUnit: sourceParamUnitValue,
            valueType: currentParam?.value_type
        };
        
        const newValue = {
            value: `[[${metaDataKey}]]`
        };
        setButtonLoader(false);
        dispatch(
            updatedBindingValuesinAggIntTable({
                groupKey: colAndRow,
                param: currentParam,
                value: newValue,
                metaDataKey: metaDataKey,
                aliasesData: aliasesData,
                isVectorValidationRequired: isVectorValidationRequired,
            })
        );
        setOpenDataBindingDialog(false);
        setUnitValue([]);
        }
    };

    const bindedFormulaValue = (pathKey) => {
        return inputMetaDataDetails?.formulas?.parameters?.find((parameter) => parameter?.expressionPath === pathKey)
    }

    const openFormulaWindow = () => {
        setOpenFormulaDialog(true)
    }

    const onColumnClick = (column, item) =>{
        dispatch(deleteColumn({columnKey: column?.key, sourceName: column?.sourceDisplayName, description : column.description}));
    }

    const onDeleteRowData =(param)=>{
        dispatch(deleteRow(param.key));
    }

    const autoBindClickHandler = (column) => {
        dispatch(displayAutoBind({ includeAutoSaveDraft: false, selectedTargetColumn: column?.sourceDisplayName, callBackFunc: props.handleAutoBindResponse }));
    }

    return {
        setSourceNodeId,
        sourceNodeId,
        isViewerRole,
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
        tempGatorDataValue, setTempGatorDataValue,
        boundedPathValue,
        handleBindingRightClick,
        handleBindNavigation,
        boundedValue,
        anchorEl, setAnchorEl,
        onEditBindingHandler,
        onDeleteBindingHandler,
        currentParam,
        aggregatorPanelStatus,
        isPublished,
        hasFormulaValue,
        bindedFormulaValue,
        openFormulaDialog,
        setOpenFormulaDialog,
        openFormulaWindow,
        openLargeView,
        setOpenLargeView,
        saveGatorTableData,
        setSaveGatorTableData,
        onColumnClick,
        rowColAutoScroll,
        onDeleteRowData,
        autoBindClickHandler
    };
};

export default useGatorDataModel;
