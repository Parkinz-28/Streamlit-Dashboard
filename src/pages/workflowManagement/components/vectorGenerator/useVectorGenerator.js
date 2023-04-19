import { useEffect, useState } from "react";
import { checkEmptyValidations, checkDuplicateValidations, getParameterVectors, getAllParametersNames, getNewParameters, isValidForm, getParameterErrorIfAny, removeFormError, removeParameterValueError } from './vectorGeneratorUtil';
import { VECTOR_VALUE_UNIQUE, INVALID_INPUT, DEFAULTVECTORTABNAME } from '../../../../core/constants';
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
    const defaultInputErrorMessage = INVALID_INPUT;

    const onPreviewClick = () => {
        let formErrors = updateAllInputsValidations(vectorGeneratorSource);
        const hasErrors = Object.keys(formErrors || {}).length > 0;
        if (!hasErrors) {
            setIsPreviewMode(true);
            const generatedVectorValues = getParameterVectors(vectorGeneratorSource)
            setVectorValues(generatedVectorValues);
        }
    }
    const handleIsDirty = () => {
        props.setIsDirty(true);
        dispatch(setControlPanelStatus(true));
    }
    const onOKClick = () => {
       let formErrors =  updateAllInputsValidations(vectorGeneratorSource);
       const isGeneratorHasAnyInputs = Object.keys(vectorGeneratorSource || {}).length > 0;
        if (isValidForm(vectorGeneratorSource, formErrors) || !isGeneratorHasAnyInputs) {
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
            handleIsDirty();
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
        const firstParameter = getNewParameters(proptsInputParameters, vectorGeneratorSource)[0]
        setVectorGeneratorSource({ ...vectorGeneratorSource, [firstParameter.label]: [''] })
    }

    const onRemoveParameter = (parameterName) => {
        delete vectorGeneratorSource[parameterName];
        setVectorGeneratorSource({ ...vectorGeneratorSource })
        setFormErrors({ ...removeFormError(formErrors, parameterName) });
        setparameterValuseErrors({...removeParameterValueError(parameterValuseErrors, parameterName)})
    }

    const onAddParameterInput = (parameterName) => {
        let parameterValues = vectorGeneratorSource[parameterName];
        parameterValues.push('');
        setVectorGeneratorSource({ ...vectorGeneratorSource, [parameterName]: parameterValues })
    }

    const onParameterInputValueChange = (evt, parameterName, index) => {
        if (isNaN(evt.target.value))
            return;

        let parameterValues = vectorGeneratorSource[parameterName];
        parameterValues[index] = evt.target.value;
        setparameterValuseErrors({...parameterValuseErrors,[parameterName]: []})
        const ErrorMessage = getParameterErrorIfAny(parameterValues);
        switch(ErrorMessage){
            case INVALID_INPUT: 
            const emptyPrameters = checkEmptyValidations(parameterValues);
            setparameterValuseErrors({...parameterValuseErrors,[parameterName]: emptyPrameters})
            break;
            case VECTOR_VALUE_UNIQUE:
            const errorIndexs= checkDuplicateValidations(parameterValues);
            setparameterValuseErrors({...parameterValuseErrors,[parameterName]: errorIndexs})
            break;
        }
        if (ErrorMessage) {
            setFormErrors({ ...formErrors, [parameterName]: ErrorMessage });
            return;
        }
        else {
            setFormErrors({ ...removeFormError(formErrors, parameterName) });
        }

        if (!ErrorMessage) {
            setVectorGeneratorSource({ ...vectorGeneratorSource, [parameterName]: parameterValues })
        }
    }

    const onLastParameterChange = (selectedParameter) => {
        const Names = Object.keys(vectorGeneratorSource);
        const lastParameterName = Names[Names.length - 1];
        const lastParameterValues = vectorGeneratorSource[lastParameterName];
        delete vectorGeneratorSource[lastParameterName];
        setVectorGeneratorSource({ ...vectorGeneratorSource, [selectedParameter?.label]: lastParameterValues })
        const lastParameterErrorValues = formErrors[lastParameterName];
        delete formErrors[lastParameterName];
        setFormErrors({ ...formErrors, [selectedParameter?.label]: lastParameterErrorValues });
    }
    const updateAllInputsValidations = (vectorgeneratorSource) => {
        let  formErrors = {};
        let parameterValuseErrors = {};
        Object.keys(vectorgeneratorSource).forEach((key, index) => {
            let tempArray = [];
            const parameter = vectorgeneratorSource[key];
            for (let i = 0; i <= parameter?.length; i++) {
                if (parameter[i] === '') {
                    formErrors[key] = defaultInputErrorMessage;
                    tempArray.push(i);
                    parameterValuseErrors[key] = tempArray;
                }
            }
            if (formErrors[key] !== defaultInputErrorMessage) {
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

    return { parameterValuseErrors, onOKClick, onCloseVectorGenerator, onLastParameterChange, onAddParameter, onAddParameterInput, onParameterInputValueChange, onRemoveParameter, onPreviewClick, onEditClick, vectorGeneratorSource, proptsInputParameters, isPreviewMode, vectorValues, formErrors };
};


export default useVectorGenerator;