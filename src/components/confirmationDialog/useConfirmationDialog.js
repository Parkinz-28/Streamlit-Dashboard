import { useLazyQuery } from "@apollo/client";
import { setHomeButtonClicked, setWorkSpaceStatus, setControlPanelStatus } from "pages/workflowManagement/useWorkspaceManagementSlice";
import { useSelector, useDispatch } from "react-redux";
import { DELETE_NODE } from "core/services/dataService/workSpace/mutations";
import { setnodeDeleted } from "../../pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";

const useConfirmationDialog = (props) => {
  const dispatch = useDispatch();
  const [deleteNode] = useLazyQuery(DELETE_NODE, { fetchPolicy: 'no-cache' });
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);

  const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const selectedNodeId = useSelector((state) => state.workspaceStore.selectedNodeId); 
  const nodeDeleted = useSelector((state) => state.workspaceStore.nodeDeleted); 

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
       dispatch(setnodeDeleted(!nodeDeleted));
       props.onConfirmation(false);
       props.setConfirmationMsg(false);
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