import { setAggregatorPanelDirty, setControlPanelDirty, setSelectedNodeDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import { useDispatch, useSelector } from "react-redux"
import { useSearchParams } from "react-router-dom";
import useConfirmationService from "@core/utilities/useConfirmationService";
import { useTranslation } from "react-i18next";
import { sourceNodeDetails } from "@core/utilities/misc";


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

  // renamed handleBindNavigation to validateAndNavigateToNode 
  // method to validate the node data and check whether the selected node input is ready or not
  const validateAndNavigateToNode = (item) => {

    const selectedNodeData = sourceNodeDetails(item, workSpaceNodes, inputMetaDataDetails);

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