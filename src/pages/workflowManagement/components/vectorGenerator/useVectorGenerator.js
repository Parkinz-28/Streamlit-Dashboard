import { useState } from "react";
import { extractAliasKey,checkEmptyValidations, checkDuplicateValidations, getParameterVectors, getAllParametersNames, getNewParameters, isValidForm, getParameterErrorIfAny, removeFormError, resolveParamValues, resolveAllParamValues, dispalyNullIndicator, deleteAlias } from './vectorGeneratorUtil';
import { UNDEFINED, VECTOR_VALUE_UNIQUE, INVALID_INPUT,INVALID_NUMBER, DEFAULTVECTORTABNAME, CLICK_AWAY, ALIAS_START, ALIAS_END, EMPTY_VALUE } from '../../../../core/constants';
import { useDispatch } from "react-redux";
import { setControlPanelStatus } from "../../useWorkspaceManagementSlice";
import { isFloatNumber } from "core/utilities/dataModelUtilities";

const useVectorGenerator = (props) => {
    const dispatch = useDispatch();
    const proptsInputParameters = getAllParametersNames(props.modelInput);
    const [vectorGeneratorSource, setVectorGeneratorSource] = useState(JSON.parse(JSON.stringify({ ...props.inputMetaData?.vectorGeneratorSource?.[DEFAULTVECTORTABNAME] })) || {});
    const [isPreviewMode, setIsPreviewMode] = useState(false);
    const [vectorValues, setVectorValues] = useState([]);
    const [formErrors, setFormErrors] = useState({});
    const [parameterValuseErrors, setparameterValuseErrors] = useState({});
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState('default');
    const [snackMessage, setSnackMessage] = useState('');
    const [hasAnyNulls, setHasAnyNulls] = useState(false);
    const [displayPopper, setDisplayPopper] = useState(false);
    const [isFormDirty, setIsFormDirty] = useState(false)
    const [tempDeletebindings, setTempDeletebindings] = useState([]);

    const validateForm = () => {
        updateAllInputsValidations(vectorGeneratorSource,props.inputMetaData.aliases);
        setIsFormDirty(true);
    }

    const onPreviewClick = () => {
        let vectorGeneratorSourceCopy = { ...vectorGeneratorSource }
        Object.keys(vectorGeneratorSourceCopy).forEach((key) => {
            const parameterValues = vectorGeneratorSourceCopy[key];
            vectorGeneratorSourceCopy[key] = resolveParamValues(parameterValues, props.inputMetaData.aliases).map((value) => value === '--' ? 'null' : value)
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
        props.setIsDirty(true);
        dispatch(setControlPanelStatus(true));
    }

    const removeTempDeletedBindings = () => {
        let updatedInputMetaData = props?.inputMetaData;
        if (tempDeletebindings.length > 0) {
            tempDeletebindings.forEach((parameterValue) => {
                updatedInputMetaData = deleteAlias(parameterValue, updatedInputMetaData);
            })
            props.setInputMetaData({ ...updatedInputMetaData });
            setTempDeletebindings([]);
        }
        return updatedInputMetaData.aliases;
    }

    const onOKClick = () => {
        if (isValidForm(formErrors)) {
            const updatedAliases = removeTempDeletedBindings(tempDeletebindings);
            const generatedVectorValues = getParameterVectors(vectorGeneratorSource)
            const updatedInputMetaData = {
                ...props?.inputMetaData,
                aliases: updatedAliases,
                vectorGeneratorSource: {
                    ...props?.inputMetaData?.vectorGeneratorSource,
                    [DEFAULTVECTORTABNAME]: vectorGeneratorSource
                }
            }
            props.setInputMetaData(updatedInputMetaData);
            props.setVectorResults(generatedVectorValues);
            props.handleShowHideVectorGenerator(false);
            if (isFormDirty && generatedVectorValues.length) {
                handleIsDirty();
            }
        }
    }

    const onEditClick = () => {
        setIsPreviewMode(false);
        setVectorValues([]);
    }

    const onCloseVectorGenerator = (flag) => {
        props.handleShowHideVectorGenerator(flag);
    }

    const onAddParameter = () => {
        const hasInvalidParam = hasAnyInvalidPrameters(vectorGeneratorSource)
        if (!hasInvalidParam) {
            const firstParameter = getNewParameters(proptsInputParameters, vectorGeneratorSource)[0]
            setVectorGeneratorSource((prevState) => { return { ...prevState, [firstParameter.label]: [''] } })
        }
        setIsFormDirty(true);
    }

    const onRemoveParameter = (parameterName) => {
        setVectorGeneratorSource((prevState) => { delete prevState[parameterName]; return { ...prevState } })
        validateForm();
    }

    const onAddParameterInput = (parameterName) => {
        let parameterValues = vectorGeneratorSource[parameterName];
        parameterValues.push('');
        setVectorGeneratorSource((prevState) => { return { ...prevState, [parameterName]: parameterValues } })
        setIsFormDirty(true);
    }

    const onRemoveParameterInput = (parameterName, index) => {
        let parameterValues = vectorGeneratorSource[parameterName];
        parameterValues.splice(index, 1);
        setVectorGeneratorSource((prevState) => { return { ...prevState, [parameterName]: parameterValues } })
        setIsFormDirty(true);
        validateForm();
    }

    const onParameterInputValueChange = (evt, parameterName, index) => {
        if (isNaN(evt.target.value))
            return;
        let parameterValues = vectorGeneratorSource[parameterName];
        if(parameterValues[index].toString() !== evt.target.value.toString() || evt.target.value.toString() === EMPTY_VALUE){
            parameterValues[index] = evt.target.value;
            setVectorGeneratorSource((prevState) => { return { ...prevState, [parameterName]: parameterValues } })
            validateForm();
        }
    }

    const onLastParameterChange = (selectedParameter) => {
        const Names = Object.keys(vectorGeneratorSource);
        const lastParameterName = Names[Names.length - 1];
        const lastParameterValues = vectorGeneratorSource[lastParameterName];
        delete vectorGeneratorSource[lastParameterName];
        setVectorGeneratorSource((prevState) => { return { ...prevState, [selectedParameter?.label]: lastParameterValues } })
        setIsFormDirty(true);
    }

    const updateAllInputsValidations = (vectorgeneratorSource,aliases) => {
        let formErrors = {};
        let parameterValuseErrors = {};
        Object.keys(vectorgeneratorSource).forEach((key, index) => {
            let tempArray = [];
            let tempInvalidNumArray = [];
            const parameter = vectorgeneratorSource[key];

            for (let i = 0; i < parameter?.length; i++) {
                if (parameter[i] === '') {
                    formErrors[key] = INVALID_INPUT;
                    tempArray.push(i);
                    parameterValuseErrors[key] = tempArray;
                }
                else {
                    if (!isFloatNumber(parameter[i]) && !parameter[i].toString().includes('[[')) {
                        formErrors[key] = INVALID_NUMBER;
                        tempInvalidNumArray.push(i);
                        parameterValuseErrors[key] = tempInvalidNumArray;
                    }
                }
            }
            if (formErrors[key] !== INVALID_INPUT && formErrors[key] !== INVALID_NUMBER) {
                let duplicatesArray = hasAnyDuplicateEntries(parameter,aliases);
                if (duplicatesArray.length > 0) {
                    formErrors[key] = VECTOR_VALUE_UNIQUE;
                    parameterValuseErrors[key] = duplicatesArray;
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
                const BindingValue = aliases[currentaliasKey].sourceValue;
                const CurrentBindingPath = aliases[currentaliasKey].sourceNodeId + '.' + aliases[currentaliasKey].path
                if (BindingValue === '--') {
                    const allOtherBindings = parameterValues.filter((param) => param != paramValue && param.toString().includes('[['));
                    let foundDuplicate = false;
                    const allParameterPaths = allOtherBindings.map((otherparameterExpression) => {
                        const aliasKey1 = extractAliasKey(otherparameterExpression);
                        const otherBindingPath = aliases[aliasKey1].sourceNodeId + '.' + aliases[aliasKey1].path
                        if (otherBindingPath === CurrentBindingPath) {
                            duplicateIndexes.push(parameterValues.indexOf(otherparameterExpression))
                            foundDuplicate = true;
                        }
                    })
                    if (foundDuplicate) {
                        duplicateIndexes.push(paramindex)
                    }
                }
                else {
                    parameterValues.forEach((otherparameter, otherparamindex) => {
                        if (otherparamindex != paramindex) {
                            let foundDuplicate = false;
                            const isBinding = otherparameter.toString().includes('[[');
                            if (isBinding) {
                                const aliasKey3 = extractAliasKey(otherparameter);
                                const aliasValue = aliases[aliasKey3].sourceValue;
                                if (aliasValue === BindingValue) {
                                    duplicateIndexes.push(otherparamindex);
                                    foundDuplicate = true;
                                }
                            }
                            if (!isBinding) {
                                if (otherparameter === BindingValue) {
                                    duplicateIndexes.push(otherparamindex);
                                    foundDuplicate = true;
                                }
                            }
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
                        const isBinding = otherparameter.toString().includes('[[');
                        if (isBinding) {
                            const currentaliasKey = extractAliasKey(otherparameter); // V1
                            currentvalue = aliases[currentaliasKey].sourceValue;
                        }
                        if (currentvalue.toString() === paramValue.toString()) {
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



    const handleSnackClose = (event, reason) => {
        if (reason === CLICK_AWAY) return;
        setOpenSnack(false);
    };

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

    const deleteDataBinding = (parameterName, index, parameterValue) => {
        let parameterValues = vectorGeneratorSource[parameterName];
        parameterValues[index] = '';
        tempDeletebindings.push(parameterValue);
        setVectorGeneratorSource((prevState) => { return { ...prevState, [parameterName]: parameterValues } })
        validateForm();
    }

    return {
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
        handleSnackClose,
        openSnack,
        variant,
        snackMessage,
        setVectorGeneratorSource,
        validateInput,
        hasAnyNulls,
        displayPopper,
        setDisplayPopper,
        deleteDataBinding,
        isFormDirty,
        setIsFormDirty,
        updateAllInputsValidations
    };
};


export default useVectorGenerator;