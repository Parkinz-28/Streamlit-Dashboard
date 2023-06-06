import { CREATE_NEW_VERSION } from "../../../../core/services/dataService/workSpace/mutations";
import { useMutation } from "@apollo/client";
import { useSelector, useDispatch } from 'react-redux';
import { setMajorVersion, setShowVersionPopup, setVersionClose } from "../../useWorkspaceManagementSlice"
import { EMPTY, BASED } from "../../../../core/constants";
const useNewVersionPopup = (props) => {

  const [CreateVersion] = useMutation(CREATE_NEW_VERSION);
  const dispatch = useDispatch();
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  // Close New Version Popup
  const handleClose = () => {
    dispatch(setShowVersionPopup(false));
  };

  const closeAggregatorPanel = (isEmptyVersion) => {
    if (!isEmptyVersion) {
      props.closAggregatorPanel();
      setTimeout(() => {
        props.unSelectNode();
      }, 10);
    }
  }

  // Create version based on parameter
  const handleCreateVersion = (isEmptyVersion) => {
    CreateVersion({
      variables: {
        "option_code": isEmptyVersion ? EMPTY : BASED,
        "workspace_id": workSpaceSliceInfo?.workSpaceId,
      }
    }, {
      fetchPolicy: 'network-only'
    }).then(res => {
      if (props.isAggregatorPanelOpen) {
        closeAggregatorPanel(isEmptyVersion)
      }
      dispatch(setVersionClose(true))
      dispatch(setMajorVersion(res?.data?.fn_create_new_study_version[0]?.version_num));
      handleClose();
    }).catch(error => {
      console.log(error);
    });
  };

  return { handleClose, handleCreateVersion, workSpaceSliceInfo };
};

export default useNewVersionPopup;