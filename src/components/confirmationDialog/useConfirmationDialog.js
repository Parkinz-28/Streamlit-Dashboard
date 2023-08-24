import { useSelector } from "react-redux";

const useConfirmationDialog = (props) => {

  const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);

  const handleClose = () => {
    props.setConfirmationMsg(false);
    props.confirmationDialogClose && props.confirmationDialogClose();
  };

  const handleClickOK = () => {
    props.onConfirmation(false);
    props.setConfirmationMsg(false);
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