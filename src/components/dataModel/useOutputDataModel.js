
import { useState, useEffect } from "react";
import { processObjectToArray } from "../../core/utilities/dataModelUtilities";
import { checkVector } from "../../core/utilities/misc";
import { useSelector } from "react-redux";
import { resolveAlias } from "../../pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";

const useOutputDataModel = (props) => {
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode);
  const [outputData, setOutputData] = useState({})
  const [showTextModel, setShowTextModel] = useState(false);
  const [editInputInfo, setEditInputInfo] = useState();
  const [bindingItemData, setBindingItemData] = useState({});
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
  const [unitValue, setUnitValue] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [parameter, setParameter] = useState([]);
  const [tempText, setTempText] = useState({});

  useEffect(()=>{
    if(selectedTaskNodeDetails?.Output){
      const outputArray = processObjectToArray(JSON.parse(JSON.stringify(selectedTaskNodeDetails?.Output)))
      setParameter(outputArray)
      setOutputData(JSON.parse(JSON.stringify(selectedTaskNodeDetails?.Output)))
    }
  },[selectedTaskNodeDetails?.Output])

  useEffect(() => {
    if (!props.hidePopper) {
      setAnchorEl(null);
    }
  }, [props.hidePopper]);

  const displayJson = processObjectToArray(outputData);

  const handleEditTextClick = (obj, groupKey, valueKey) => {
    const value = checkVector(obj?.value);
    const info = {
      ...obj.value,
      value: resolveAlias(value, props.inputMetaData?.aliases),
      displayName: obj.displayName,
      groupKey: groupKey,
      valueKey: valueKey,
    }
    setEditInputInfo(info);
    setShowTextModel(true);
  };

  const handleCancelDialog = () => {
    setShowTextModel(false);
  };

  return {
    displayJson,
    handleEditTextClick,
    showTextModel,
    handleCancelDialog,
    editInputInfo,
    setShowTextModel,
    setOpenDataBindingDialog,
    openDataBindingDialog,
    bindingItemData,
    setBindingItemData,
    unitValue,
    setUnitValue,
    sourceNodeName,
    setSourceNodeName,
    anchorEl,
    setAnchorEl,
    parameter,
    setParameter,
    tempText,
    setTempText,
    outputData
  };
};

export default useOutputDataModel;