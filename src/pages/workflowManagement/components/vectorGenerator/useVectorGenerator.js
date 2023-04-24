import { useEffect, useState } from "react";
import { checkEmptyValidations, checkDuplicateValidations, getParameterVectors, getAllParametersNames, getNewParameters, isValidForm, getParameterErrorIfAny, removeFormError, resolveParamValues, resolveAllParamValues, dispalyNullIndicator } from './vectorGeneratorUtil';
import { UNDEFINED, SELECT_PRAMETER, VECTOR_VALUE_UNIQUE, INVALID_INPUT, DEFAULTVECTORTABNAME, CLICK_AWAY } from '../../../../core/constants';
import { useDispatch } from "react-redux";
import { setControlPanelStatus } from "../../useWorkspaceManagementSlice";
const useVectorGenerator = (props) => {
    const dispatch = useDispatch();
    const proptsInputParameters = getAllParametersNames(props.modelInput);
    const [vectorGeneratorSource, setVectorGeneratorSource] = useState(props.inputMetaData?.vectorGeneratorSource?.[DEFAULTVECTORTABNAME] || {});
    const [isPreviewMode, setIsPreviewMode] = useState(false);
    const [vectorValues, setVectorValues] = useState([]);
    const [formErrors, setFormErrors] = useState({});
    const [parameterValuseErrors, setparameterValuseErrors] = useState({});
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState('default');
    const [snackMessage, setSnackMessage] = useState('');
    const [isAddParameter, setIsAddParameter] = useState(false);
    const [hasAnyNulls, setHasAnyNulls] = useState(false);

    useEffect(() => {
        if (!isAddParameter) {
            const displayValues = resolveAllParamValues({ ...vectorGeneratorSource }, props.inputMetaData?.aliases)
            updateAllInputsValidations(displayValues);
            setIsAddParameter(false);
        }
    }, [vectorGeneratorSource, isAddParameter]);

    const onPreviewClick = () => {
        const displayValues = resolveAllParamValues({ ...vectorGeneratorSource }, props.inputMetaData?.aliases)
        if (isValidForm(vectorGeneratorSource, formErrors)) {
            setIsPreviewMode(true);
            const generatedVectorValues = getParameterVectors(displayValues)
            setVectorValues(generatedVectorValues);
            const hasAnyNullsError = dispalyNullIndicator(displayValues);
            setHasAnyNulls(hasAnyNullsError)
        }
    }
    const handleIsDirty = () => {
        props.setIsDirty(true);
        dispatch(setControlPanelStatus(true));
    }
    const onOKClick = () => {
        if (isValidForm(vectorGeneratorSource, formErrors)) {
            const generatedVectorValues = getParameterVectors(vectorGeneratorSource)
            const updatedInputMetaData = {
                ...props?.inputMetaData,
                vectorGeneratorSource: {
                    ...props?.inputMetaData?.vectorGeneratorSource,
                    [DEFAULTVECTORTABNAME]: vectorGeneratorSource
                }
            }
            props.setInputMetaData(updatedInputMetaData);
            props.setVectorResults(generatedVectorValues);
            props.handleShowHideVectorGenerator(false);
            if (Object.keys(updatedInputMetaData?.vectorGeneratorSource?.tabName1).length) {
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
            setIsAddParameter(true);
            const firstParameter = getNewParameters(proptsInputParameters, vectorGeneratorSource)[0]
            setVectorGeneratorSource((prevState) => { return { ...prevState, [firstParameter.label]: [''] } })
        }
    }

    const onRemoveParameter = (parameterName) => {
        setVectorGeneratorSource((prevState) => { delete prevState[parameterName]; return { ...prevState } })
    }

    const onAddParameterInput = (parameterName) => {
        let parameterValues = vectorGeneratorSource[parameterName];
        parameterValues.push('');
        setVectorGeneratorSource((prevState) => { return { ...prevState, [parameterName]: parameterValues } })
    }

    const onParameterInputValueChange = (evt, parameterName, index) => {
        if (isNaN(evt.target.value))
            return;
        let parameterValues = vectorGeneratorSource[parameterName];
        parameterValues[index] = evt.target.value;
        setVectorGeneratorSource((prevState) => { return { ...prevState, [parameterName]: parameterValues } })
        let resolvedparamValues = resolveParamValues(parameterValues, props.inputMetaData?.aliases)
        validateInput(resolvedparamValues, parameterName)
    }

    const onLastParameterChange = (selectedParameter) => {
        const Names = Object.keys(vectorGeneratorSource);
        const lastParameterName = Names[Names.length - 1];
        const lastParameterValues = vectorGeneratorSource[lastParameterName];
        delete vectorGeneratorSource[lastParameterName];
        setVectorGeneratorSource((prevState) => { return { ...prevState, [selectedParameter?.label]: lastParameterValues } })
    }

    const updateAllInputsValidations = (vectorgeneratorSource) => {
        let formErrors = {};
        let parameterValuseErrors = {};
        Object.keys(vectorgeneratorSource).forEach((key, index) => {
            let tempArray = [];
            const parameter = vectorgeneratorSource[key];
            if (key === UNDEFINED) {
                formErrors[key] = SELECT_PRAMETER;
                return;
            }
            for (let i = 0; i <= parameter?.length; i++) {
                if (parameter[i] === '') {
                    formErrors[key] = INVALID_INPUT;
                    tempArray.push(i);
                    parameterValuseErrors[key] = tempArray;
                }
            }
            if (formErrors[key] !== INVALID_INPUT) {
                let duplicatesArray = checkDuplicateValidations(parameter);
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

    const handleSnackClose = (event, reason) => {
        if (reason === CLICK_AWAY) return;
        setOpenSnack(false);
    };

    const validateInput = (parameterValues, parameterName) => {
        setparameterValuseErrors({ ...parameterValuseErrors, [parameterName]: [] })
        const ErrorMessage = getParameterErrorIfAny(parameterValues, parameterName);
        switch (ErrorMessage) {
            case INVALID_INPUT:
                const emptyPrameters = checkEmptyValidations(parameterValues);
                setparameterValuseErrors({ ...parameterValuseErrors, [parameterName]: emptyPrameters })
                break;
            case VECTOR_VALUE_UNIQUE:
                const errorIndexs = checkDuplicateValidations(parameterValues);
                setparameterValuseErrors({ ...parameterValuseErrors, [parameterName]: errorIndexs })
                break;
            case SELECT_PRAMETER:
                setparameterValuseErrors({ ...parameterValuseErrors, [parameterName]: SELECT_PRAMETER });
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
    return {
        parameterValuseErrors,
        onOKClick,
        onCloseVectorGenerator,
        onLastParameterChange,
        onAddParameter,
        onAddParameterInput,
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
        hasAnyNulls
    };
};


export default useVectorGenerator;