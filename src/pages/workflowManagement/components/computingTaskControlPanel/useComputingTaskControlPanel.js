import { useEffect, useState, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from 'react-i18next';
import { useMsal } from "@azure/msal-react";
import { useSearchParams } from 'react-router-dom';
import { useLazyQuery, useMutation, useSubscription } from "@apollo/client";

import { GET_TASK_DETAILS, GET_TASK_DETAILS_OUTPUT } from "@core/services/dataService/workSpace/queries";
import { GET_NODE_STATUS_ID } from "@core/services/dataService/workSpace/subscription.js";
import { taskExecutionStatus, projectStatus } from "@core/enums";
import { validateVectorGenerator, getParameterVectors, resolveParamValues, updateParameterValues, resolveAliases } from '../vectorGenerator/vectorGeneratorUtil';
import { DISCARD_DRAFT_CHANGES } from "@core/services/dataService/workSpace/mutations";
import { SIPL, LIPL, OTHER_EQUIPMENTS_PH_PH_GROUP_IDS, NULL_BINDING, EMPTY_VAL, AC_DC_ARRESTER_AND_MCP_CREEPAGE_GROUP_IDS, AC_DC_ARRESTOR_GROUP_IDS, SINGLE_SPACE, UNDER_SCORE, DEFAULTVECTORTABNAME, MODEL_KEYS, GUIUNIT, isenabled, isrequired, EMPTY_VALUE, options, NODE_TASK, MINMAXTOLERANCES, ID, AC_DC_ARRESTOR_TASKIDS, SELECTED_VERSION,
  NO_STORAGE_VERSION } from "@core/constants";
import { setCurrentSharingParams, setInitialGeneralData, setTempInputMetaData, updateControlPanelData, updateCurrentStatus ,setToggleTableArresterWindow, setInitArresterInputData } from "./ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { setPropValue } from "@core/utilities/dataModelUtilities";
import useSnackBarService from "@core/utilities/useSnackBarService";
import useConfirmationService from "@core/utilities/useConfirmationService";
import useGenerateArresterData, { arresterTaskIdExists, getFilterdData } from "@core/utilities/arresterTableUtilities";
import { displayFormulaIcon, setWorkSpaceStatus, setonClickDiscardButton, setWorkspaceUpdatedAt, setProjectIconClick } from "@pages/workflowManagement/workspaceManagementSlice";
import { hideVectorGenerator, showVectorGenerator, updateSelectedNodeInputDetails, updateTaskDetails, updateFormulaVariablesInControlPanel, resetSelectedNode, updateVectorDetailsInInput, initiateCalculation, setControlPanelDirty } from "@pages/workflowManagement/components/store/workspaceSlice";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { formulaEvaluationWrapperRequest } from "@core/services/executionService/formulaEvaluationRequest";
import { displayAutoBind } from '@components/dataModel/autoBind/store/autoBindSlice';
import { generateQuery, removeAllSelection, resolveInput, updateValue } from "../store/store.utils";
import { closeControlPanel } from "@pages/workflowManagement/components/computingTaskControlPanel/store/controlPanelSlice";
import jsonLogic from "json-logic-js-enhanced";
import { createSelector } from "@reduxjs/toolkit";
import gql from "graphql-tag"

const useComputingTaskControlPanel = (props) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { displayDefaultConfirmation } = useConfirmationService();
  const [searchParams, setSearchParams] = useSearchParams();
  const [discardDraftChanges] = useMutation(DISCARD_DRAFT_CHANGES);
  const [getTaskDetails, { loading: loadingInOut }] = useLazyQuery(GET_TASK_DETAILS, { fetchPolicy: 'no-cache' });
  const [getTaskDetailsOut, { loading: loadingOut }] = useLazyQuery(GET_TASK_DETAILS_OUTPUT, { fetchPolicy: 'no-cache' });
  
  const getInitialEdges = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo?.getInitialEdges);
  const createEdgesFunction = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.createEdgesFunction);
  const discardDraftFunction = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.discardDraftFunction);
  const saveEdgesInStorage = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.saveEdgesInStorage);
  const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);

  const getNodes = useSelector((workspaceManagementSlice)=> workspaceManagementSlice.workSpaceSaveInfo.reactFlowInstance.getNodes);
  const getEdges = useSelector((workspaceManagementSlice)=> workspaceManagementSlice.workSpaceSaveInfo.reactFlowInstance.getEdges);
  const setEdges = useSelector((workspaceManagementSlice)=> workspaceManagementSlice.workSpaceSaveInfo.reactFlowInstance?.setEdges);

  const disableMMntAddParameterBtn = getNodes().length && getNodes().filter(
    (v) => v.type === NODE_TASK && v.data.taskName !== MINMAXTOLERANCES
  );

  const handleSaveFunc = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.handleSaveFunc);
  const saveButton = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.isWorkSpaceSavedOrNot);
  const showFormulaIcon = useSelector((state) => state.workSpaceSaveInfo.showFormulaIcon);
  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
  const updatedAt = useSelector((store) => store.workSpaceSaveInfo.workspaceUpdatedAt);
  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);

  const nodeStatus = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeStatus);
  const outputToggleValue = useSelector((state) => state.workspaceStore.canvas.selectedNode?.OutputToggle);
  const inputMetaDataDetails = useSelector((store) => store.workspaceStore.canvas.selectedNode?.InputMetadata);
  
  const isInputsHasAnyValidationErrors = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.isInputsHasAnyValidationErrors);
  const ucValue = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.initInputValues?.Uc?.value);
  const ccovValue = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.initInputValues?.CCOV?.value);
  const ucBinding = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.initInputValues?.Uc?.isBinding);
  const inputJsonb = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const general_inputs = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb?.general_inputs);
  const sipl_and_lipl_inputs = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb?.sipl_and_lipl_inputs);
  const initValues = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initInputValues);
  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);

  const getNodeDetails = createSelector((state)=> state.workspaceStore.canvas.selectedNode?.nodeDetails,(nodeDetails)=> ({
      label: nodeDetails.data?.label,
      description: nodeDetails.data?.description,
      taskId: nodeDetails.data?.taskId,
      taskName: nodeDetails.data?.taskName,
      copiedFrom: nodeDetails?.data?.copiedFrom,
      studyResourceGroupId: nodeDetails?.data?.study_resource_group_id,
      nodeDetails: nodeDetails
  }));

  const {label, description, taskId, taskName, copiedFrom, studyResourceGroupId, nodeDetails} = useSelector(getNodeDetails);

  const fileCount = useSelector((state) => state.workspaceStore.assetList);
  const showHideVectorGenerator = useSelector((state) => state.workspaceStore.showVectorGenerator);
  const arresterError = useSelector((state) => state.workspaceStore.arresterError);
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const currentProjectStatus = useSelector((state) => state.workspaceStore.selectedProject.projectStatus);

  const controlPanelData = useSelector((appstore) => appstore.arresterTableStore.controlPanelData);
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const formulaExpressions = useSelector((state) => state.formulasStore.expressions);
  const currentStatus = useSelector((store) => store.arresterTableStore.currentStatus);
  const initArresterData = useSelector((store) => store.arresterTableStore.initArresterInputData);
  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
  
  const { loading, generateArresterData } = useGenerateArresterData();
  const initialData = { "input": {}, "output": {} };
  const isOtherEquipmentsOrPhVoltageTask = OTHER_EQUIPMENTS_PH_PH_GROUP_IDS.includes(studyResourceGroupId);
  const isFormulaGenerated = initValues?.LIPL?.isFormulaGenerated || initValues?.SIPL?.isFormulaGenerated;
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const { instance } = useMsal();   
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [, setIsDiscard] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [panelToggle, setPanelToggle] = useState(false);
  const [inputMetaData, setInputMetaData] = useState({});
  const [outputToggle, setOutputToggle] = useState(false);
  const [outputUpdate, setOutputUpdate] = useState(false);
  const [modelData, setModelData] = useState(initialData);
  const [displayPanel, setDisplayPanel] = useState(false);
  const [showOutputToggle, setShowOutputToggle] = useState(false);
  const [openMinMaxDialog, setOpenMinMaxDialog] = useState(false);
  const [showArresterTable, setShowArresterTable] = useState(false);
  const [showFormulaDialog, setShowFormulaDialog] = useState(false);
  const [creepageVoltageSLD, setCreepageVoltageSLD] = useState(false);
  const [formulaButtonClicked,setFormulaButtonClicked] = useState(false);
  const [requiredVariableDetails, setRequiredVariableDetails] = useState({});
  const [newCalculateButtonVisible, setNewCalculateButtonVisible] = useState(false);
  const [isVectorValidationRequired, setIsVectorValidationRequired] = useState(false);
  const [executionStatus, setExecutionStatus] = useState(taskExecutionStatus.NotStarted); 
  const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
  const [versionNum, setVersionNum] = useState(); 

  const taskInstanceId = searchParams?.get(ID);

  const getArresterAliasNames = gql`
        query getArresterAliasNames {
          ${generateQuery(taskId, taskInstanceId, getNodes())}
        }`;

  const [arresterAliasName] = useLazyQuery(getArresterAliasNames, { fetchPolicy: 'no-cache' });

  const isAliasNameUnique = async () => {
      if (AC_DC_ARRESTOR_TASKIDS.includes(taskId)) {
          let aliasNames = [];
          let selectedNodeAliasName = initValues?.AliasName?.value?.toString().toLowerCase().trim();
          aliasNames.push(selectedNodeAliasName);

          const res = await arresterAliasName();
          if (res.data) {
              for (const key in res?.data) {
                  const pkey = res.data[key];
                  let aliasName = pkey[0]?.alias_name;
                  aliasNames.push(aliasName?.toString().toLowerCase().trim());
              }
          }
          if (aliasNames.filter(i => i === selectedNodeAliasName).length > 1)
              return true;
      }
      return false;
  };

  const isArchivedOrPublished = currentProjectStatus === projectStatus.Archived.toUpperCase() || workspaceOutdated === projectStatus.Archived.toUpperCase() || isPublished;
  let currentSharingFilterData = [];  
  let validateVectorGeneratorFlag = validateVectorGenerator(initValues, inputMetaDataDetails);
  const initialInputMetaData =   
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
  
useEffect(()=>{
  dispatch(displayFormulaIcon(false));
},[]);

  useEffect(()=>{
    if(formulaButtonClicked && saveButton){
      setFormulaButtonClicked(false);
      let requiredDetails = {};
      setRequiredVariableDetails({})
      getNodes()?.forEach((node) => {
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
      saveEdgesInStorage()
      setShowFormulaDialog(true)
    }
  },[formulaButtonClicked, saveButton]);

  useEffect(() => {
    setExecutionStatus(currentStatus);
    setModelData(JSON.parse(JSON.stringify(controlPanelData)));
  }, [currentStatus, controlPanelData]);
  
  useEffect(() => {
    if(taskInstanceId == parseInt(taskInstanceId)){
      getTaskDetailsInOut();
    }
    return () => {
    }
  }, [currentWorkSpaceId, taskInstanceId]);

  //rework
  useEffect(() => {
    if (nodeDetails) {
      if(!saveButton){
        handleSaveFunc();
      }
      setDisplayPanel(true);
    } else {
      setDisplayPanel(false);
    }
  }, [nodeDetails]);

  const { data: statusData, loading: statusLoading } = useSubscription(
    GET_NODE_STATUS_ID,
    {
      variables: {
        workspace_id: parseInt(currentWorkSpaceId),
        task_instance_id: parseInt(taskInstanceId)
      },
    }
  );

  useEffect(() => {
    let isCalculatingStatus = nodeStatus === taskExecutionStatus.Calculating;
    if (!statusLoading && statusData && statusData.task_instance_execution !== undefined && statusData.task_instance_execution[0]?.task_instance_id === parseInt(taskInstanceId)) {
      setExecutionStatus(statusData.task_instance_execution[0]?.execution_status);
      if (statusData.task_instance_execution[0]?.execution_status === taskExecutionStatus.Success || statusData.task_instance_execution[0]?.execution_status === taskExecutionStatus.Failed) {
        if (isCalculatingStatus && Object.keys(modelData.input).length !== 0) {
          getTaskDetailsOutput(modelData.input);
        }
      }
    }
  }, [statusData, statusLoading]);

  const getTaskData = async (nodeCopiedFromId)=>{
    await getTaskDetails({
      variables: {
        "objects": {
          "workspace_id": currentWorkSpaceId,
          "task_instance_id": taskInstanceId,
          "task_id": taskId,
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
  const getTaskDetailsInOut = async () => {
    setModelData(initialData);
    dispatch(resetSelectedNode());
    if(isOtherEquipmentsOrPhVoltageTask){
      await getToken(instance, utilityServiceApiRequest).then((data) => {
      const token = data?.accessToken;
      const payload = {
        "workspaceId": parseInt(currentWorkSpaceId),
        "taskInstanceId": parseInt(taskInstanceId)
      }
      const res = formulaEvaluationWrapperRequest(token, payload);
      res.then((data)=>{
        getTaskData(copiedFrom);
      })
    });
    }else{
      getTaskData(copiedFrom);
    }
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
          "workspace_id": currentWorkSpaceId,
          "task_instance_id": taskInstanceId,
          "task_id": taskId,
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
   * Handling the response for input and output seperate API calls  update
   */

  const handleApiResponse = (res) => {
    handlePanelResponseData(res, null);
  }

  const updateControlPanelValues = (resultObject, isInstanceData) => {
    setIsLoading(false);
    const isArresterTaskNode = arresterTaskIdExists(studyResourceGroupId);
    if (isArresterTaskNode) {
      dispatch(updateTaskDetails(resultObject));
      processResponseData(resultObject, isArresterTaskNode, isInstanceData);
    } else {
      processResponseData(resultObject, isArresterTaskNode, isInstanceData);
      dispatch(updateTaskDetails(resultObject));
    }   
  }

  //Refactor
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
                        let isConditionalRenderingRequiredOnDataModel = item?.toLowerCase()?.endsWith(isenabled) || item?.toLowerCase()?.endsWith(isrequired) || item?.toLowerCase()?.endsWith(options);
                        if(isConditionalRenderingRequiredOnDataModel) {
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

  const handlePanelResponseData =  (res, input) => {
    setModelData(initialData);
    setOutputUpdate(false);
    let responseData = null;
    let isInstanceData = false;
    if (res?.data?.get_task_instance_data?.length !== 0 && res?.data?.get_task_instance_data) {
      isInstanceData = true;
      responseData = res?.data?.get_task_instance_data[0];
      setVersionNum(responseData)
       enableOrDisableParameters(res?.data?.get_task_instance_data[0], isInstanceData);
      setInputMetaData(Object.keys(responseData?.in_metadata).length > 0 ? responseData?.in_metadata : initialInputMetaData);
    } else if (!res?.data?.fn_discard_draft && res?.data?.fn_new_calculation && res?.data?.fn_new_calculation?.length !== 0) {
      responseData = res?.data?.fn_new_calculation[0];
      setVersionNum(responseData)
      enableOrDisableParameters(res?.data?.fn_new_calculation[0], isInstanceData);
      setInputMetaData(Object.keys(responseData?.in_metadata).length > 0 ? responseData?.in_metadata : initialInputMetaData);
    } else if (res?.data?.fn_discard_draft && res?.data?.fn_discard_draft?.length !== 0) {
      responseData = res?.data?.fn_discard_draft[0];
      setVersionNum(responseData)
      enableOrDisableParameters(res?.data?.fn_discard_draft[0], isInstanceData);
      setInputMetaData(Object.keys(responseData?.in_metadata).length > 0 ? responseData?.in_metadata : initialInputMetaData);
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

    const unInitializedStates = [
      "Uninitialized",
      "NotSaved",
      "CopiedNotSaved",
      "New",
    ];
    const isUnintialized = unInitializedStates.includes(current_status);

    const currentTaskId = taskId;
    let defaultValues = null;
    let isVector = responseData.is_vector_validation;
    setIsVectorValidationRequired(isVector);
    if (isInstanceData && isUnintialized && responseData.default_value?.[currentTaskId]) {
        defaultValues = responseData?.default_value[currentTaskId];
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
      !validateVectorGenerator(responseData.in_jsonb, {...responseData?.in_metadata}) &&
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
        responseData.in_jsonb[key.parameterKey].value= key.parameterVectorValue
        ))
      dispatch(updateSelectedNodeInputDetails({...input}));
      dispatch(setTempInputMetaData({aliases:{...responseData?.in_metadata}}));
    }
    setModelData(JSON.parse(JSON.stringify({ "input": input, "output": output })));
    setExecutionStatus(responseData?.current_status);
    setShowOutputToggle((responseData?.current_status === taskExecutionStatus.New && responseData?.prev_execution_status === taskExecutionStatus.Success) || (responseData?.current_status === taskExecutionStatus.Draft && responseData?.prev_execution_status === taskExecutionStatus.Success) || (responseData?.current_status === taskExecutionStatus.Cancelled && responseData?.prev_execution_status === taskExecutionStatus.Success) );
  }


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
    newinitValues = updateParameterValues(JSON.parse(JSON.stringify({ ...inputJsonb })), newinitValues, vectorGeneratorSource)
    dispatch(updateVectorDetailsInInput({ initValues: newinitValues, inputMetaData: metaData }))
  }
  /**
     * To Open the MinMax Dialog on Add Parameters click
  */
  const onAddParameterClick = () => {
    if (!saveButton) {
      handleSaveConfirmation();
    }
    else {
      setOpenMinMaxDialog(true);
    }
  }

  const onGenerateTableClick = () => {
    saveEdgesInStorage()
    if (!saveButton) {
      handleSaveConfirmation();
    }
    else {
      setShowArresterTable(true);
    }
  }

  const handleSaveConfirmation = () => {
    handleSaveFunc();
    if(arresterTaskIdExists(studyResourceGroupId)){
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
    let aliasError = await isAliasNameUnique();
    dispatch(initiateCalculation(aliasError));
    return false;
  }

  const undoUnsavedBindingConnections = () => {
    setEdges(getInitialEdges || []);
};

  const clickOkConfirmation = () => {
    sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
    dispatch(setProjectIconClick(false));
    dispatch(setControlPanelDirty(false));
    dispatch(closeControlPanel());
    setSearchParams({});
    setTimeout(() => {
      undoUnsavedBindingConnections();
    }, 100)
  };

  const handlePanelClose = () => {
    if (isDirty === true && !outdatedPopup) {
      displayDefaultConfirmation({ message: "WorkspaceDirtyWarningMsg", onSubmitCallBackFn: clickOkConfirmation });
      setDisplayPanel(true);
    }
    else {
      setDisplayPanel(false);
      setPanelToggle(false);
      dispatch(closeControlPanel());
      setSearchParams({});
    }
    removeAllSelection()
  }

  const handleShowHideVectorGenerator = (showVectorGeneratorBindingPopUp) => {
    if (showVectorGeneratorBindingPopUp) {
      saveEdgesInStorage()
      dispatch(showVectorGenerator());
    } else {
      dispatch(hideVectorGenerator());
    }
  }

  const onDiscardDraftClick = () => {
    displayDefaultConfirmation({ message: "DiscardDraftWarningMsg", onSubmitCallBackFn: handleDiscardDraft });
  }

  const handleDiscardDraft = () => {
    dispatch(setonClickDiscardButton(true));
    //discard all edges of the target node
    setTimeout(() => {
      setIsLoading(true);
      discardDraftChanges({
        variables: {
          "workspace_id": currentWorkSpaceId,
          "task_instance_id": taskInstanceId,
          "client_updated_at": updatedAt
        }
      }).then((res) => {
        if(res?.data?.get_task_instance_data[0]?.is_outdated){
          displayErrorSnackBar(t("failedDiscardDraftMessage"));
        }else{
          let initialEdges = getInitialEdges?.length;
          discardDraftFunction()
          const aliasesData = res?.data?.get_task_instance_data[0]?.in_metadata?.aliases;
          let allAliasesData = Object.values(aliasesData || {});
          let allSourceNodeIdArray = []
          let foundNodes = []
          dispatch(setWorkspaceUpdatedAt(res?.data?.get_task_instance_data[0]?.updated_at));
          handlePanelResponseData(res, null);
          allAliasesData?.map((data) => (
            allSourceNodeIdArray?.push(data.sourceNodeId)
          ))
          getNodes()?.map((data)=> {
            allSourceNodeIdArray.forEach((id) => {
              if(data.id == id){
                foundNodes.push(data)
              }
            })
          })
          if(foundNodes.length!==0)
          createEdgesFunction(foundNodes);
          let currEdges = getEdges();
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
    saveEdgesInStorage();
    const UcOrCCOV = ucValue || ccovValue
    const resolvedVal = resolveAliases(
      UcOrCCOV,
      inputMetaDataDetails,
      "sourceValue"
    );

    if (arresterError) {
      dispatch(setToggleTableArresterWindow(false));
      setShowArresterTable(true);
    } else if (
      ucValue === EMPTY_VALUE ||
      (ucBinding &&
        (resolvedVal=== null) || (resolvedVal=== EMPTY_VALUE)) 
    ) {
      setShowArresterTable(true);
    } else {
      generateArresterData(
        general_inputs,
        inputMetaDataDetails,
        sipl_and_lipl_inputs
      );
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
  
  const displayFormulaDialogWindow = useCallback(() => {
    setFormulaButtonClicked(true);
    if(!saveButton){
      handleSaveFunc();
    }
  },[saveButton])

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

  const autoBindClickHandler = () =>{
    dispatch(displayAutoBind({ includeAutoSaveDraft: true }))
  }

  const closeAsset = () => {
    setIsAssetDialogOpened(false);
  }

  const handleOpenDownloadAsset = () => {
    setIsAssetDialogOpened(true);
  }
  
  return {
    isPublished,
    isViewerRole,
    validateVectorGeneratorFlag,
    setModelData,
    handleCloseCreepageVoltageSLD, handleCreepageVoltageSLD, creepageVoltageSLD, onDiscardDraftClick, handleVectorResults, modelData, anchorEl, open, panelToggle, displayPanel,
    handlePanelClose, handleExpandPanel, handleClickInfoEnter, handleClickInfoLeave,
    loadingInOut, loadingOut, executionStatus, checkIsValid,
    isVectorValidationRequired, showHideVectorGenerator, handleShowHideVectorGenerator, inputMetaData, setInputMetaData, newCalculateButtonVisible,
    setNewCalculateButtonVisible, handlePanelResponseData, isLoading, setIsLoading, onAddParameterClick, openMinMaxDialog, closeMinMaxDialog, handleSaveConfirmation, 
    showOutputToggle, handleApiResponse, outputToggle, setOutputToggle, outputUpdate, setOutputUpdate, setShowOutputToggle, showFormulaDialog, setShowFormulaDialog, showArresterTable, handleArresterTableDialogPopup, handleFormulaDialogResults, isOtherEquipmentsOrPhVoltageTask, formulaExpressions, showFormulaIcon, displayFormulaDialogWindow, requiredVariableDetails,nodeStatus,onGenerateTableClick,handleArresterTableDialog,
    loading,
    isInputsHasAnyValidationErrors, outputToggleValue, isFormulaGenerated,
    inputMetaDataDetails, hasFormulaErrors, setIsDiscard, autoBindClickHandler, versionNum,
    closeAsset,
    isAssetDialogOpened,
    handleOpenDownloadAsset,
    fileCount,
    setSearchParams,
    searchParams,
    taskId,
    isArchivedOrPublished,
    isAggregatorPanelDirty,
    studyResourceGroupId,
    taskName,
    description,
    label,
    disableMMntAddParameterBtn,
    taskInstanceId,
    outdatedPopup,
    isCanvasLocked,
    handleSaveFunc
  };
};

export default useComputingTaskControlPanel;
