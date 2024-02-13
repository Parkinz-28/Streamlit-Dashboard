import { useSelector, useDispatch } from 'react-redux';
import { useMutation } from "@apollo/client";

import { CREATE_NEW_VERSION } from "@core/services/dataService/workSpace/mutations";
import { setShowVersionPopup, setVersionClose } from "../../useWorkspaceManagementSlice"
import { cancelTemplate, createBasedWorkspace, displayTemplates } from '@components/predefinedTemplates/store/predefinedTemplatesSlice';
import { useSearchParams } from 'react-router-dom';

const useNewVersionPopup = (props) => {

  const [CreateVersion] = useMutation(CREATE_NEW_VERSION);
  const dispatch = useDispatch();
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const [searchParams, setSearchParams] = useSearchParams();
  // Close New Version Popup
  const handleClose = () => {
    dispatch(setShowVersionPopup(false));
  };

  const closeAggregatorPanel = (isEmptyVersion) => {
    if (isEmptyVersion) {
      props.closAggregatorPanel();
      setTimeout(() => {
        props.unSelectNode();
      }, 10);
    }
  }

  // Create version based on parameter
  const handleCreateVersion = (isEmptyVersion) => {
    setSearchParams({});
    props.setPanel(false);
    if (isEmptyVersion) {
      dispatch(displayTemplates(true));
      dispatch(cancelTemplate(true));
    }
    else {
      dispatch(createBasedWorkspace())
    }
    if (props.isAggregatorPanelOpen) {
      closeAggregatorPanel(isEmptyVersion)
    }
    dispatch(setVersionClose(true))
    handleClose();
  };

  return { handleClose, handleCreateVersion, workSpaceSliceInfo };
};

export default useNewVersionPopup;