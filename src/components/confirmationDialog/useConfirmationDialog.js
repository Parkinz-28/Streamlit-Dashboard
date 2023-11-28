import { useMutation } from '@apollo/client';
import { setHomeButtonClicked, setWorkSpaceStatus, setControlPanelStatus } from "@pages/workflowManagement/useWorkspaceManagementSlice";
import { useSelector, useDispatch } from "react-redux";
import { DELETE_NODE } from "@core/services/dataService/workSpace/mutations";
import { useTranslation } from "react-i18next";
import { ON_CANCEL_CONFIMATION_MESSAGE } from '@core/constants';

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

       props.unlinkDependency()
       props.onConfirmation(false);
       props.setConfirmationMsg(false);
       dispatch(setWorkSpaceStatus(false));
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
    if (!props.defaultButton && getCanvasDetails.getEdgesFromStorage !== null && props.messageId !== ON_CANCEL_CONFIMATION_MESSAGE) {
      getCanvasDetails.getEdgesFromStorage()
    }
  };

  return {
    handleClose, handleClickOK,handleClickContinue
  };
}

export default useConfirmationDialog;