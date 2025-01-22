import { setAggregatorPanelDirty, setControlPanelDirty, setSelectedNodeDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import { useDispatch, useSelector } from "react-redux"
import { useSearchParams } from "react-router-dom";
import useConfirmationService from "@core/utilities/useConfirmationService";
import { useTranslation } from "react-i18next";
import metaDataService from "@core/utilities/metaDataService";
import { SOURCENODEID } from "@core/constants";


const useHandleTaskNodeBindNavigation = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [, setSearchParams] = useSearchParams();
  const isDirty = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.IsInputDirty);
  const { displayDefaultConfirmation } = useConfirmationService();
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes)
  const inputMetaDataDetails =  useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);

  // handleBindedNodeNavigation
  const navigateToBindedNode = (selectedNodeData) => {

    setSearchParams({
      expand: selectedNodeData?.data?.label?.toLowerCase(),
      id: selectedNodeData?.data?.id
    });
    dispatch(setSelectedNodeDetails(selectedNodeData));
    dispatch(setAggregatorPanelDirty(false));
    dispatch(setControlPanelDirty(false));

  };

  // sourceNodeDetails
  const getSourceNodeDetails = (item) => {
    const { resolve } = metaDataService(inputMetaDataDetails);
    const selectedNodeId = resolve(item?.value,{resolveKey: SOURCENODEID})
    const result = workSpaceNodes?.find((data) => {
      return data?.id == selectedNodeId;
    });
    return result;

  };


  // renamed handleBindNavigation to validateAndNavigateToNode 
  // method to validate the node data and check whether the selected node input is ready or not
  const validateAndNavigateToNode = (item) => {

    const selectedNodeData = getSourceNodeDetails(item);

    if (!selectedNodeData) {
      displayErrorSnackBar(t("SnackBar.SourceIsMissingErrorMsg"));
      return;
    }

    if (isDirty) {
      displayDefaultConfirmation({
        message: "Global.AggregatorDirtyWarningMsg",
        onSubmitCallBackFn: () => navigateToBindedNode(selectedNodeData)
      });
    } else {
      navigateToBindedNode(selectedNodeData);
    }
    
  };

  return {
    validateAndNavigateToNode
  }
}

export default useHandleTaskNodeBindNavigation;