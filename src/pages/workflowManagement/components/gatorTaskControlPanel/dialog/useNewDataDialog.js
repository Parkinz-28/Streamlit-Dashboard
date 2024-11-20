import { useDispatch, useSelector } from 'react-redux';
import { setShowVersionPopup , setSelectedDropdownVersionWorkspace} from "@pages/workflowManagement/workspaceManagementSlice";
import { createBasedWorkspace } from '@components/predefinedTemplates/store/predefinedTemplatesSlice';
import { setSelectedNodeDetails, controlPanelClose } from '../../store/workspaceSlice';

const useNewDataDialog = (props) => {
  const dispatch = useDispatch();
  const currentWorkspaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId)

  const handleClose = () => {
    props.setOpenNewDataView(false);
    dispatch(controlPanelClose());
    props.setPanelToggle(false);
  }

  /* handleClose() is called in handleVersionCreation and handleOverrideVersion and 
      update isPanelClose in the store and close the control panel .
      when the page re-renders, it renders with the new updated value of the pulledStatus.
  */

  const handleVersionCreation = () => {
    dispatch(setShowVersionPopup(true));
    props.setOpenNewDataView(false);
    handleClose();
  }

  const handleOverrideVersion = () => {
    props.getUpdatedDataForIntegrator();
    handleClose();
  }

    // Create version based on current
    const handleCreateVersion = () => {
      dispatch(setSelectedNodeDetails({}));
      dispatch(setSelectedDropdownVersionWorkspace(currentWorkspaceId));
      dispatch(createBasedWorkspace(props.studyId));
      handleClose();
    };

  return {
    handleVersionCreation,
    handleOverrideVersion,
    handleCreateVersion
  };
};

export default useNewDataDialog;