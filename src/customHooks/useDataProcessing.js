import { enableOrDisableParameters } from "@pages/workflowManagement/components/store/store.utils";
import {
  updateTaskDetails,
  updateSelectedNodeInputDetails,
  updateNodeStatusObject
} from "@pages/workflowManagement/components/store/workspaceSlice";
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import {
  UN_INITIALIZED_STATES,
  DEFAULTVECTORTABNAME,
  EMPTY_VAL, ID
} from "@core/constants";
import {
  setCurrentSharingParams,
  setInitArresterInputData,
  setInitialGeneralData,
  setTempInputMetaData,
  updateControlPanelData,
  updateCurrentStatus,
} from "@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import {
  getFilterdData,
} from "@core/utilities/arresterTableUtilities";
import {
  getParameterVectors,
  validateVectorGenerator,
} from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { setPropValue } from "@core/utilities/dataModelUtilities";
import { taskExecutionStatus } from "@core/enums";
import metaDataService from "@core/utilities/metaDataService";

const useDataProcessing = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const taskInstanceId = searchParams?.get(ID);

  const initArresterData = useSelector((store) => store.arresterTableStore.initArresterInputData);

  let currentSharingFilterData = []; 

  const processResponseData = (responseData, isArresterTaskNode, isInstanceData = false) => {
    const { resolve } = metaDataService(responseData?.in_metadata);
    const [input, output, current_status, currentTaskId] = [responseData?.in_data_model, responseData?.out_data_model, responseData?.current_status, responseData?.task_id];
    const isUnintialized = UN_INITIALIZED_STATES.includes(current_status);

    if (isInstanceData && isUnintialized && !!responseData.default_value?.[currentTaskId]) {
      let defaultValues = responseData?.default_value?.[currentTaskId] ?? null;
      if (defaultValues) {
        Object.entries(defaultValues).forEach(([key, value]) => {
          setPropValue(input, key, value);
        });
      }
    }
    if (
      isArresterTaskNode &&
      current_status !== taskExecutionStatus.Queued &&
      current_status !== taskExecutionStatus.Calculating
    ) {
      dispatch(updateControlPanelData({ input: input, output: output }));
      dispatch(setInitArresterInputData(responseData.in_jsonb));
      dispatch(setTempInputMetaData({ aliases: responseData?.in_metadata }));
      getFilterdData(input?.general_inputs, currentSharingFilterData, initArresterData);
      getFilterdData(input?.sipl_and_lipl_inputs, currentSharingFilterData, initArresterData);
      dispatch(setInitialGeneralData({
        general_inputs: input?.general_inputs,
        sipl_and_lipl_inputs: input?.sipl_and_lipl_inputs,
        currentSharingParam: currentSharingFilterData,
        selectedArresterTableRecord: responseData.in_jsonb?.Arrester_Table?.value?.value,
        inputMetaData: responseData?.in_metadata,
        initInputData: responseData?.in_jsonb,
      }));
      dispatch(updateCurrentStatus(current_status));
      dispatch(setCurrentSharingParams(currentSharingFilterData));
    }

    if (
      !validateVectorGenerator(responseData.in_jsonb, { ...responseData?.in_metadata }) &&
      responseData?.is_vector_validation === true &&
      Object.keys(responseData?.in_metadata?.vectorGeneratorSource?.[DEFAULTVECTORTABNAME] || {})?.length > 0 &&
      responseData?.current_status !== taskExecutionStatus.Success &&
      responseData?.current_status !== taskExecutionStatus.Failed
    ) {
      let vectorGeneratorSourceCopy = JSON.parse(JSON.stringify(responseData?.in_metadata?.vectorGeneratorSource?.[DEFAULTVECTORTABNAME] ?? {}))
      Object.keys(vectorGeneratorSourceCopy).forEach((key) => {
        const parameterValues = vectorGeneratorSourceCopy[key]?.values;
        vectorGeneratorSourceCopy[key].values = resolve(parameterValues)
        .map((value) =>
          value === EMPTY_VAL || value === null ? EMPTY_VAL : value
        );
      });
      const generatedVectorValues = getParameterVectors(
        vectorGeneratorSourceCopy
      );
      generatedVectorValues.forEach(
        (key) =>
          (responseData.in_jsonb[key.parameterKey].value =
            key.parameterVectorValue)
      );
      dispatch(updateSelectedNodeInputDetails({ ...input }));
      dispatch(
        setTempInputMetaData({ aliases: { ...responseData?.in_metadata } })
      );
    }
    dispatch(
      updateNodeStatusObject({
        id: taskInstanceId,
        status: current_status,
      })
    );
  }


  const handlePanelResponseData =  (data, input) => {
    let isInstanceData = !!data?.get_task_instance_data?.[0];
    let responseData = data?.get_task_instance_data?.[0] ?? data?.fn_new_calculation?.[0] ?? data?.fn_discard_draft?.[0] ?? null;
    if(responseData) {
      const resultObject = enableOrDisableParameters(responseData);
      const isArresterTask = !!data?.get_task_instance_data?.[0]?.additional_configuration?.arresterConfiguration;
      processResponseData(resultObject, isArresterTask, isInstanceData);
      dispatch(updateTaskDetails(resultObject));
    }
    if(input != null){
      responseData.in_data_model = input
    }
    return responseData
  }

  return {
    handlePanelResponseData
  }
}

export default useDataProcessing;