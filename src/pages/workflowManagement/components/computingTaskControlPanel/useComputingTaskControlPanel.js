import { useEffect, useState } from "react";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useTranslation } from 'react-i18next';
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { useMsal } from "@azure/msal-react";

import { GET_TASK_DETAILS, GET_TASK_DETAILS_OUTPUT } from "@core/services/dataService/workSpace/queries";
import { taskExecutionStatus } from "@core/enums";
import { validateVectorGenerator, getParameterVectors, resolveParamValues, updateParameterValues } from '../vectorGenerator/vectorGeneratorUtil';
import { DISCARD_DRAFT_CHANGES } from "@core/services/dataService/workSpace/mutations";
import { SIPL, LIPL, OTHER_EQUIPMENTS_PH_PH_GROUP_IDS, NULL_BINDING, EMPTY_VAL, AC_DC_ARRESTER_AND_MCP_CREEPAGE_GROUP_IDS, AC_DC_ARRESTOR_GROUP_IDS, SINGLE_SPACE, UNDER_SCORE, DEFAULTVECTORTABNAME, MODEL_KEYS, GUIUNIT, isenabled, isrequired, EMPTY_VALUE } from "@core/constants";
import { setCurrentSharingParams, setInitialGeneralData, setTempInputMetaData, updateControlPanelData, updateCurrentStatus ,setToggleTableArresterWindow, setInitArresterInputData } from "./ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { getToken } from "@core/services/authService/authService";
import { sasApiRequest } from "@core/services/authService/authConfig";
import { postFormulaExecutionRequest, postEvaluationWrapperRequest } from "@core/services/executionService/queueExecutionRequest";
import { resetSiplLiplValues, updateExpressionValue } from "../formulasDialog/store/formulasSlice";
import { setPropValue } from "@core/utilities/dataModelUtilities";
import { displayFormulaIcon, setWorkSpaceStatus, setonClickDiscardButton } from "@pages/workflowManagement/useWorkspaceManagementSlice";
import useGenerateArresterData, { arresterTaskIdExists, getFilterdData } from "@core/utilities/arresterTableUtilities";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { hideVectorGenerator, showVectorGenerator, updateSelectedNodeInputDetails, updateTaskDetails, updateFormulaVariablesInControlPanel, resetSelectedNode, updateVectorDetailsInInput, initiateCalculation } from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import { removeAllSelection, resolveInput, updateValue } from "../workspaceCanvas/store/store.utils";
import jsonLogic from "json-logic-js-enhanced";

const useComputingTaskControlPanel = (props) => {
  
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const { instance } = useMsal();
  const [displayPanel, setDisplayPanel] = useState(false);
  const [panelToggle, setPanelToggle] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [open, setOpen] = useState(false);
  const [calutating, setCalutating] = useState(false);
  const [getTaskDetails, { loading: loadingInOut }] = useLazyQuery(GET_TASK_DETAILS, { fetchPolicy: 'no-cache' });
  const [getTaskDetailsOut, { loading: loadingOut }] = useLazyQuery(GET_TASK_DETAILS_OUTPUT, { fetchPolicy: 'no-cache' });
  const initialData = { "input": {}, "output": {} };
  const [modelData, setModelData] = useState(initialData);
  const [executionStatus, setExecutionStatus] = useState(taskExecutionStatus.NotStarted);
  const { loading, generateArresterData } = useGenerateArresterData();
  const [checkError, setCheckError] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorCounter, setErrorCounter] = useState(0);
  const [triggerCalulate, setTriggerCalulate] = useState(false);
  const [isVectorValidationRequired, setIsVectorValidationRequired] = useState(false);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [openMinMaxDialog, setOpenMinMaxDialog] = useState(false);
  const [newCalculateButtonVisible, setNewCalculateButtonVisible] = useState(false);
  const [discardDraftChanges] = useMutation(DISCARD_DRAFT_CHANGES);
  const [isLoading, setIsLoading] = useState(false);
  const [openSaveConfirmation, setSaveConfirmation] = useState(false);
  const [inputMetaData, setInputMetaData] = useState({});
  const [showOutputToggle, setShowOutputToggle] = useState(false);
  const [preveseResponceData, setPreveseResponceData] = useState({});
  const [isMMTSubmit, setIsMMTSubmit] = useState(false);
  const { t } = useTranslation();
  const [outputToggle, setOutputToggle] = useState(false);
  const [outputUpdate, setOutputUpdate] = useState(false);
  const [showFormulaDialog, setShowFormulaDialog] = useState(false);
  const [creepageVoltageSLD, setCreepageVoltageSLD] = useState(false);
  const controlPanelData = useSelector((appstore) => appstore.arresterTableStore.controlPanelData);
  const [showArresterTable, setShowArresterTable] = useState(false);
  const [requiredVariableDetails, setRequiredVariableDetails] = useState({});
  const [boundValue, setboundValue] = useState({});
  const dispatch = useDispatch();
  const nodeStatus = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeStatus);
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const workspaceUpdatedAt = useSelector((store) => store.workSpaceSaveInfo.workspaceUpdatedAt);
    const workSpaceDetails = useSelector((state) => state.workspaceStore.canvas.workSpace);
  const isInputsHasAnyValidationErrors = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.isInputsHasAnyValidationErrors);
  const arresterError = useSelector((state) => state.workspaceStore.arresterError);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails);
  const NodeInput = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input);
  const outputToggleValue = useSelector((state) => state.workspaceStore.canvas.selectedNode?.OutputToggle)
  const showHideVectorGenerator = useSelector((state) => state.workspaceStore.showVectorGenerator)
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const isOtherEquipmentsOrPhVoltageTask =
  OTHER_EQUIPMENTS_PH_PH_GROUP_IDS.includes(
    props?.node?.data?.study_resource_group_id
  );
  const formulaExpressions = useSelector(
    (state) => state.formulasStore.expressions
  );
  const showFormulaIcon = useSelector(
    (state) => state.workSpaceSaveInfo.showFormulaIcon
  )

  const currentStatus = useSelector(
    (store) => store.arresterTableStore.currentStatus
  );
  const inputMetaDataDetails = useSelector((store) => store.workspaceStore.canvas.selectedNode?.InputMetadata);

  const general_inputs = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb?.general_inputs
  );
  const sipl_and_lipl_inputs = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb?.sipl_and_lipl_inputs
  );
  const initValues = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initInputValues)
  const initArresterData = useSelector((store) => store.arresterTableStore.initArresterInputData);
  const [selectedNodeResponse,setSelectedNodeResponse]=useState(null);
  const [formulaButtonClicked,setFormulaButtonClicked]=useState(false);
  const [isFormulaError, setIsFormulaError] = useState(0);
  const [isDiscard, setIsDiscard] = useState(false);

  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const isFormulaGenerated = initValues?.LIPL?.isFormulaGenerated || initValues?.SIPL?.isFormulaGenerated;
  let currentSharingFilterData = [];
  
  let validateVectorGeneratorFlag = validateVectorGenerator(inputMetaData);
  /*
    To set ModelData to initialstate & API call for getting Workspace Control panel details
  */
  const initiateModelData = () => {
    setModelData(initialData);
    getTaskDetailsInOut();
  }
  
  useEffect(()=>{
    dispatch(displayFormulaIcon(false));
    setIsFormulaError(0);
  },[]);


  useEffect(()=>{
    if(formulaButtonClicked && workSpaceSliceInfo.isWorkSpaceSavedOrNot){
      setFormulaButtonClicked(false);
      let requiredDetails = {};
      setRequiredVariableDetails({})
      workSpaceDetails?.Nodes?.forEach((node) => {
        if (
          AC_DC_ARRESTER_AND_MCP_CREEPAGE_GROUP_IDS.includes(
            node?.data?.study_resource_group_id
          )
        ) {
          const [value1,value2,...rest] = node && node?.data?.taskName?.split(SINGLE_SPACE)
          const taskName = AC_DC_ARRESTOR_GROUP_IDS.includes(
            node?.data?.study_resource_group_id
          ) ? `${value1}_${value2}` : node?.data?.taskName.replaceAll(SINGLE_SPACE, UNDER_SCORE)
          requiredDetails[taskName] = requiredDetails[taskName] ? [{...node},...requiredDetails[taskName]] : [{...node}]
        }
      });
      setRequiredVariableDetails({...requiredDetails})
      workSpaceSliceInfo.saveEdgesInStorage()
      setShowFormulaDialog(true)
    }
  },[formulaButtonClicked,workSpaceSliceInfo.isWorkSpaceSavedOrNot]);

  useEffect(() => {
    setExecutionStatus(currentStatus);
    setModelData(JSON.parse(JSON.stringify(controlPanelData)));
  }, [currentStatus,controlPanelData]);
  
  useEffect(() => {
    initiateModelData()
    setIsFormulaError(0);
  }, [props.workspaceId, props.taskInstanceId, props.taskId]);

  useEffect(() => {
    if (props.node) {
      setDisplayPanel(true);
    } else {
      setDisplayPanel(false);
    }
  }, [props]);
  useEffect(() => {
    if (props?.getTaskNodeStatus?.task_instance_execution !== undefined && props?.getTaskNodeStatus && props?.getTaskNodeStatus?.task_instance_execution[0]?.task_instance_id === parseInt(props.taskInstanceId)) {
      setExecutionStatus(props?.getTaskNodeStatus?.task_instance_execution[0]?.execution_status);
      if (props?.getTaskNodeStatus?.task_instance_execution[0]?.execution_status === taskExecutionStatus.Success || props?.getTaskNodeStatus?.task_instance_execution[0]?.execution_status === taskExecutionStatus.Failed) {
        if (Object.keys(modelData.input).length !== 0) {
          getTaskDetailsOutput(modelData.input);
        }
      }
    }
  }, [props?.getTaskNodeStatus]);

  //NOSONAR
  const exectionCall = async ()=>{ 
    if(Object.keys(inputMetaDataDetails).length > 0 && isOtherEquipmentsOrPhVoltageTask && !formulaButtonClicked){
      dispatch(resetSiplLiplValues());
      let aliasesData = inputMetaDataDetails?.aliases
        ? Object.entries(inputMetaDataDetails?.aliases).reduce(
            (prev, curr) => ({ ...prev, [curr[0]]: curr[1].sourceValue }),
            {}
          )
        : {};
      let variablesData = inputMetaDataDetails?.formulas?.variables ? inputMetaDataDetails?.formulas?.variables.reduce(
        (prev, curr) => ({
          ...prev,
          [curr.name]: curr.value,
        }),
        {}
      ) : {};
      const siplValue = inputMetaDataDetails?.formulas?.[SIPL]?.formula !== null ? {[SIPL]: inputMetaDataDetails?.formulas?.[SIPL]} : {}
      const liplValue = inputMetaDataDetails?.formulas?.[LIPL]?.formula !== null ? {[LIPL]: inputMetaDataDetails?.formulas?.[LIPL]} : {}
      const payload = {
        alias: aliasesData,
        variables: variablesData,
        expression: {
          ...siplValue,
          ...liplValue,
        },
      };
      getToken(instance, sasApiRequest).then((data) => {
        const token = data?.accessToken;
        if (Object.keys(inputMetaData).length !== 0) {
          postFormulaExecutionRequest(token, payload).then((res) => {
            dispatch(displayFormulaIcon(true));
            res.data?.success?.map((e, index) => {
              if (
                e?.expression !== null &&
                e?.error != "" &&
                e?.error != null && !isDiscard 
              ) {
                setIsFormulaError(isFormulaError + 1);
              } else if (e?.expression !== null) {
                setIsFormulaError(
                  isFormulaError === 0 ? 0 : isFormulaError - 1
                );
              }else if(e?.expression === null &&  e?.error != "" &&
              e?.error != null ){
                setIsFormulaError(isFormulaError === 0 ? 0 : isFormulaError - 1);
              }
              e?.expression !== null &&
                dispatch(
                  updateExpressionValue({
                    Value: e?.error === NULL_BINDING ? EMPTY_VAL : e?.value,
                    key: e?.expression,
                    errorMessage: e?.error === NULL_BINDING ? null : e?.error,
                    formula: e?.formula,
                  })
                );
            });
          });
        }
      });
    }
  }


  useEffect(async() => {
   await exectionCall(); //NOSONAR
  }, [inputMetaDataDetails?.formulas, showFormulaDialog, openSaveConfirmation, modelData, inputMetaData]);


  useEffect(()=>{
    if(inputMetaDataDetails?.formulas && Object.keys(inputMetaDataDetails?.formulas?.LIPL).length === 0 && Object.keys(inputMetaDataDetails?.formulas?.SIPL).length === 0){
      setIsFormulaError(0);
    }

  },[inputMetaDataDetails?.formulas])
  /**
   * Get Task Details for initial and well when status is success
   * 
   */
  const getTaskDetailsInOut = () => {
    setModelData(initialData);
    dispatch(resetSelectedNode());
    setSelectedNodeResponse({in_jsonb: {}});
    const nodeCopiedFromId = props?.node?.data?.copiedFrom;
    getToken(instance, sasApiRequest).then((data) => {
      const token = data?.accessToken;
      const payload = {
        "workspaceId": parseInt(workSpaceSliceInfo?.workSpaceId || props.workspaceId),
        "taskInstanceId": parseInt(props.taskInstanceId)
      }
      postEvaluationWrapperRequest(token, payload)
    });
    getTaskDetails({
      variables: {
        "objects": {
          "workspace_id": workSpaceSliceInfo?.workSpaceId || props.workspaceId,
          "task_instance_id": props.taskInstanceId,
          "task_id": props.taskId,
          "copy_from_task_instance_id": nodeCopiedFromId
        }
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      handlePanelResponseData(res, null);
    }).catch((err) => {
      setModelData(initialData);
    });
  }

  /**
   * Get Task Details for initial and well when status is success
   * 
   */
  const getTaskDetailsOutput = (input) => {
    setModelData(JSON.parse(JSON.stringify({ input: input, output: {} })));
    getTaskDetailsOut({
      variables: {
        "objects": {
          "workspace_id": props.workspaceId,
          "task_instance_id": props.taskInstanceId,
          "task_id": props.taskId,
        }
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      handlePanelResponseData(res, input);
    }).catch((err) => {
      setModelData(initialData);
    });
  }

  /**
   * 
   * @param {*} res
   * Handling the response for input and output seperate API calls  
   */

  const handleApiResponse = (res) => {
    handlePanelResponseData(res, null);
    setIsLoading(false);
  }

  const updateControlPanelValues = (resultObject, isInstanceData) => {
    const isArresterTaskNode = arresterTaskIdExists(props?.node?.data?.study_resource_group_id);
    processResponseData(resultObject, isArresterTaskNode, isInstanceData)
    dispatch(updateTaskDetails(resultObject));
    setSelectedNodeResponse(resultObject)
  }

  const enableOrDisableParameters = (resultObject, isInstanceData) => {
    const updateObject = JSON.parse(JSON.stringify(resultObject));
    const valuesObject = JSON.parse(JSON.stringify(resultObject?.in_jsonb));
    const inputMetaData = JSON.parse(JSON.stringify(resultObject?.in_metadata)) ?? {};
    const resolvedValueObject = resolveInput(valuesObject, inputMetaData);
    if(updateObject?.in_data_model !== null ){
     Object.entries(updateObject?.in_data_model).forEach(([gKey, gValue], gIndex) => {
        if (gValue.type === MODEL_KEYS.Group) {
          Object.entries(gValue).forEach(([pKey, pValue], pIndex) => {
            if (pValue.type === MODEL_KEYS.Parameter) {
              Object.entries(pValue).forEach(([propertyKey, propertyValue], propertyIndex) => {
                if (propertyValue.type === MODEL_KEYS.Property && propertyKey !== GUIUNIT) {
                  if(MODEL_KEYS.rules in propertyValue) {
                    propertyValue?.rules?.forEach((rule) => {
                      rule?.target?.forEach((item) => {
                        if(item?.toLowerCase()?.endsWith(isenabled) || item?.toLowerCase()?.endsWith(isrequired)) {
                          let result = jsonLogic.apply(rule?.condition, resolvedValueObject);
                          updateValue(updateObject?.in_data_model, result, item)
                        }
                      });
                    });
                  }
                }
              })
            }
          });
        }
      }
    );
    } 
    updateControlPanelValues(updateObject, isInstanceData);
  };

  const handlePanelResponseData = (res, input) => {
    setModelData(initialData);
    setOutputUpdate(false);
    props.setIsDirty(false);
    let responseData = null;
    let isInstanceData = false;
    if (res?.data?.get_task_instance_data?.length !== 0 && res?.data?.get_task_instance_data) {
      isInstanceData = true;
      responseData = res?.data?.get_task_instance_data[0];
      enableOrDisableParameters(res?.data?.get_task_instance_data[0], isInstanceData);
    } else if (!res?.data?.fn_discard_draft && res?.data?.fn_new_calculation && res?.data?.fn_new_calculation?.length !== 0) {
      responseData = res?.data?.fn_new_calculation[0];
      enableOrDisableParameters(res?.data?.fn_new_calculation[0], isInstanceData);
    } else if (res?.data?.fn_discard_draft && res?.data?.fn_discard_draft?.length !== 0) {
      responseData = res?.data?.fn_discard_draft[0];
      enableOrDisableParameters(res?.data?.fn_discard_draft[0], isInstanceData);
    }
    if(input != null){
      responseData.in_data_model = input
    }
    if (responseData === null) {
      setShowOutputToggle(false);
      setModelData(initialData);
    }
  }

  const processResponseData = (responseData, isArresterTaskNode, isInstanceData = false) => {
    const [input, output, current_status] = [responseData.in_data_model, responseData.out_data_model, responseData?.current_status]
    const isUnintialized = current_status === taskExecutionStatus.Uninitialized || current_status === taskExecutionStatus.NotSaved || current_status === taskExecutionStatus.New || current_status === taskExecutionStatus.CopiedNotSaved;
    const currentTaskId = props.taskId;
    let defaultValues = null;
    let isVector = responseData.is_vector_validation;
    setIsVectorValidationRequired(isVector);
    

    if (isInstanceData && isUnintialized) {
      if (responseData.default_value?.[currentTaskId]) {
        defaultValues = responseData?.default_value[currentTaskId];
      }
      if (defaultValues) {
        Object.entries(defaultValues).forEach(([key, value]) => {
          setPropValue(input, key, value);
        });
      }
    }

    if (isArresterTaskNode && current_status !== taskExecutionStatus.Queued && current_status !== taskExecutionStatus.Calculating) {
    dispatch(updateControlPanelData({
        input: JSON.parse(JSON.stringify(input)),
        output: JSON.parse(JSON.stringify(output)),
      }));
      dispatch(setInitArresterInputData(JSON.parse(JSON.stringify(responseData.in_jsonb))));
      dispatch(setTempInputMetaData({aliases:responseData?.in_metadata}))
      getFilterdData(input?.general_inputs, currentSharingFilterData, initArresterData);
      getFilterdData(input?.sipl_and_lipl_inputs, currentSharingFilterData, initArresterData);
      dispatch(setInitialGeneralData({general_inputs:input?.general_inputs, sipl_and_lipl_inputs:input?.sipl_and_lipl_inputs,currentSharingParam: currentSharingFilterData, selectedArresterTableRecord : responseData.in_jsonb?.Arrester_Table?.value?.value, inputMetaData: responseData?.in_metadata, initInputData: JSON.parse(JSON.stringify(responseData.in_jsonb))}));
      dispatch(updateCurrentStatus(current_status));
      dispatch(setCurrentSharingParams(currentSharingFilterData));
    }

    if (
      !validateVectorGenerator({...responseData?.in_metadata}) &&
      responseData?.is_vector_validation === true &&
      Object.keys(responseData?.in_metadata?.vectorGeneratorSource?.[DEFAULTVECTORTABNAME] || {})?.length > 0 &&
      responseData?.current_status !== taskExecutionStatus.Success &&
      responseData?.current_status !== taskExecutionStatus.Failed) {
      let vectorGeneratorSourceCopy = JSON.parse(JSON.stringify(responseData?.in_metadata?.vectorGeneratorSource?.[DEFAULTVECTORTABNAME]));
      Object.keys(vectorGeneratorSourceCopy).forEach((key) => {
        const parameterValues = vectorGeneratorSourceCopy[key]?.values;
        vectorGeneratorSourceCopy[key].values = resolveParamValues(parameterValues,responseData?.in_metadata.aliases).map((value) => ((value === EMPTY_VAL || value === null)? EMPTY_VAL : value));
      });;
      const generatedVectorValues = getParameterVectors(vectorGeneratorSourceCopy)
      generatedVectorValues.forEach((key)=>(
        input[vectorGeneratorSourceCopy[key.parameterName].group][vectorGeneratorSourceCopy[key.parameterName].parameter].value.value = key.parameterVectorValue
      ))
      dispatch(updateSelectedNodeInputDetails({...input}));
      dispatch(setTempInputMetaData({aliases:{...responseData?.in_metadata}}));
    }
    setModelData(JSON.parse(JSON.stringify({ "input": input, "output": output })));
    setInputMetaData(
      {
        aliases: {},
        vectorGeneratorSource: {
          [DEFAULTVECTORTABNAME]: {},
        },
        formulas: {
          variables: [],
          SIPL: {},
          LIPL: {},
        },
      }
    );
    setShowError(false);
    setExecutionStatus(responseData?.current_status);
    setPreveseResponceData(responseData?.prev_execution_out_jsonb)
    setShowOutputToggle((responseData?.current_status === taskExecutionStatus.New && responseData?.prev_execution_status === taskExecutionStatus.Success) || (responseData?.current_status === taskExecutionStatus.Draft && responseData?.prev_execution_status === taskExecutionStatus.Success));
  }

  useEffect(() => {
    if (props.node) {
      setDisplayPanel(true);
    } else {
      setDisplayPanel(false);
    }
  }, [props]);

  /**
   * 
   * @param {*} event 
   * Click event to handle expand collapse the config panel
   */
  const handleExpandPanel = (event) => {
    setPanelToggle(event);
  }

  const handleVectorResults = (vectorGeneratorSource, metaData) => {
    let newinitValues = JSON.parse(JSON.stringify(initValues));
    Object.entries(newinitValues).forEach(([paramKey, param]) => {
      if (param.isVectorGenerated) {
        newinitValues[paramKey].isVectorGenerated = false;
        newinitValues[paramKey].isBinding = false;
        newinitValues[paramKey].value = '';
      }
    });
    newinitValues = updateParameterValues(JSON.parse(JSON.stringify({ ...NodeInput?.Input_jsonb })), newinitValues, vectorGeneratorSource)
    dispatch(updateVectorDetailsInInput({ initValues: newinitValues, inputMetaData: metaData }))
  }
  /**
     * To Open the MinMax Dialog on Add Parameters click
  */
  const onAddParameterClick = () => {
    if (!props.saveButton) {
      handleSaveConfirmation();
    }
    else {
      setOpenMinMaxDialog(true);
    }
  }

  const onGenerateTableClick = () => {
    workSpaceSliceInfo.saveEdgesInStorage()
    if (!props.saveButton) {
      handleSaveConfirmation();
    }
    else {
      setShowArresterTable(true);
    }
  }

  const handleSaveConfirmation = () => {
    props.handleSaveClick();
    if(arresterTaskIdExists(props?.node?.data?.study_resource_group_id)){
      setShowArresterTable(true);
    }else{
      setOpenMinMaxDialog(true);
    }
  }


  /**
     * To Close the MinMax Dialog
  */
  const closeMinMaxDialog = () => {
    setOpenMinMaxDialog(false);
  }
  /**
   * Click event to handle to start the calculating
   */
  const handleCalculate = () => {
    setCalutating(true);
    setTimeout(() => {
      setCalutating(false);
    }, 10000)
  }

  /**
   * Click event to handle cancel the calculate function
   */
  const handleCancelCalculate = () => {
    setCalutating(false);
  }

  /**
   * 
   * @param {*} event 
   * Event to display the node information on mouse over
   */
  const handleClickInfoEnter = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen(true);
  };

  /**
   * 
   * @param {*} event 
   * Event to hide the node information on mouse exit
   */
  const handleClickInfoLeave = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen(false);
  };

  const checkIsValid = async() => {
    let aliasError = await props.isAliasNameUnique();
    if(!validateVectorGeneratorFlag){
      dispatch(initiateCalculation(aliasError));
    }
    return false;
  }

  const handlePanelClose = () => {
    if (props.isDirty === true && !outdatedPopup) {
      props.handleConfirmationModal();
      setDisplayPanel(true);
    }
    else {
      setDisplayPanel(false);
      setPanelToggle(false);
      props.setPanel(false);
      props.setSearchParams({})
      props.unSelectNode();
    }
    removeAllSelection()
  }

  const handleShowHideVectorGenerator = (showVectorGeneratorBindingPopUp) => {
    if (showVectorGeneratorBindingPopUp) {
      workSpaceSliceInfo.saveEdgesInStorage()
      dispatch(showVectorGenerator());
    } else {
      dispatch(hideVectorGenerator());
    }
  }

  const handleDraftBtnClick = () => {
    setConfirmationDialog(true);
  }

  const handleDiscardDraft = () => {
    dispatch(setonClickDiscardButton(true));
    //discard all edges of the target node
    setTimeout(() => {
      setIsLoading(true);
      setIsFormulaError(0);
      discardDraftChanges({
        variables: {
          "workspace_id": workSpaceSliceInfo?.workSpaceId,
          "task_instance_id": props.taskInstanceId,
          "client_updated_at": props.updatedAt
        }
      }).then((res) => {
        if(res?.data?.get_task_instance_data[0]?.is_outdated){
          displayErrorSnackBar(t("failedDiscardDraftMessage"));
        }else{
          let initialEdges = workSpaceSliceInfo?.getInitialEdges?.length;
          workSpaceSliceInfo.discardDraftFunction()
          const aliasesData = res?.data?.get_task_instance_data[0]?.in_metadata?.aliases;
          let allAliasesData = Object.values(aliasesData || {});
          let allSourceNodeIdArray = []
          let allNodes = props.reactFlowInstance.getNodes()
          let foundNodes = []
          props.setUpdatedAt((prevState) => prevState = res?.data?.get_task_instance_data[0]?.updated_at);
          handlePanelResponseData(res, null);
          allAliasesData?.map((data) => (
            allSourceNodeIdArray?.push(data.sourceNodeId)
          ))
          allNodes?.map((data)=> {
            allSourceNodeIdArray.forEach((id) => {
              if(data.id == id){
                foundNodes.push(data)
              }
            })
          })
          if(foundNodes.length!==0)
            workSpaceSliceInfo.createEdgesFunction(foundNodes)
          let currEdges = props.reactFlowInstance.getEdges();
          setIsLoading(false);
          dispatch(setonClickDiscardButton(false));
          displaySuccessSnackBar(t("DiscardDraftMsg"));
          enableOrDisableParameters(res.data.get_task_instance_data[0]);
          if(initialEdges !== currEdges.length)
            dispatch(setWorkSpaceStatus(false));
          else if(foundNodes.length !== 0 && (initialEdges === currEdges.length))
            dispatch(setWorkSpaceStatus(false));
      }
      })
      props.setIsDirty(false);
      setIsDiscard(true);
    }, 1000)
  }
  const handleCreepageVoltageSLD = () => {
    setCreepageVoltageSLD(true);
  };
  const handleCloseCreepageVoltageSLD = () => {
    setCreepageVoltageSLD(false);
  };

  const handleArresterTableDialog = () => {
   if(arresterError){
      dispatch(setToggleTableArresterWindow(false));
      setShowArresterTable(true);
    } else {
       generateArresterData(general_inputs, inputMetaDataDetails?.aliases, sipl_and_lipl_inputs);
      dispatch(setToggleTableArresterWindow(true));
      setShowArresterTable(true);
    }
  }

  /**
   * Toggle arrester dialog window
   */
  const handleArresterTableDialogPopup = () => {
    setShowArresterTable(false);
  }

  const handleFormulaDialogResults=(formulaExpressions,  formulaVariables, aliasesData)=>{
    dispatch(updateFormulaVariablesInControlPanel({formulaExpressions, formulaVariables, aliasesData}))
  }
  
  const displayFormulaDialogWindow = () => {
    setFormulaButtonClicked(true);
    if(!workSpaceSliceInfo.isWorkSpaceSavedOrNot){
      props.handleSaveClick();
    }
  }

  const hasFormulaErrors = (inputMetaDataDetails) => {
    return (
        (inputMetaDataDetails?.formulas?.[LIPL]?.errors !== undefined &&
        !(inputMetaDataDetails?.formulas?.[LIPL]?.errors === EMPTY_VALUE ||
        inputMetaDataDetails?.formulas?.[LIPL]?.errors === NULL_BINDING ||
        inputMetaDataDetails?.formulas?.[LIPL]?.errors === null))||
        (inputMetaDataDetails?.formulas?.[SIPL]?.errors !== undefined &&
        !(inputMetaDataDetails?.formulas?.[SIPL]?.errors === EMPTY_VALUE ||
        inputMetaDataDetails?.formulas?.[SIPL]?.errors === NULL_BINDING ||
        inputMetaDataDetails?.formulas?.[SIPL]?.errors === null))
    );
  };

  return {
    isViewerRole,
    validateVectorGeneratorFlag,
    boundValue,
    setboundValue,
    setModelData,
    handleCloseCreepageVoltageSLD, handleCreepageVoltageSLD, creepageVoltageSLD, handleDiscardDraft, openConfirmationDialog, setConfirmationDialog, handleDraftBtnClick, handleVectorResults, modelData, anchorEl, open, panelToggle, calutating, displayPanel,
    handlePanelClose, handleExpandPanel, handleClickInfoEnter, handleClickInfoLeave, handleCalculate,
    handleCancelCalculate, loadingInOut, loadingOut, executionStatus, checkIsValid, checkError,
    showError, setShowError, errorCounter, setErrorCounter, triggerCalulate, setTriggerCalulate, isVectorValidationRequired, showHideVectorGenerator, handleShowHideVectorGenerator, inputMetaData, setInputMetaData, newCalculateButtonVisible,
    setNewCalculateButtonVisible, handlePanelResponseData, isLoading, setIsLoading, onAddParameterClick, openMinMaxDialog, closeMinMaxDialog, handleSaveConfirmation, openSaveConfirmation, setSaveConfirmation,
    showOutputToggle, preveseResponceData, handleApiResponse, setIsMMTSubmit, isMMTSubmit, outputToggle, setOutputToggle, outputUpdate, setOutputUpdate, setShowOutputToggle, showFormulaDialog, setShowFormulaDialog, showArresterTable, setShowArresterTable, handleArresterTableDialogPopup, handleFormulaDialogResults, isOtherEquipmentsOrPhVoltageTask, formulaExpressions, showFormulaIcon, displayFormulaDialogWindow, requiredVariableDetails,nodeStatus,onGenerateTableClick,handleArresterTableDialog,
    workSpaceDetails, selectedTaskNodeDetails,loading,
    isInputsHasAnyValidationErrors, selectedNodeResponse, outputToggleValue, isFormulaError, isFormulaGenerated,
    inputMetaDataDetails, hasFormulaErrors, setIsDiscard
  };
};

export default useComputingTaskControlPanel;
