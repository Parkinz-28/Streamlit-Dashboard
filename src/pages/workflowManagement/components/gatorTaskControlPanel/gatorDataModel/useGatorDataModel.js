import { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updatedBindingValuesinAggIntTable, removeBindingValueInControlPanel, setAutoScrollBar } from "../store/gatorSlice";
import { ALIAS_START, ALIAS_END, EMPTY_VAL, FLOAT } from "@core/constants";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useTranslation } from "react-i18next";
import { isDimensionsAllowed, getMetaDataKey } from "@core/utilities/dataModelUtilities";


const useGatorDataModel = (props) => {
    const dispatch = useDispatch();
    const rowColAutoScroll = useRef(null);
    const gatorData = useSelector((state) => state.gatorStore.gatorRenderData);
    const inputMetaDataDetails = useSelector((state) => state.gatorStore?.InputMetadata);
    const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
    const [unitValue, setUnitValue] = useState([]);
    const [anchorEl, setAnchorEl] = useState(null);
    const [bindingItemData, setBindingItemData] = useState({});
    const [sourceNodeName, setSourceNodeName] = useState("");
    const [sourceNodeId, setSourceNodeId] = useState("");
    const [colAndRow, setColAndRow] = useState("");
    const [currentParam, setCurrentParam] = useState();
    const additionalConfData = useSelector((state) => state.gatorStore.additionalConfData);
    const isVectorValidationRequired = isDimensionsAllowed(additionalConfData);
    const { displayErrorSnackBar } = useSnackBarService();
    const [saveGatorTableData, setSaveGatorTableData] = useState({});
    const { t } = useTranslation();
    const autoScrollBar = useSelector((state)=>state.gatorStore.autoScrollBar);

    const handleAutoBindResponse = props.handleAutoBindResponse;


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
            updatedBindingValuesinAggIntTable([{
                groupKey: colAndRow,
                param: currentParam,
                value: newValue,
                metaDataKey: metaDataKey,
                aliasesData: aliasesData,
                isVectorValidationRequired: isVectorValidationRequired,
            }])
        );
        setOpenDataBindingDialog(false);
        setUnitValue([]);
        }
    };

    return {
        setSourceNodeId,
        sourceNodeId,
        openDataBindingDialog,
        handleBinidngBtnClick,
        setOpenDataBindingDialog,
        setUnitValue,
        unitValue,
        setBindingItemData,
        bindingItemData,
        setSourceNodeName,
        sourceNodeName,
        boundDataCallBack,
        gatorData,
        inputMetaDataDetails,
        handleBindingRightClick,
        anchorEl, setAnchorEl,
        onEditBindingHandler,
        onDeleteBindingHandler,
        currentParam,
        saveGatorTableData,
        setSaveGatorTableData,
        rowColAutoScroll,
        handleAutoBindResponse
    };
};

export default useGatorDataModel;
