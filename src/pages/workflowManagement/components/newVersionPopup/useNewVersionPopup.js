import { useSelector, useDispatch } from 'react-redux';
import { COPY , TEMPLATE , BLANK, SELECTED_VERSION, NO_STORAGE_VERSION } from "@core/constants.js";
import { setInvalidTaskDuplicateNodes, setShowVersionPopup, setVersionClose ,setSelectedDropdownVersionWorkspace } from "../../workspaceManagementSlice"
import { cancelTemplate, createBasedWorkspace, displayTemplates ,createBlankWorkspace ,setVersionNote } from '@components/predefinedTemplates/store/predefinedTemplatesSlice';
import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { setSelectedNodeDetails, controlPanelClose } from '../store/workspaceSlice';

const useNewVersionPopup = (props) => {
  const showTemplatePopup = useSelector(
    (appStore) => appStore.predefinedTemplatesStore.showTemplatePopup
  );
  const {currentWorkspaceId, workspaceAllVersionDetails, showVersionPopup} = useSelector((state)=>{
    const store = state.workSpaceSaveInfo;
    return {
      currentWorkspaceId: store?.majorVersion,
      workspaceAllVersionDetails: store?.allVersions,
      showVersionPopup: store?.showVersionPopup
    }
  })

  const dispatch = useDispatch();
  const [_searchParams, setSearchParams] = useSearchParams();
  const [versionValue, setVersionValue] = useState(currentWorkspaceId);
  const [versionNotes, setVersionNotes] = useState("");
  const [selectedOption, setSelectedOption] = useState(COPY);
  const isWorkspaceOutdated = useSelector((store) => store.workspaceStore.isWorkspaceOutdated);
 
  // Function to handle option selection in the popup
  const handleOptionSelection = (option) => {
    setSelectedOption(option);
  };
  const [charCount, setCharCount] = useState(versionNotes.length);

  useEffect(() => {
    setCharCount(versionNotes.length);
  }, [versionNotes]);
  // Function to handle the selected action when creating a new version
  const handleCreateVersionAction = () => {
    dispatch(setInvalidTaskDuplicateNodes([]));
    let isCopyAction = selectedOption === TEMPLATE;
    handleCreateVersion(isCopyAction);
    if (selectedOption === BLANK ) {
      onCreateBlankClick();
    }
  };

  // Close New Version Popup
  const handleClose = () => {
    dispatch(setShowVersionPopup(false));
    setVersionNotes('');
    setSelectedOption(COPY)
    setVersionValue(currentWorkspaceId)
  };
  const matchingWorkspace = workspaceAllVersionDetails.find(workspace => workspace.version_num === versionValue);
  const closeAggregatorPanel = (isEmptyVersion) => {
    if (isEmptyVersion) {
      props.closAggregatorPanel();
    }
  }
  // Create version based on parameter
  const handleCreateVersion = (isEmptyVersion) => {
    setSearchParams({});
    dispatch(setSelectedNodeDetails({}));
    dispatch(controlPanelClose());
    sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
    if (isEmptyVersion) {
      dispatch(displayTemplates(true));
      dispatch(cancelTemplate(true));
      dispatch(setVersionNote(versionNotes)) 
    }
    else {
      dispatch(setSelectedDropdownVersionWorkspace(matchingWorkspace?.workspace_id));
      dispatch(createBasedWorkspace())
      dispatch(setVersionNote(versionNotes)) 
    }
    if (props.isAggregatorPanelOpen) {
      closeAggregatorPanel(isEmptyVersion)
    }
    dispatch(setVersionClose(true))
    handleClose();
  };
  const onCreateBlankClick = () => {
    dispatch(createBlankWorkspace());
    dispatch(setVersionNote(versionNotes)) 
  };
  const handleVersionChange = (selectedVersion) => {
    dispatch(setSelectedDropdownVersionWorkspace(matchingWorkspace?.workspace_id));
    setVersionValue(selectedVersion?.version)
  };

  return {
    handleClose,
    handleCreateVersion,
    showTemplatePopup,
    handleVersionChange,
    versionValue,
    matchingWorkspace,
    onCreateBlankClick,
    handleOptionSelection,
    handleCreateVersionAction,
    versionNotes, setVersionNotes,
    selectedOption, setSelectedOption,
    currentWorkspaceId,
    isWorkspaceOutdated,
    charCount, setCharCount, workspaceAllVersionDetails, showVersionPopup
  };
};

export default useNewVersionPopup;