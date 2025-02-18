import { setSelectedNodeDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import { useDispatch, useSelector } from "react-redux"
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { sourceNodeDetails } from "@core/utilities/misc";
import { requestAction } from "@core/utilities/blockableActions/blockableActionsService";


const useHandleTaskNodeBindNavigation = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [, setSearchParams] = useSearchParams();
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes)
  const inputMetaDataDetails =  useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);

  // handleBindedNodeNavigation
  const navigateToBindedNode = (selectedNodeData) => {

    setSearchParams({
      expand: selectedNodeData?.data?.label?.toLowerCase(),
      id: selectedNodeData?.data?.id
    });
    dispatch(setSelectedNodeDetails(selectedNodeData));
  };

  // renamed handleBindNavigation to validateAndNavigateToNode 
  // method to validate the node data and check whether the selected node input is ready or not
  const validateAndNavigateToNode = (item) => {

    const selectedNodeData = sourceNodeDetails(item, workSpaceNodes, inputMetaDataDetails);

    if (!selectedNodeData) {
      displayErrorSnackBar(t("SnackBar.SourceIsMissingErrorMsg"));
      return;
    }

    requestAction(() => {
      navigateToBindedNode(selectedNodeData);
    });
    
  };

  return {
    validateAndNavigateToNode
  }
}

export default useHandleTaskNodeBindNavigation;