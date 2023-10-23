import { setHomeButtonClicked, setWorkSpaceStatus, setControlPanelStatus } from "pages/workflowManagement/useWorkspaceManagementSlice";
import { useSelector, useDispatch } from "react-redux";

const useConfirmationDialog = (props) => {
  const dispatch = useDispatch();
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);

  const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);

  const handleClose = () => {
    props.setConfirmationMsg(false);
    props.confirmationDialogClose && props.confirmationDialogClose();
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
    handleClose, handleClickOK
  };
}

export default useConfirmationDialog;