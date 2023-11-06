import { useMutation } from '@apollo/client';
import { setHomeButtonClicked, setWorkSpaceStatus, setControlPanelStatus } from "pages/workflowManagement/useWorkspaceManagementSlice";
import { useSelector, useDispatch } from "react-redux";
import { DELETE_NODE } from "core/services/dataService/workSpace/mutations";
import { useTranslation } from "react-i18next";

const useConfirmationDialog = (props) => {
  const dispatch = useDispatch();
  const [deleteNode] = useMutation(DELETE_NODE);
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);

  const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const selectedNodeId = useSelector((state) => state.workspaceStore.selectedNodeId); 
  const { t } = useTranslation();

  const handleClose = () => {
    props.setConfirmationMsg(false);
    props.confirmationDialogClose && props.confirmationDialogClose();
  };
  const handleClickContinue=()=>{   
    deleteNode({
      variables: {
        workspaceid: getCanvasDetails.workSpaceId,
        taskinstanceid: selectedNodeId    
      }
    }).then((res) => {
    if (res?.data) {
       props.onConfirmation(false);
       props.setConfirmationMsg(false);
       props.reactFlowInstance.setNodes(res?.data.fn_delete_node_with_binding[0]?.workspace_jsonb.nodes)
       props.reactFlowInstance.setEdges(res?.data.fn_delete_node_with_binding[0]?.workspace_jsonb.edges)
       props.displaySuccessSnackBar(t("taskDeleted"));
    }
    })
  };
  const handleClickOK = () => {
    dispatch(setControlPanelStatus(false));
    props.onConfirmation(false);
    props.setConfirmationMsg(false);
    //if home Button is clicked and canvas is dirty then disable save button
    if (workSpaceSliceInfo.homeButtonClicked && workSpaceSliceInfo.isWorkSpaceSavedOrNot === false) {
      dispatch(setWorkSpaceStatus(true));
      dispatch(setHomeButtonClicked(false))
    }
    //if changes are not saves after opening the formula modal deleted edges will respawn 
    if (!props.defaultButton && getCanvasDetails.getEdgesFromStorage !== null) {
      getCanvasDetails.getEdgesFromStorage()
    }
  };

  return {
    handleClose, handleClickOK,handleClickContinue
  };
}

export default useConfirmationDialog;