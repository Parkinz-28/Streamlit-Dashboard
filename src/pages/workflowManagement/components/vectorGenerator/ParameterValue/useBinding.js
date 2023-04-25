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
        let pathWithOutNodeLabel = "";
        if(taskName !== "" && taskName !== undefined ){
            let taskIndex = path.indexOf(taskName); 
            if (taskIndex !== -1) {
                pathWithOutNodeLabel = path.slice(taskIndex + taskName.length);
            }
            let index = pathWithOutNodeLabel.indexOf("."); 
            if (index !== -1) {
                pathWithOutNodeLabel = pathWithOutNodeLabel.slice(0, index) + pathWithOutNodeLabel.slice(index + 1); // Removes the character at the found index
            }
        }
        const bindingKey = addBindingToMetaData(inputMetaData, setInputMetaData, pathWithOutNodeLabel, sourceNodeId, sourceParamValue)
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