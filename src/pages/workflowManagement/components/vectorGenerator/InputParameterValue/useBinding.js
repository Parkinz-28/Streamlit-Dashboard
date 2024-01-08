import { useState } from "react";
import { useTranslation } from "react-i18next";

import useSnackBarService from "@core/utilities/useSnackBarService";
import { CIRCULAR_CONNECTION, EMPTY_VAL, SOURCENODEID, INTEGRATOR} from "@core/constants";
import { getParameterByName } from "@core/utilities/dataModelUtilities";
import { resolveParamValues, addBindingToMetaData } from '../vectorGeneratorUtil';
import {
    getAliasesData, resolveAliases,
    isSourceNodeAvailable
} from "../vectorGeneratorUtil";
import { useSelector } from "react-redux";

const useBinding = (props) => {
    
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
    const [openConfirmationDialog, setOpenConfirmationDialog] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [boundedPath, setBoundedPath] = useState({});
    const vectorGeneratorSource = props.vectorGeneratorSource;
    const inputMetaData = props.inputMetaData;
    const setInputMetaData = props.setInputMetaData;

    const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
    const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
    const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
    const availableNodesForBinding = workSpaceNodes.filter((e) => e?.id !== selectedTaskNodeDetails?.id);
    const onDataBindingIconClick = (evt, parameterName, index) => {
        resetBindingData();
        setDataBindingPopup(true)
        setSelectedParameterName(parameterName)
        setSelectedIndex(index)
    }

    const displayErrorToast = (errorMessage) => {
        displayErrorSnackBar(errorMessage)
    }

    const boundDataCallBack = (data, path, sourceParamValue, sourceParamUnitValue, sourceNodeId, taskName, origin) => {
        if (isNaN(sourceParamValue) && sourceParamValue !== EMPTY_VAL) {
            displayErrorToast(t("BindingDataTypeErrorMsg"))
            return;
        }
        setTimeout(() => {
            const checkCircular = sessionStorage.getItem(CIRCULAR_CONNECTION)
            if (!checkCircular) {
                props.setIsFormDirty(true);
                let resolvedparamValues = resolveParamValues(vectorGeneratorSource[selectedParameterName]?.values, inputMetaData?.aliases)
                resolvedparamValues[selectedIndex] = sourceParamValue;
                let pathWithOutNodeLabel = "";
                if (origin !== INTEGRATOR[0]) {
                  if (taskName !== "" && taskName !== undefined) {
                    let taskIndex = path.indexOf(taskName);
                    if (taskIndex !== -1) {
                      pathWithOutNodeLabel = path.slice(
                        taskIndex + taskName.length
                      );
                    }
                    let index = pathWithOutNodeLabel.indexOf(".");
                    if (index !== -1) {
                      pathWithOutNodeLabel =
                        pathWithOutNodeLabel.slice(0, index) +
                        pathWithOutNodeLabel.slice(index + 1); // Removes the character at the found index
                    }
                  }
                } else {
                  pathWithOutNodeLabel = path;
                }
                const bindingKey = addBindingToMetaData(inputMetaData, setInputMetaData, pathWithOutNodeLabel, sourceNodeId, sourceParamValue, sourceParamUnitValue, selectedParameterName, "", origin)
                const selectedTaskArray = vectorGeneratorSource[selectedParameterName];
                selectedTaskArray.values[selectedIndex] = `[[${bindingKey}]]`
                props.setVectorGeneratorSource((prevState) => {
                    return { ...prevState, [selectedParameterName]: selectedTaskArray }
                })
                setUnitValue([]);
                setDataBindingPopup(false)
                props.updateAllInputsValidations({ ...vectorGeneratorSource, [selectedParameterName]: selectedTaskArray }, inputMetaData.aliases)
            }
        }, 10);
        
    };

    const closingBindingPopup = (parameterValue) => {
        const aliaseData = getAliasesData(parameterValue, props.inputMetaData);
        const result = props.nodes.find((data) => {
            return data?.id == aliaseData?.sourceNodeId;
        });
        props.setSearchParams({ expand: result?.data?.label.toLowerCase() })
        props.handleShowHideVectorGenerator(false)
        props.setIsFormDirty(false);
    }

    const boundedVectorValue = (parameterValue) => {
        const aliaseData = getAliasesData(parameterValue, props.inputMetaData);
        const result = props.nodes.find((data) => {
            return data?.id == aliaseData?.sourceNodeId;
        });
        return `${result?.data?.label}.${aliaseData?.path}(${aliaseData?.sourceValue} ${aliaseData?.sourceValue === null ? "" : aliaseData?.sourceUnit})`
    }

    const handleBindNavigation = (e, parameterValue, index) => {
        let sourceNodeId = resolveAliases(parameterValue, props.inputMetaData, SOURCENODEID);
        let isSourceNodeUndefined = isSourceNodeAvailable(sourceNodeId, workSpaceNodes);
        if (props.isFormDirty) {
            if (isSourceNodeUndefined) {
               displayErrorSnackBar(t("SourceIsMissingErrorMsg"));
            }else{
               setOpenConfirmationDialog(true);
            }
        } else {
            if (isSourceNodeUndefined) {
                displayErrorSnackBar(t("SourceIsMissingErrorMsg"));
            }else{
                closingBindingPopup(parameterValue);
            }
        }
    }

    const handleBindingRightClick = (e, parameterName, index, parameterValue) => {
        e.preventDefault();
        let sourceNodeId = resolveAliases(parameterValue, props.inputMetaData, SOURCENODEID);
        let isSourceNodeUndefined = isSourceNodeAvailable(sourceNodeId, workSpaceNodes);
        if (isSourceNodeUndefined) {
            setDisplayEdit(false);
        }
        setAnchorEl(e.target.parentElement);
        let values = getParameterByName(parameterName, props.modelInput);
        let parameter = { ...values };
        const aliaseData = getAliasesData(props.vectorGeneratorSource?.[parameterName]?.values?.[index], props.inputMetaData);
        const result = props.nodes.find((data) => {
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
        setBoundedPath(parameterValues?.path)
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
        setBoundedPath('')
        setUnitValue([])
        setSourceNodeId("")
    }

    return {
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
        boundedPath,
        onEditBindingHandler,
        onDeleteBindingHandler,
        openConfirmationDialog,
        setOpenConfirmationDialog,
        closingBindingPopup,
        boundedVectorValue,
        displayErrorToast,
        availableNodesForBinding,
        selectedTaskNodeDetails,
        displayEdit,
        isViewerRole
    };
}

export default useBinding;