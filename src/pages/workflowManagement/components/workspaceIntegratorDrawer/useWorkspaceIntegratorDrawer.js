import { useLazyQuery, useMutation } from "@apollo/client";
import { GET_INTEGRATOR_DATA, GET_SPECIFIC_INTEGRATOR } from "../../../../core/services/dataService/workSpace/queries";
import { COPY_DATA_MASTER_TO_LOCAL } from "../../../../core/services/dataService/workSpace/mutations";
import { useEffect, useState } from "react";
import { LEFT, INTAGGNODE } from "../../../../core/constants";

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

  useEffect(() => {
    getSpecificIntData({
      variables:
      {
        workspaceid: props?.workspaceId,
        sourcestudyid: props?.selectedInegratorBtnData?.study_id
      },
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      if (res?.data?.fn_list_of_available_study_integrator?.length !== 0 && res?.data?.fn_list_of_available_study_integrator?.length !== undefined) {
        setSpecificIntDetails(res?.data?.fn_list_of_available_study_integrator[0]);
      }
    });

    {
      props?.nodes && props?.nodes?.length > 0 && props.nodes.map((data) => {
        if (data?.type === INTAGGNODE && props?.selectedInegratorBtnData?.study_name === data?.data?.label) {
          setHidePullBtn(true);
        }
      })
    }
  }, [])

  useEffect(() => {
    getIntegratorDetails({
      variables:
      {
        target_workspace_id: props?.workspaceId,
        source_study_id: props?.selectedInegratorBtnData?.study_id
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      if (res?.data?.get_task_instance_data?.length !== 0 && res?.data?.get_task_instance_data?.length !== undefined) {
        setModelData({ "input": res.data.get_task_instance_data[0].in_jsonb });
        setInputMetaData(res?.data?.get_task_instance_data[0]?.in_metadata || {});

      }
    });
  }, [props?.selectedInegratorBtnData?.study_id]);

  // Create a node on pull btn click
  const handlePullClick = () => {
    copyMasterToLocal({
      variables: {
        workspace_id: props?.workspaceId,
        study_id: props?.selectedInegratorBtnData?.study_id
      }
    }, {
      fetchPolicy: 'network-only'
    }).then(async (res) => {
      await props.creteDynamicAggIntNodes(LEFT, props?.selectedInegratorBtnData?.study_name);
      setTimeout(() => { props.handleSaveClick() }, 100);
      setHidePullBtn(true);
    });
  }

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
    localCopyLoading
  }
}

export default useWorkspaceIntegratorDrawer;