
import { useState, useEffect } from "react";
import { objectFilteringAndSorting,  } from "../../core/utilities/dataModelUtilities";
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

  const OutputGroups = objectFilteringAndSorting(JSON.parse(JSON.stringify(selectedTaskNodeDetails?.Output || {})));

  useEffect(() => {
    if (!props.hidePopper) {
      setAnchorEl(null);
    }
  }, [props.hidePopper]);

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
    outputData,
    OutputGroups,
    selectedTaskNodeDetails
  };
};

export default useOutputDataModel;