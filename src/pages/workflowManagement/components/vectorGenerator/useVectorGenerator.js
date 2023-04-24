import { useState } from "react";
import { checkEmptyValidations, checkDuplicateValidations, getParameterVectors, getAllParametersNames, getNewParameters, isValidForm, getParameterErrorIfAny, removeFormError, removeParameterValueError, addBindingToMetaData,resolveParamValues,resolveAllParamValues } from './vectorGeneratorUtil';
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
    const [dataBindingPopup, setDataBindingPopup] = useState(false);
    const [selectedParameterName, setSelectedParameterName] = useState('');
    const [selectedIndex, setSelectedIndex] = useState('');
    const [sourceNodeName, setSourceNodeName] = useState("");
    const [unitValue, setUnitValue] = useState([]);
    const [bindingItemData, setBindingItemData] = useState({});
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState('default');
    const [snackMessage, setSnackMessage] = useState('');
    const defaultInputErrorMessage = INVALID_INPUT;

    
    const onPreviewClick = () => {
        const displayValues = resolveAllParamValues({...vectorGeneratorSource},props.inputMetaData?.aliases)
        updateAllInputsValidations(displayValues);
        const hasErrors = Object.keys(formErrors || {}).length > 0;
        if (!hasErrors) {
            setIsPreviewMode(true);
            const generatedVectorValues = getParameterVectors(displayValues)
            setVectorValues(generatedVectorValues);
        }
    }
    const handleIsDirty = () => {
        props.setIsDirty(true);
        dispatch(setControlPanelStatus(true));
    }
    const onOKClick = () => {
        const displayValues = resolveAllParamValues({...vectorGeneratorSource},props.inputMetaData?.aliases)
       let formErrors =  updateAllInputsValidations(displayValues);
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
            if(Object.keys(updatedInputMetaData?.vectorGeneratorSource?.tabName1).length){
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
        let formErrors = updateSelectPrameterValidations(vectorGeneratorSource);
        const hasErrors = Object.keys(formErrors || {}).length > 0;
        let checkSelectParam = Object.keys(formErrors).includes(UNDEFINED);
        if (!hasErrors || !checkSelectParam) {
            const firstParameter = getNewParameters(proptsInputParameters, vectorGeneratorSource)[0]
            setVectorGeneratorSource({ ...vectorGeneratorSource, [firstParameter.label]: [''] })
        }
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
        setVectorGeneratorSource({...vectorGeneratorSource, [parameterName]: parameterValues})

        let resolvedparamValues=resolveParamValues(parameterValues,props.inputMetaData?.aliases)
        validateInput(resolvedparamValues, parameterName)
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
        if (selectedParameter === undefined) {
            formErrors[selectedParameter] = SELECT_PRAMETER;
            setFormErrors(formErrors);
        }else{
            setFormErrors(formErrors);
        }
    }
    const updateAllInputsValidations = (vectorgeneratorSource) => {
        let  formErrors = {};
        let parameterValuseErrors = {};
        Object.keys(vectorgeneratorSource).forEach((key, index) => {
            let tempArray = [];
            const parameter = vectorgeneratorSource[key];
            if(key === UNDEFINED){
                formErrors[key] = SELECT_PRAMETER;
            }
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

    const onDataBindingIconClick = (evt,parameterName,index) => {
        setDataBindingPopup(true)
        setSelectedParameterName(parameterName)
        setSelectedIndex(index)
    }

    const boundDataCallBack = (data, path, sourceParamValue, sourceParamUnitValue, sourceNodeId, taskName) => {
        let resolvedparamValues=resolveParamValues(vectorGeneratorSource[selectedParameterName],props.inputMetaData?.aliases)
        resolvedparamValues[selectedIndex]=sourceParamValue;

        const bindingKey = addBindingToMetaData(props.inputMetaData, props.setInputMetaData, path, sourceNodeId, sourceParamValue)
        const selectedTaskArray = Object.values(vectorGeneratorSource[selectedParameterName])
        selectedTaskArray[selectedIndex] = `[[${bindingKey}]]`
        setVectorGeneratorSource({...vectorGeneratorSource, [selectedParameterName]: selectedTaskArray})
        setUnitValue([]);
        setDataBindingPopup(false)
        validateInput(resolvedparamValues, selectedParameterName)
    };

    const handleSnackClose = (event, reason) => {
        if (reason === CLICK_AWAY) return;
        setOpenSnack(false);
    };

    const validateInput = (parameterValues, parameterName) =>{
        setparameterValuseErrors({...parameterValuseErrors,[parameterName]: []})
        const ErrorMessage = getParameterErrorIfAny(parameterValues, parameterName);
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

    }
    const updateSelectPrameterValidations = (vectorgeneratorSource) => {
        let  formErrors = {};
        Object.keys(vectorgeneratorSource).forEach((key) => {
            if(key === UNDEFINED){
                formErrors[key] = SELECT_PRAMETER;
            }
        })
        return formErrors;
    }
    return { parameterValuseErrors, onOKClick, onCloseVectorGenerator, onLastParameterChange, onAddParameter, onAddParameterInput, onParameterInputValueChange, onRemoveParameter, onPreviewClick, onEditClick, vectorGeneratorSource, proptsInputParameters, isPreviewMode, vectorValues, formErrors, onDataBindingIconClick, dataBindingPopup, setDataBindingPopup, selectedParameterName, sourceNodeName, setSourceNodeName, unitValue, setUnitValue, bindingItemData, setBindingItemData, boundDataCallBack, handleSnackClose, openSnack, variant, snackMessage };
};


export default useVectorGenerator;