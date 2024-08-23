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
    props.setDisplayPanel(false);
    props.setPanelToggle(false);
  }

  const handleVersionCreation = () => {
    dispatch(setShowVersionPopup(true));
    props.setOpenNewDataView(false);
  }

  const handleOverrideVersion = () => {
    props.getUpdatedDataForIntegrator();
  }

    // Create version based on current
    const handleCreateVersion = () => {
      dispatch(setSelectedNodeDetails({}));
      dispatch(setSelectedDropdownVersionWorkspace(currentWorkspaceId));
      dispatch(createBasedWorkspace(props.studyId));
      handleClose();
    };

  return {
    handleClose,
    handleVersionCreation,
    handleOverrideVersion,
    handleCreateVersion
  };
};

export default useNewDataDialog;