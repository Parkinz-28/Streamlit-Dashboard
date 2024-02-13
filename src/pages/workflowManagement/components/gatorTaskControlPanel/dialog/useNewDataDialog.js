import { useDispatch } from 'react-redux';

import { setShowVersionPopup } from "@pages/workflowManagement/useWorkspaceManagementSlice";
import { useSearchParams } from "react-router-dom";
import { createBasedWorkspace } from '@components/predefinedTemplates/store/predefinedTemplatesSlice';



const useNewDataDialog = (props) => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams(); //NOSONAR
  
  const handleClose = () => {
    props.setOpenNewDataView(false);
    props.setPanel(false);
    props.setDisplayPanel(false);
    props.setPanelToggle(false);
    props.unSelectNode();
    setSearchParams({});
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
      dispatch(createBasedWorkspace(props.studyId))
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