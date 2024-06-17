import { setHomeButtonClicked, setWorkSpaceStatus, setControlPanelStatus } from "@pages/workflowManagement/workspaceManagementSlice";
import { useSelector, useDispatch } from "react-redux";
import { ON_CANCEL_CONFIMATION_MESSAGE } from '@core/constants';

const useConfirmationDialog = (props) => {
  const dispatch = useDispatch();
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);

  const handleClose = () => {
    props.setConfirmationMsg(false);
    props.confirmationDialogClose && props.confirmationDialogClose();
  };
  const handleClickContinue=()=>{

       props.onConfirmation(false);
       props.setConfirmationMsg(false);
       dispatch(setWorkSpaceStatus(false));
  };
  const handleClickOK = () => {
    if (props.editTemplate) {
      props.setConfirmationMsg(false);
      props.closeEditTemplate(false);
      props.setPreviousValueID(-1);
    }
    dispatch(setControlPanelStatus(false));
    props.onConfirmation(false);
    props.setConfirmationMsg(false);
    //if home Button is clicked and canvas is dirty then disable save button
    if (workSpaceSliceInfo.homeButtonClicked && workSpaceSliceInfo.isWorkSpaceSavedOrNot === false) {
      dispatch(setWorkSpaceStatus(true));
      dispatch(setHomeButtonClicked(false))
    }
    //if changes are not saves after opening the formula modal deleted edges will respawn 
    if (!props.defaultButton && getCanvasDetails.getEdgesFromStorage !== null && props.messageId !== ON_CANCEL_CONFIMATION_MESSAGE) {
      if(props.isVector !== undefined && !props.isVector){
        getCanvasDetails.getEdgesFromStorage()
      } else{
        getCanvasDetails.reactFlowInstance.setEdges(getCanvasDetails.getInitialEdges)
      }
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