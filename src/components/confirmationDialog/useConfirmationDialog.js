import { setHomeButtonClicked, setControlPanelStatus } from "@pages/workflowManagement/workspaceManagementSlice";
import { useSelector, useDispatch } from "react-redux";

const useConfirmationDialog = (props) => {
  const dispatch = useDispatch();
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);

  const handleClose = () => {
    props.setConfirmationMsg(false);
    props.confirmationDialogClose && props.confirmationDialogClose();
  };
  const handleClickContinue=()=>{
       props.onConfirmation(false);
       props.setConfirmationMsg(false);
  };
  const handleClickOK = () => {
    if (props.editTemplate) {
      props.setConfirmationMsg(false);
      props.setPreviousValueID(-1);
    }
    dispatch(setControlPanelStatus(false));
    props.onConfirmation(false);
    props.setConfirmationMsg(false);
    //if home Button is clicked and canvas is dirty then disable save button
    if (workSpaceSliceInfo.homeButtonClicked) {
      dispatch(setHomeButtonClicked(false))
    }

    if (props.editTemplate) {
      props.setConfirmationMsg(false);
      props.setEditTemplate(false)
    }
  };

  return {
    handleClose, handleClickOK,handleClickContinue
  };
}

export default useConfirmationDialog;