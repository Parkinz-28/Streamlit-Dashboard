import { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updatedBindingValuesinAggIntTable, removeBindingValueInControlPanel, deleteColumn, setAutoScrollBar, deleteRow } from "../store/gatorSlice";
import { getAliasesData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { convertBindingValueToString } from "@core/utilities/misc";
import { ALIAS_START, ALIAS_END, EMPTY_VAL, FLOAT } from "@core/constants";
import { setSelectedNodeDetails, updateNavigationNodeDetails } from "../../store/workspaceSlice";
import { useSearchParams } from 'react-router-dom';
import { aggregatorPanelStatus } from "@core/enums";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useTranslation } from "react-i18next";
import { isDimensionsAllowed } from "@core/utilities/dataModelUtilities";
import { displayAutoBind } from "@components/dataModel/autoBind/store/autoBindSlice";

const useGatorDataModel = (props) => {
    const dispatch = useDispatch();
    const rowColAutoScroll = useRef(null);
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
    const [searchParams, setSearchParams] = useSearchParams();
    const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
    const workSpaceSliceInfo = useSelector((state) => state.workspaceStore);
    const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
    const [unitValue, setUnitValue] = useState([]);
    const [anchorEl, setAnchorEl] = useState(null);
    const [bindingItemData, setBindingItemData] = useState({});
    const [sourceNodeName, setSourceNodeName] = useState("");
    const [colAndRow, setColAndRow] = useState("");
    const [currentParam, setCurrentParam] = useState();
    const [tempText, setTempText] = useState(gatorDataValues);
    const [openFormulaDialog, setOpenFormulaDialog] = useState(false)
    const additionalConfData = useSelector((state) => state.gatorStore.additionalConfData);
    const isVectorValidationRequired = isDimensionsAllowed(additionalConfData);
    const { displayErrorSnackBar } = useSnackBarService();
    const [openLargeView, setOpenLargeView] = useState(false);
    const [saveGatorTableData, setSaveGatorTableData] = useState({});
    const [sourceNodeId, setSourceNodeId] = useState("");
    const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
    const { t } = useTranslation();
    const autoScrollBar = useSelector((state)=>state.gatorStore.autoScrollBar);
    

    useEffect(() => {
        setTempText(gatorDataValues)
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
        return `${result?.data?.label}.${(aliaseData?.name)?aliaseData?.name:aliaseData?.path}(${value} ${value === EMPTY_VAL ? "" : aliaseData?.sourceUnit})`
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
        let result = sourceNodePathName(item);
        setSourceNodeName(result?.data?.label);
        setSourceNodeId(sourceNodePathName(item)?.id)
        setBindingItemData({ "value": { ...item } });
    };

    //Handle binding navigation
    const handleBindNavigation = (e, item) => {
        if (isAggregatorPanelDirty) {
            const selectedNodeData = sourceNodePathName(item);
            workSpaceSliceInfo?.confirmtionModalPopup();
            dispatch(updateNavigationNodeDetails(selectedNodeData));
        }
        else {
            const selectedNodeData = sourceNodePathName(item);
            dispatch(setSelectedNodeDetails(selectedNodeData));
            setSearchParams({expand: selectedNodeData?.data?.label?.toLowerCase()})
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
        setSourceNodeName("");
        setUnitValue([]);
        getCanvasDetails?.deleteEdgesFunction(sourceNodeId);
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
        name,
        setButtonLoader
    ) => {
        const isInvalidValue = isNaN(sourceParamValue) && sourceParamValue !== EMPTY_VAL && !isVectorValidationRequired && currentParam?.value_type === FLOAT;
        if (isInvalidValue) {
            displayErrorSnackBar(t("BindingDataTypeErrorMsg"));
            setButtonLoader(false);
        }
        else{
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
            path: boundpath,
            sourceValue: aliasesSourceValue(sourceParamValue),
            origin: origin,
            sourceUnit: sourceParamUnitValue,
            valueType: currentParam?.value_type,
            name: name,
            sourceDisplayName:colAndRow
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

    /**
     * delete Edges after removing the column
     * @param {*} column 
     */
    const deleteColEdges = (column)=>{
        const bindingColValue = [];
        const result = [];
        for(let key in gatorDataValues){
            if (gatorDataValues.hasOwnProperty(key) && gatorDataValues[key].column_id === column?.key) {
                if(gatorDataValues[key].hasOwnProperty("isBinding") && gatorDataValues[key].isBinding === true){
                    bindingColValue.push(gatorDataValues[key]?.value);
                }
            }
        }
        bindingColValue?.length !== 0 && bindingColValue.forEach((val)=>{
            const aliaseData = getAliasesData(val, inputMetaDataDetails);

            workSpaceNodes?.find((data) => {
                if(data?.id == aliaseData?.sourceNodeId){
                    result.push(data?.id)
                }
            });

        })
        result?.length !== 0 && getCanvasDetails?.deleteEdgesFunction(result);
    }

    const onColumnClick = (column, item) =>{
        dispatch(deleteColumn({columnKey: column?.key, sourceName: column?.sourceDisplayName, description : column.description}));
        deleteColEdges(column);
    }

    const deleteRowEdges = (param) => {
      const bindingRowValue = [];
      const result = [];
      for (let key in gatorDataValues) {
        if (
          gatorDataValues.hasOwnProperty(key) &&
          gatorDataValues[key].param_id === param?.key
        ) {
          if (
            gatorDataValues[key].hasOwnProperty("isBinding") &&
            gatorDataValues[key].isBinding === true
          ) {
            bindingRowValue.push(gatorDataValues[key]?.value);
          }
         if (
           gatorDataValues[key].hasOwnProperty("isFormulaGenerated") &&
           gatorDataValues[key].isFormulaGenerated === true
         ) {
            
           inputMetaDataDetails?.formulas?.variables?.forEach((data) => {
             if (data.name === gatorDataValues[key]?.value) {
               bindingRowValue.push(data?.value);
             }
           });
         }
        }
      }
      bindingRowValue?.length !== 0 &&
        bindingRowValue.forEach((val) => {
          const aliaseData = getAliasesData(val, inputMetaDataDetails);

          workSpaceNodes?.find((data) => {
            if (data?.id == aliaseData?.sourceNodeId) {
              result.push(data?.id);
            }
          });
        });
      result?.length !== 0 && getCanvasDetails?.deleteEdgesFunction(result);
    };

    const onDeleteRowData =(param)=>{
        dispatch(deleteRow(param.key));
        deleteRowEdges(param);
    }

    const autoBindClickHandler = (column) => {
        dispatch(displayAutoBind({ includeAutoSaveDraft: true, autoBindIconClicked: true, captureColumnOnIconClick: column?.sourceDisplayName }));
    }

    return {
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
        tempText, setTempText,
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
