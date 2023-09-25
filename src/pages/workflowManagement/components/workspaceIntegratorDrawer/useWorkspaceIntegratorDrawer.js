import { useEffect, useState } from "react";
import { useSelector,useDispatch } from 'react-redux';
import { useLazyQuery, useMutation } from "@apollo/client";

import { GET_INTEGRATOR_DATA, GET_SPECIFIC_INTEGRATOR } from "core/services/dataService/workSpace/queries";
import { COPY_DATA_MASTER_TO_LOCAL } from "core/services/dataService/workSpace/mutations";
import { updateTaskDetails } from "../workspaceCanvas/store/workspaceSlice";

const useWorkspaceIntegratorDrawer = (props) => {
  const [getSpecificIntData, { loading: specificIntDataLoading }] = useLazyQuery(GET_SPECIFIC_INTEGRATOR, { fetchPolicy: 'no-cache' });
  const [getIntegratorDetails, { loading: resourceIntLoading }] = useLazyQuery(GET_INTEGRATOR_DATA, { fetchPolicy: 'no-cache' });
  const [copyMasterToLocal, { loading: localCopyLoading }] = useMutation(COPY_DATA_MASTER_TO_LOCAL);
  const initialData = { "input": {}, "output": {} };
  const [modelData, setModelData] = useState(initialData);
  const [inputMetaData, setInputMetaData] = useState({});
  const [errorCounter, setErrorCounter] = useState(0);
  const [checkError, setCheckError] = useState(false);
  const [showError, setShowError] = useState(false);
  const [hidePullBtn, setHidePullBtn] = useState(false);
  const [specificIntDetails, setSpecificIntDetails] = useState({});
  const [openNewDataDialog, setNewDataDialog] = useState(false);
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);


  const dispatch = useDispatch();

  useEffect(() => {
    if(props.openIntregtorDrawer){
    getIntegratorData();
    }
  }, [props?.selectedInegratorBtnData?.study_id, props.openIntregtorDrawer]);

  /**
   * Get integrator data on click function
   */
  const getIntegratorData = () => {
    {
      props?.workspaceId && props?.selectedInegratorBtnData?.study_id &&
        getIntegratorDetails({
          variables:
          {
            targetworkspaceid: props?.workspaceId,
            source_study_id: props?.selectedInegratorBtnData?.study_id
          }
        }, {
          fetchPolicy: 'network-only'
        }).then((res) => {
          if (res?.data?.get_integrator_instance_data?.length !== 0 && res?.data?.get_integrator_instance_data?.length !== undefined) {
            dispatch(updateTaskDetails(JSON.parse(JSON.stringify(res?.data?.get_integrator_instance_data[0]))))
            setModelData(res?.data?.get_integrator_instance_data[0]?.in_jsonb);
            setInputMetaData(res?.data?.get_integrator_instance_data[0]?.pulled_metadata || {});
            setSpecificIntDetails({
              study_name: res?.data?.get_integrator_instance_data[0]?.source_study_name,
              version_num: res?.data?.get_integrator_instance_data[0]?.pulled_version_num,
              output_status: res?.data?.get_integrator_instance_data[0]?.pulled_output_status,
              current_status: res?.data?.get_integrator_instance_data[0]?.current_status,
              release_notes: res?.data?.get_integrator_instance_data[0]?.pulled_release_notes,
            });
          }
        });
    }
  }

  // Create a node on pull btn click
  const handlePullClick = () => {
    setTimeout(() => { props.handleSaveClick() }, 100);
    copyMasterToLocal({
      variables: {
        workspace_id: props?.workspaceId,
        study_id: props?.selectedInegratorBtnData?.study_id
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      getIntegratorData();
    });
  };

  const updateBtnClick = () => {
    setNewDataDialog(true);
  };

  const closeDataDialog = () => {
    setNewDataDialog(false);
  };

  useEffect(() => {
    if (workSpaceSliceInfo.versionClose) {
      props.setOpenIntregtorDrawer(false);
    }
  }, [workSpaceSliceInfo.versionClose]);

  return {
    resourceIntLoading,
    modelData,
    inputMetaData,
    setInputMetaData,
    handlePullClick,
    errorCounter,
    setErrorCounter,
    checkError,
    setShowError,
    showError,
    hidePullBtn,
    specificIntDetails,
    specificIntDataLoading,
    localCopyLoading,
    updateBtnClick,
    openNewDataDialog,
    closeDataDialog,
    setNewDataDialog,
  };
};

export default useWorkspaceIntegratorDrawer;
