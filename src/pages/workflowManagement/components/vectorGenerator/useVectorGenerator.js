import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from 'react-i18next';

import { INVALID_VECTORS, BINDING_UNIQUE_VECTOR_VALUE, UNDEFINED, VECTOR_VALUE_UNIQUE, INVALID_INPUT,INVALID_PARAMETER , INVALID_NUMBER, DEFAULTVECTORTABNAME, ALIAS_START, ALIAS_END, FLOAT, COMPLEX, EMPTY_VAL, NAME, NAMEWITHTYPE, RANGE_CHECK, MODEL_KEYS, VALUE, STRING } from '@core/constants';
import { taskExecutionStatus, projectStatus } from "@core/enums";
import { isFloatNumber, isValidComplexNumber, getParsedValues, getRangeCheckError } from "@core/utilities/dataModelUtilities";
import { setControlPanelStatus } from "@pages/workflowManagement/workspaceManagementSlice";
import { resolveAlias, getAliasesData, extractAliasKey, checkEmptyValidations, checkDuplicateValidations, getParameterVectors, getAllParametersNames, getNewParameters, isValidForm, getParameterErrorIfAny, removeFormError, resolveParamValues, dispalyNullIndicator, deleteAlias, sortVectorObject } from './vectorGeneratorUtil';
import useConfirmationService from "@core/utilities/useConfirmationService";

const useVectorGenerator = (props) => {
    const dispatch = useDispatch();
    const { t } = useTranslation();
    const { displayDefaultConfirmation } = useConfirmationService();
    const executionStatusFlag = props.executionStatus === taskExecutionStatus.Success;
    const executionStatusFailed = props.executionStatus === taskExecutionStatus.Failed;
    
    const [isPreviewMode, setIsPreviewMode] = useState(false);
    const [vectorValues, setVectorValues] = useState([]);
    const [formErrors, setFormErrors] = useState({});
    const [parameterValuseErrors, setparameterValuseErrors] = useState({});
    const [hasAnyNulls, setHasAnyNulls] = useState(false);
    const [displayPopper, setDisplayPopper] = useState(false);
    const [isFormDirty, setIsFormDirty] = useState(false)
    const [tempDeletebindings, setTempDeletebindings] = useState([]);
    const [isBlur, setIsBlur] = useState(false);
    
    const vectorData = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata.vectorGeneratorSource?.[DEFAULTVECTORTABNAME]) || {};
    const [vectorGeneratorSource, setVectorGeneratorSource] = useState(sortVectorObject(JSON.parse(JSON.stringify({ ...vectorData}))));
    
    const workSpaceSliceInfo = useSelector(
        (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
    );
    const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
    const deleteEdgesFunction = useSelector((store) => store.workSpaceSaveInfo.deleteEdgesFunction)
    const isPublished = useSelector((store) => store.workspaceStore.isPublished);
    const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole) || executionStatusFailed;
    const modelInput = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
    const inputMetaData = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata) || {};
    const currentProjectStatus = useSelector((state) => state.workspaceStore.selectedProject.projectStatus);

    const proptsInputParameters = getAllParametersNames(modelInput, NAME);
    const proptsInputParameterWithType = getAllParametersNames(modelInput, NAMEWITHTYPE);
    const isArchivedOrPublished = currentProjectStatus === projectStatus.Archived.toUpperCase() || workspaceOutdated === projectStatus.Archived.toUpperCase() || isPublished;

    useEffect(() => {
        validateForm();
        if (isFormDirty) {
            window.addEventListener("beforeunload", handleLeavePage);
        }
        return () => { window.removeEventListener('beforeunload', handleLeavePage); }
    }, [isFormDirty]);

    useEffect(() => {
      validateForm();
    }, []);
    
    // function to check for dirty and display popup when user tries to refresh page
    const handleLeavePage = (e) => {
        let confirmationMessage = t("WorkspaceDirtyWarningMsg");
        e.returnValue = confirmationMessage;
        return confirmationMessage;
    }
    const validateForm = () => {
       updateAllInputsValidations(vectorGeneratorSource, props?.inputMetaData?.aliases);
    }
    const onPreviewClick = () => {
        let vectorGeneratorSourceCopy = JSON.parse(JSON.stringify(vectorGeneratorSource))
        Object.keys(vectorGeneratorSourceCopy).forEach((key) => {
            const parameterValues = vectorGeneratorSourceCopy[key]?.values;
            vectorGeneratorSourceCopy[key].values = resolveParamValues(
                parameterValues,
                props.inputMetaData.aliases
            ).map((value) => (value === EMPTY_VAL ? EMPTY_VAL : value));
        });
        if (isValidForm(formErrors)) {
            setIsPreviewMode(true);
            const generatedVectorValues = getParameterVectors(vectorGeneratorSourceCopy)
            setVectorValues(generatedVectorValues);
            const hasAnyNullsError = dispalyNullIndicator(vectorGeneratorSourceCopy);
            setHasAnyNulls(hasAnyNullsError)
        }
    }
    const handleIsDirty = () => {
        dispatch(setControlPanelStatus(true));
    }

    const removeTempDeletedBindings = (tempBinding) => {
        let updatedInputMetaData = props?.inputMetaData;
        if (tempBinding.length > 0) {
            tempBinding.forEach((parameterValue) => {
                updatedInputMetaData = deleteAlias(parameterValue, updatedInputMetaData);
            })
            props.setInputMetaData({ ...updatedInputMetaData });
            setTempDeletebindings([]);
        }
        return updatedInputMetaData.aliases;
    }

    const onOKClick = () => {
        let vectorGeneratorSourceCopy = JSON.parse(JSON.stringify(vectorGeneratorSource))
        Object.keys(vectorGeneratorSourceCopy).forEach((key) => {
            const parameterValues = vectorGeneratorSourceCopy[key]?.values;
            vectorGeneratorSourceCopy[key].values = resolveParamValues(parameterValues, props.inputMetaData.aliases).map((value) => value === EMPTY_VAL ? EMPTY_VAL : value)
        });
        if (isValidForm(formErrors)) {
            const updatedAliases = removeTempDeletedBindings(tempDeletebindings);
            const generatedVectorValues = getParameterVectors(vectorGeneratorSourceCopy)
            const updatedInputMetaData = {
                ...props?.inputMetaData,
                aliases: updatedAliases,
                vectorGeneratorSource: {
                    ...props?.inputMetaData?.vectorGeneratorSource,
                    [DEFAULTVECTORTABNAME]: vectorGeneratorSource
                }
            }
            props.setInputMetaData(updatedInputMetaData);
            props.setVectorResults(generatedVectorValues, updatedInputMetaData);
            props.handleShowHideVectorGenerator(false);
            if (isFormDirty && (generatedVectorValues.length || props.executionStatus === taskExecutionStatus.Draft)) {
                handleIsDirty();
            }
        }
    }

    const onEditClick = () => {
        setIsPreviewMode(false);
        setVectorValues([]);
    }

    const onCloseVectorGenerator = (flag) => {
        if (isFormDirty) {
            displayDefaultConfirmation({ 
                message: "DirtyWarningMsg", 
                onSubmitCallBackFn:() => { handleDirtyCheckConfirmation();} 
            });
        }
        else {
            props.handleShowHideVectorGenerator(flag);
        }
    }

    const getGroupAndParameterNames = (label) => {
        let outputValues = {}
        Object.entries(modelInput).forEach(([groupName, groupValues]) => {
            Object.entries(groupValues).forEach(([parameterName, parameterValues]) => {
                if (parameterValues?.displayName === label) {
                    outputValues.group = groupName;
                    outputValues.parameter = parameterName;
                }
            })
        })
        return outputValues
    }

    const onAddParameter = () => {
        const hasInvalidParam = hasAnyInvalidPrameters(vectorGeneratorSource)
        if (!hasInvalidParam) {
            let taskParams = proptsInputParameters.filter(parameter => (parameter.isEnabled != false));
            const firstParameter = getNewParameters(taskParams, vectorGeneratorSource)[0]
            const groupAndParameterNames = getGroupAndParameterNames(firstParameter?.label);
            const orderNumbers = Object.values(vectorGeneratorSource).map(e => parseInt(e.order))
            setVectorGeneratorSource((prevState) => {
                return {
                    ...prevState,
                    [EMPTY_VAL]: {
                        values: [""],
                        order: orderNumbers.length === 0 ? 1 : +Math.max(...orderNumbers) + 1,
                        ...groupAndParameterNames
                    },
                };
            });
        }
        setFormErrors((prevState) => { return {...prevState,[EMPTY_VAL]: INVALID_PARAMETER }});
        setIsFormDirty(true);
    }

    const onRemoveParameter = (parameterName) => {
        if (props.inputMetaData.aliases) {
            const allBindings = Object.values(props.inputMetaData.aliases);
            let allSourceIdArray = [];
            allBindings.filter((data) =>
                data?.bindingKey === parameterName
                    ? allSourceIdArray.push(data?.sourceNodeId)
                    : null
            );
            workSpaceSliceInfo.deleteEdgesFunction(allSourceIdArray);
        }
        vectorGeneratorSource[parameterName]?.values?.map((parameterValue) => {
            if(typeof parameterValue === STRING && parameterValue.includes(ALIAS_START)){
                setTempDeletebindings([...tempDeletebindings,parameterValue])
            }
        })
        setVectorGeneratorSource((prevState) => { delete prevState[parameterName]; return { ...prevState } })
        setVectorGeneratorSource((prevState) => { delete prevState[parameterName]; return { ...prevState } })
        setIsFormDirty(true);
        validateForm();
    }

    const onAddParameterInput = (parameterName) => {
        let parameterValues = vectorGeneratorSource[parameterName];
        parameterValues?.values?.push('');
        setVectorGeneratorSource((prevState) => { return { ...prevState, [parameterName]: parameterValues } })
        setIsFormDirty(true);
    }

    const onRemoveParameterInput = (parameterName, index) => {
        let parameterValues = vectorGeneratorSource[parameterName];
        parameterValues?.values.splice(index, 1);
        setVectorGeneratorSource((prevState) => { return { ...prevState, [parameterName]: parameterValues } })
        setIsFormDirty(true);
        validateForm();
    }

    const onParameterInputValueChange = (evt, parameterName, index, eventType = '') => {
        let parameterValues = vectorGeneratorSource[parameterName];
        if (!eventType) {
            parameterValues.values[index] = evt.target.value;
        } else {
            const value = getParsedValues(evt.target.value)
            parameterValues.values[index] = isNaN(evt.target.value) ? evt.target.value.toString().trim() : value;
        }
        setVectorGeneratorSource((prevState) => { return { ...prevState, [parameterName]: parameterValues } });
        validateForm();
    }

    const onLastParameterChange = (selectedParameter) => {
        const Names = Object.keys(vectorGeneratorSource);
        const parameterType = getParameterType(selectedParameter.id);
        const lastParameterName = Names[Names.length - 1];
        const lastParameterValues = vectorGeneratorSource[lastParameterName];
        const groupAndParameterNames = getGroupAndParameterNames(selectedParameter?.label);
        for (let i = 0; i < lastParameterValues?.values.length; i++) {
            if (lastParameterValues?.values[i]?.toString()?.includes('[[') && parameterType !== FLOAT) {
                lastParameterValues.values[i] = '';
            }
        }
        lastParameterValues.group = groupAndParameterNames?.group;
        lastParameterValues.parameter = groupAndParameterNames?.parameter;
        delete vectorGeneratorSource[lastParameterName];
        vectorGeneratorSource[selectedParameter?.label] = lastParameterValues;
        let updatedInputMetaData = props?.inputMetaData?.aliases !== undefined && JSON.parse(JSON.stringify(props?.inputMetaData?.aliases));
        setVectorGeneratorSource((prevState) => { return { ...prevState, [selectedParameter?.label]: lastParameterValues } });
        lastParameterValues?.values?.forEach((aliases) => {
            if(typeof aliases === STRING && aliases.includes(ALIAS_START)){
                let aliasName = aliases?.replace(ALIAS_START, "")?.replace(ALIAS_END, "");
                updatedInputMetaData[aliasName].bindingKey = selectedParameter?.label;
            }
        })
        props.setInputMetaData(
            { ...props?.inputMetaData,
            aliases: updatedInputMetaData
        });
        updateAllInputsValidations(vectorGeneratorSource, props.inputMetaData.aliases);
        setIsFormDirty(true);
    }

    const getParameterType = (parameterName) => {
        let paramterType = FLOAT;
        let parameterTypeObj = proptsInputParameterWithType.filter((item) => {
            return item.name === parameterName
        });
        if (parameterTypeObj.length) {
            paramterType = parameterTypeObj[0].type;
        }
        return paramterType;
    }

    const updateAllInputsValidations = (vectorgeneratorSource, aliases) => {
        let formErrors = {};
        let parameterValuseErrors = {};
        Object.keys(vectorgeneratorSource).forEach((key, index) => {
            let param = vectorgeneratorSource[key];
            let rangeCheck = modelInput[param?.group][param?.parameter][VALUE]
            [MODEL_KEYS.ValidationRules]?.filter((e) => e.type === RANGE_CHECK);
            let tempArray = [];
            let tempInvalidNumArray = [];
            const parameter = vectorgeneratorSource[key]?.values;
            const parameterType = getParameterType(key);
            if(key === EMPTY_VAL){
                formErrors[key] = INVALID_PARAMETER ;
            }
            else{
                for (let i = 0; i < parameter?.length; i++) {
                    const isBinding = parameter[i].toString().includes('[[');
                    if (parameter[i] === '') {
                        formErrors[key] = INVALID_INPUT;
                        tempArray.push(i);
                        parameterValuseErrors[key] = tempArray;
                    }
                    else {
                        if(rangeCheck && rangeCheck.length > 0) {
                            let errors = getRangeCheckError(parameter[i],rangeCheck[0]);
                            if(errors?.length){
                                formErrors[key] = errors;
                                tempInvalidNumArray.push(i);
                                parameterValuseErrors[key] = tempInvalidNumArray;
                            }
                        }
    
                        if (isBinding) {
                            const value = resolveAlias(parameter[i], inputMetaData?.aliases);
                            if (Array.isArray(value)) {
                                formErrors[key] = INVALID_VECTORS;
                                tempArray.push(i);
                                parameterValuseErrors[key] = tempArray;
                            }
                        }
                        /**
                         * if condition for checking MCT to should be removed in future and handled in datamodel
                         * Bug ids #28117 & #28134
                         */
                        if (parameterType == FLOAT && !isFloatNumber(parameter[i], true) && !parameter[i].toString().includes('[[')) {
                            formErrors[key] = INVALID_NUMBER;
                            tempInvalidNumArray.push(i);
                            parameterValuseErrors[key] = tempInvalidNumArray;
                        }
                        /**
                         * if condition for checking MCT to should be removed in future and handled in datamodel
                         * Bug ids #28117 & #28134
                         */
                        if (parameterType == COMPLEX && !isValidComplexNumber(parameter[i], true)) {
                            formErrors[key] = INVALID_NUMBER;
                            tempInvalidNumArray.push(i);
                            parameterValuseErrors[key] = tempInvalidNumArray;
                        }
                    }
                }
                if (formErrors[key] !== INVALID_INPUT  && formErrors[key] !== INVALID_NUMBER) {
                    let duplicatesArray = hasAnyDuplicateEntries(parameter, aliases);
                    if (duplicatesArray.length > 0) {
                        const parameter = vectorgeneratorSource[key];
                        let isDataBindingValue = false
                        if (parameter.toString().includes(ALIAS_START)) {
                            const value = parameter.map((paramValue) => {
                                if (paramValue.toString().includes(ALIAS_START)) {
                                    return getAliasesData(paramValue.replace(ALIAS_START, "").replace(ALIAS_END, ""), props.inputMetaData)
                                } else return paramValue
                            })
                            for (let i = 0; i < parameter.length; i++) {
                                for (let j = i + 1; j < parameter.length; j++) {
                                    if (typeof value[j] === "object" && value[i].sourceNodeId === value[j].sourceNodeId && value[i].path === value[j].path) {
                                        isDataBindingValue = true;
                                        break
                                    }
                                }
                            }
                        }
                        if (isDataBindingValue) {
                            formErrors[key] = BINDING_UNIQUE_VECTOR_VALUE
                        } else {
                            formErrors[key] = VECTOR_VALUE_UNIQUE;
                        }
                        parameterValuseErrors[key] = duplicatesArray;
                    }
                }
            }
        });
        setFormErrors(formErrors);
        setparameterValuseErrors(parameterValuseErrors);
        return formErrors;
    }

    const hasAnyDuplicateEntries = (parameterValues, aliases) => {
        const duplicateIndexes = [];

        parameterValues.forEach((paramValue, paramindex) => {
            const isBinding = paramValue.toString().includes('[[');
            if (isBinding) {
                const currentaliasKey = extractAliasKey(paramValue);
                const BindingValue = aliases[currentaliasKey]?.sourceValue;
                const CurrentBindingPath = aliases[currentaliasKey]?.sourceNodeId + '.' + aliases[currentaliasKey]?.path
                if (BindingValue === '' || BindingValue === EMPTY_VAL) {
                    const allOtherBindings = parameterValues?.filter((param) => param != paramValue && param.toString().includes('[['));
                    let foundDuplicate = false;
                    const allParameterPaths = allOtherBindings?.map((otherparameterExpression) => {
                        const aliasKey1 = extractAliasKey(otherparameterExpression);
                        const otherBindingPath = aliases[aliasKey1]?.sourceNodeId + '.' + aliases[aliasKey1]?.path
                        if (otherBindingPath === CurrentBindingPath) {
                            duplicateIndexes.push(parameterValues.indexOf(otherparameterExpression))
                            foundDuplicate = true;
                        }
                    })
                    if (foundDuplicate) {
                        duplicateIndexes.push(paramindex)
                    }
                }
                // commenting the below code since the validation for binded values should not happen for now
                // in future we can make use of below code if the validation is required

                else {
                    parameterValues.forEach((otherparameter, otherparamindex) => {
                        if (otherparamindex != paramindex) {
                            let foundDuplicate = false;
                            const isBinding = otherparameter.toString().includes('[[');
                            if (isBinding) {
                                const bindingValues = parameterValues.filter((param) => param != paramValue && param.toString().includes('[['));
                                const allParameterPaths = bindingValues.map((otherparameterExpression) => {
                                    const aliasKey3 = extractAliasKey(otherparameterExpression);
                                    const otherBindingPath = aliases[aliasKey3].sourceNodeId + '.' + aliases[aliasKey3].path
                                    if (otherBindingPath === CurrentBindingPath) {
                                        duplicateIndexes.push(parameterValues.indexOf(otherparameterExpression))
                                        foundDuplicate = true;
                                    }
                                })
                                // const bindingValues = parameterValues.filter((param) => param != paramValue && param.toString().includes('[['));
                                // const aliasKey3 = extractAliasKey(otherparameter);
                                // const boundedValuePath = aliases[aliasKey3].sourceNodeId + '.' + aliases[aliasKey3].path
                                // const aliasValue = aliases[aliasKey3].sourceValue;
                                // if (aliasValue === BindingValue) {
                                //     duplicateIndexes.push(otherparamindex);
                                //     foundDuplicate = true;
                                // }
                            }
                            // if (!isBinding) {
                            //     if (otherparameter === BindingValue) {
                            //         duplicateIndexes.push(otherparamindex);
                            //         foundDuplicate = true;
                            //     }
                            // }
                            if (foundDuplicate) {
                                duplicateIndexes.push(paramindex);
                            }
                        }
                    })
                }
            }
            else {
                let foundDuplicate = false;
                parameterValues.forEach((otherparameter, otherparamindex) => {
                    let currentvalue = otherparameter;
                    if (otherparamindex != paramindex) {
                        // commenting the below code since the validation for binded values should not happen for now
                        // in future we can make use of below code if the validation is required

                        // const isBinding = otherparameter.toString().includes('[[');
                        // if (isBinding) {
                        //     const currentaliasKey = extractAliasKey(otherparameter); // V1
                        //     currentvalue = aliases[currentaliasKey].sourceValue;
                        // }
                        if (parseFloat(currentvalue.toString()) === parseFloat(paramValue.toString())) {
                            duplicateIndexes.push(otherparamindex);
                            foundDuplicate = true;
                        }
                    }
                })
                if (foundDuplicate) {
                    duplicateIndexes.push(paramindex);
                }
            }

        })
        return duplicateIndexes;
    }

    const validateInput = (parameterValues, parameterName) => {
        setIsFormDirty(true);
        setparameterValuseErrors({ ...parameterValuseErrors, [parameterName]: [] })
        const ErrorMessage = getParameterErrorIfAny(parameterValues);
        switch (ErrorMessage) {
            case INVALID_INPUT:
                const emptyPrameters = checkEmptyValidations(parameterValues);
                setparameterValuseErrors({ ...parameterValuseErrors, [parameterName]: emptyPrameters })
                break;
            case VECTOR_VALUE_UNIQUE:
                const errorIndexs = checkDuplicateValidations(parameterValues);
                setparameterValuseErrors({ ...parameterValuseErrors, [parameterName]: errorIndexs })
                break;

        }
        if (ErrorMessage) {
            setFormErrors({ ...formErrors, [parameterName]: ErrorMessage });
            return;
        }
        else {
            setFormErrors({ ...removeFormError(formErrors, parameterName) });
        }
    }
    const hasAnyInvalidPrameters = (vectorgeneratorSource) => {
        const result = Object.keys(vectorgeneratorSource).find((key) => key === UNDEFINED)
        return result?.length > 0;
    }

    const deleteDataBinding = (parameterName, index, parameterValue, sourceNodeId) => {
        if (sourceNodeId && deleteEdgesFunction) {
            deleteEdgesFunction(sourceNodeId)
        }
        let parameterValues = vectorGeneratorSource[parameterName];
        parameterValues.values[index] = '';
        setTempDeletebindings([...tempDeletebindings,parameterValue])
        setVectorGeneratorSource((prevState) => { return { ...prevState, [parameterName]: parameterValues } })
        setIsFormDirty(true);
        validateForm();
    }

    const handleDirtyCheckConfirmation = () => {
        props.handleShowHideVectorGenerator(false);
        setIsFormDirty(false);
        workSpaceSliceInfo.getEdgesFromStorage()
    }

    return {
        executionStatusFlag,
        executionStatusFailed,
        isViewerRole,
        parameterValuseErrors,
        onOKClick,
        onCloseVectorGenerator,
        onLastParameterChange,
        onAddParameter,
        onAddParameterInput,
        onRemoveParameterInput,
        onParameterInputValueChange,
        onRemoveParameter,
        onPreviewClick,
        onEditClick,
        vectorGeneratorSource,
        proptsInputParameters,
        isPreviewMode,
        vectorValues,
        formErrors,
        setVectorGeneratorSource,
        validateInput,
        hasAnyNulls,
        displayPopper,
        setDisplayPopper,
        deleteDataBinding,
        isFormDirty,
        setIsFormDirty,
        updateAllInputsValidations,
        proptsInputParameterWithType,
        handleDirtyCheckConfirmation,
        modelInput,
        isPublished,
        isArchivedOrPublished,
        isBlur,
        setIsBlur
    };
};


export default useVectorGenerator;
