import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";

import { CIRCULAR_CONNECTION, EMPTY_VAL, SOURCENODEID, CONTEXT_CLICKED_FLAG, NAME_SCHEMA, PATH, SOURCEUNIT } from "@core/constants";
import { convertBindingValueToString } from "@core/utilities/misc";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { getParameterByName } from "@core/utilities/dataModelUtilities";
import { addBindingToMetaData, getAliasesData, isSourceNodeAvailable } from '../vectorGeneratorUtil';
import useConfirmationService from "@core/utilities/useConfirmationService";
import { setSelectedNodeDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import { wrapAlias, extractAliasName } from "@core/utilities/metaDataUtilities";
import metaDataService from "@core/utilities/metaDataService";

const useBinding = (props) => {
    const { displayDefaultConfirmation } = useConfirmationService();
    const { displayErrorSnackBar } = useSnackBarService();
    const { t } = useTranslation()
    const [displayEdit, setDisplayEdit] = useState(true);
    const [dataBindingPopup, setDataBindingPopup] = useState(false);
    const [selectedParameterName, setSelectedParameterName] = useState('');
    const [selectedIndex, setSelectedIndex] = useState('');
    const [unitValue, setUnitValue] = useState([]);
    const [sourceNodeName, setSourceNodeName] = useState("");
    const [sourceNodeId, setSourceNodeId] = useState("");
    const [bindingItemData, setBindingItemData] = useState(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const vectorGeneratorSource = props.vectorGeneratorSource;
    const inputMetaData = props.inputMetaData;
    const setInputMetaData = props.setInputMetaData;
    const [, setSearchParams] = useSearchParams(); //NOSONAR
    const {label} = useSelector((state) => {
        const nodeDetails = state.workspaceStore.canvas.selectedNode?.nodeDetails;
        return {
          label: nodeDetails.data?.label,
          taskId: nodeDetails.data?.taskId
        };
    });
    const dispatch = useDispatch();
    const { resolve } = metaDataService(inputMetaData);
    const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty)
    const getNodes = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.reactFlowInstance?.getNodes);
    const onDataBindingIconClick = (evt, parameterName, index) => {
        resetBindingData();
        setDataBindingPopup(true)
        setSelectedParameterName(parameterName)
        setSelectedIndex(index)
    }

    const displayErrorToast = (errorMessage) => {
        displayErrorSnackBar(errorMessage)
    }

    const removeBinding = (value, inputMetaData) => {
        const aliasKey = extractAliasName(value);
        if (inputMetaData?.aliases?.[aliasKey]) {
            delete inputMetaData?.aliases[aliasKey];
        }
    }

    const boundDataCallBack = (path, sourceParamValue, sourceParamUnitValue, sourceNodeId,  origin, setButtonLoader, name = "") => {
        if ((isNaN(sourceParamValue) && sourceParamValue !== EMPTY_VAL )&& (sourceParamValue?.includes(",") || sourceParamValue?.includes(";")))  {
            displayErrorToast(t("SnackBar.BindingDataTypeErrorMsg"));
            setButtonLoader(false);
            return;
        }
        setTimeout(() => {
             const checkCircular = sessionStorage.getItem(CIRCULAR_CONNECTION);
            setButtonLoader(false);
            if (checkCircular === "false" || checkCircular === null) {
                props.setIsFormDirty(true);
                const parameterValues = vectorGeneratorSource[selectedParameterName]?.values;
                removeBinding(parameterValues[selectedIndex],inputMetaData);
                let resolvedparamValues = resolve(parameterValues)
                resolvedparamValues[selectedIndex] = sourceParamValue;
              
                const bindingKey = addBindingToMetaData(inputMetaData, setInputMetaData, path, sourceNodeId, sourceParamValue, sourceParamUnitValue, selectedParameterName, "", origin, name)
                const selectedTaskArray = vectorGeneratorSource[selectedParameterName];
                selectedTaskArray.values[selectedIndex] =  wrapAlias(bindingKey)
                props.setVectorGeneratorSource((prevState) => {
                    return { ...prevState, [selectedParameterName]: selectedTaskArray }
                })
                setUnitValue([]);
                setDataBindingPopup(false)
                props.updateAllInputsValidations({ ...vectorGeneratorSource, [selectedParameterName]: selectedTaskArray }, inputMetaData.aliases);
            }
        }, 10);
        
    };

    const closingBindingPopup = (parameterValue) => {
        const aliaseData = resolve(parameterValue);
        const result = getNodes()?.find((data) => {
            return data?.id == aliaseData?.sourceNodeId;
        });
        props.handleShowHideVectorGenerator(false)
        props.setIsFormDirty(false);
        dispatch(setSelectedNodeDetails(result));
        setSearchParams({ expand: result?.data?.label.toLowerCase(), id: result?.data?.id });
    }

    const boundedVectorValue = (parameterValue) => {
      const aliaseData = resolve(parameterValue);
      const bindedNodeId = resolve(parameterValue, { resolveKey: SOURCENODEID });
      const bindedParameterName = resolve(parameterValue, { resolveKey: NAME_SCHEMA });
      const bindedPath = resolve(parameterValue, { resolveKey: PATH });
      const bindedUnit = resolve(parameterValue, { resolveKey: SOURCEUNIT });
      const result = getNodes()?.find((data) => (data?.id == bindedNodeId));
      const value = convertBindingValueToString(aliaseData);
      return `${result?.data?.label}.${bindedParameterName || bindedPath}(${value} ${aliaseData?.sourceValue === EMPTY_VAL ? "" : bindedUnit})`;
    };

    const handleBindNavigation = (e, parameterValue, index) => {
        sessionStorage.removeItem(CONTEXT_CLICKED_FLAG)
        let nodes = getNodes();
        let sourceNodeId = resolve(parameterValue, { resolveKey: SOURCENODEID });
        let isSourceNodeUndefined = isSourceNodeAvailable(sourceNodeId, nodes);
        if (props.isFormDirty||isDirty) {
            if (isSourceNodeUndefined) {
               displayErrorSnackBar(t("SnackBar.SourceIsMissingErrorMsg"));
            }else{
               displayDefaultConfirmation({ message: "Global.WorkspaceDirtyWarningMsg", onSubmitCallBackFn: () => { closingBindingPopup(parameterValue); }});
            }
        } else {
            if (isSourceNodeUndefined) {
                displayErrorSnackBar(t("SnackBar.SourceIsMissingErrorMsg"));
            }else{
                closingBindingPopup(parameterValue);
            }
        }
    }

    const handleBindingRightClick = (e, parameterName, index, parameterValue) => {
        e.preventDefault();
        let nodes = getNodes();
        let sourceNodeId = resolve(parameterValue, { resolveKey: SOURCENODEID });
        let isSourceNodeUndefined = isSourceNodeAvailable(sourceNodeId, nodes);
        if (isSourceNodeUndefined) {
            setDisplayEdit(false);
        }
        setAnchorEl(e.target.parentElement);
        let values = getParameterByName(parameterName, props.modelInput);
        let parameter = { ...values };
        const aliaseData = getAliasesData(props.vectorGeneratorSource?.[parameterName]?.values?.[index], props.inputMetaData);
        const result = nodes.find((data) => {
            return data?.id == aliaseData?.sourceNodeId;
        });
        let parameterValues = { ...parameter.value };
        parameterValues.value = props.vectorGeneratorSource?.[parameterName]?.values?.[index];
        parameterValues.isBinding = true;
        parameterValues.isVectorGenerated = true;
        setSelectedIndex(index)
        setSelectedParameterName(parameter?.displayName)
        setBindingItemData({ ...parameter, value: parameterValues })
        setSourceNodeName(result?.data?.label)
        setSourceNodeId(result?.data?.id)
        setUnitValue([])
    }

    const onEditBindingHandler = () => {
        setDataBindingPopup(true);
    }

    const onDeleteBindingHandler = () => {
        props.deleteDataBinding(selectedParameterName, selectedIndex, props.parameterValue, sourceNodeId);
    }

    const resetBindingData = () => {
        setSelectedIndex('')
        setSelectedParameterName('')
        setBindingItemData({})
        setSourceNodeName('')
        setSourceNodeId('')
        setUnitValue([])
        setSourceNodeId("")
    }

    return {
        setSourceNodeId,
        sourceNodeId,
        dataBindingPopup,
        selectedParameterName,
        unitValue,
        sourceNodeName,
        bindingItemData,
        onDataBindingIconClick,
        setDataBindingPopup,
        setSourceNodeName,
        setUnitValue,
        anchorEl,
        setAnchorEl,
        setBindingItemData,
        boundDataCallBack,
        handleBindNavigation,
        handleBindingRightClick,
        selectedIndex,
        onEditBindingHandler,
        onDeleteBindingHandler,
        boundedVectorValue,
        displayErrorToast,
        displayEdit,
        label,
    };
}

export default useBinding;
