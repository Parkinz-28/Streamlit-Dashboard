import { useState } from "react";
import { resolveParamValues,addBindingToMetaData } from '../vectorGeneratorUtil';

const useBinding = (props) => {

    const [dataBindingPopup, setDataBindingPopup] = useState(false);
    const [selectedParameterName, setSelectedParameterName] = useState('');
    const [selectedIndex, setSelectedIndex] = useState('');
    const [unitValue, setUnitValue] = useState([]);
    const [sourceNodeName, setSourceNodeName] = useState("");
    const [bindingItemData, setBindingItemData] = useState({});

    const vectorGeneratorSource=props.vectorGeneratorSource;
    const inputMetaData= props.inputMetaData;
    const setInputMetaData = props.setInputMetaData;

    const onDataBindingIconClick = (evt, parameterName, index) => {
        setDataBindingPopup(true)
        setSelectedParameterName(parameterName)
        setSelectedIndex(index)
    }

    const boundDataCallBack = (data, path, sourceParamValue, sourceParamUnitValue, sourceNodeId, taskName) => {
        let resolvedparamValues = resolveParamValues(vectorGeneratorSource[selectedParameterName], inputMetaData?.aliases)
        resolvedparamValues[selectedIndex] = sourceParamValue;

        const bindingKey = addBindingToMetaData(inputMetaData, setInputMetaData, path, sourceNodeId, sourceParamValue)
        const selectedTaskArray = Object.values(vectorGeneratorSource[selectedParameterName])
        selectedTaskArray[selectedIndex] = `[[${bindingKey}]]`
        props.setVectorGeneratorSource((prevState) => {
            return { ...prevState, [selectedParameterName]: selectedTaskArray }
        })
        setUnitValue([]);
        setDataBindingPopup(false)
        props.validateInput(resolvedparamValues, selectedParameterName)
    };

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
        setBindingItemData,
        boundDataCallBack
    };
}

export default useBinding;