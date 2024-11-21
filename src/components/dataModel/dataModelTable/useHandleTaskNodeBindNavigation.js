import { setAggregatorPanelDirty, setControlPanelDirty, setSelectedNodeDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import { getAliasesData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { useDispatch, useSelector } from "react-redux"
import { useSearchParams } from "react-router-dom";
import useConfirmationService from "@core/utilities/useConfirmationService";
import { useTranslation } from "react-i18next";


const useHandleTaskNodeBindNavigation =({inputMetaDataDetails, workSpaceNodes})=>{
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const [, setSearchParams] = useSearchParams();
    const isDirty =  useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.IsInputDirty);
    const {  displayDefaultConfirmation } = useConfirmationService();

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
        const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
        const result = workSpaceNodes?.find((data) => {
          return data?.id == aliaseData?.sourceNodeId;
        });
        return result;
      };


    // renamed handleBindNavigation to validateAndNavigateToNode 
    // method to validate the node data and check whether the selected node input is ready or not
      const validateAndNavigateToNode = (item) => {
        const selectedNodeData = getSourceNodeDetails(item);
    
        if (selectedNodeData === undefined) {
            displayErrorSnackBar(t("SourceIsMissingErrorMsg"));
            return;
        }
    
        if (isDirty) {
            displayDefaultConfirmation({
                message: "AggregatorDirtyWarningMsg",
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