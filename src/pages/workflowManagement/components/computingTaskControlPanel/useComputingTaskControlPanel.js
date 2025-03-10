import { useEffect, useState, useCallback, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from 'react-i18next';
import { useMsal } from "@azure/msal-react";
import { useSearchParams } from 'react-router-dom';
import { useLazyQuery, useMutation, useApolloClient } from "@apollo/client";

import { GET_TASK_DETAILS, GET_TASK_DETAILS_OUTPUT } from "@core/services/dataService/workSpace/queries";
import { taskExecutionStatus } from "@core/enums";
import { validateVectorGenerator, updateParameterValues, getModifiedMetaData } from '../vectorGenerator/vectorGeneratorUtil';
import { DISCARD_DRAFT_CHANGES } from "@core/services/dataService/workSpace/mutations";
import { SIPL, LIPL, NULL_BINDING, SINGLE_SPACE, UNDER_SCORE, DEFAULTVECTORTABNAME, EMPTY_VALUE, ID, CONTEXT_CLICKED_FLAG } from "@core/constants";
import { setToggleTableArresterWindow } from "./ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import useSnackBarService from "@core/utilities/useSnackBarService";
import useConfirmationService from "@core/utilities/useConfirmationService";
import useGenerateArresterData from "@core/utilities/arresterTableUtilities";
import { displayFormulaIcon, setonClickDiscardButton, setWorkspaceUpdatedAt } from "@pages/workflowManagement/workspaceManagementSlice";
import { hideVectorGenerator, showVectorGenerator, updateFormulaVariablesInControlPanel, resetSelectedNode, updateVectorDetailsInInput, initiateCalculation, controlPanelClose, setSelectedNodeDetails, setPossibleSources, updateNodeStatusObject, updateNodeDeletedSourcesMap } from "@pages/workflowManagement/components/store/workspaceSlice";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { formulaEvaluationWrapperRequest } from "@core/services/executionService/formulaEvaluationRequest";
import { displayAutoBind } from '@components/dataModel/autoBind/store/autoBindSlice';
import { setTaskComponentName } from "@components/HistoryDialog/store/projectHistorySlice";
import { enableOrDisableParameters, generateQuery, removeAllSelection } from "../store/store.utils";
import gql from "graphql-tag"
import metaDataService from "@core/utilities/metaDataService";
import useDataProcessing from "../../../../customHooks/useDataProcessing";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import useReCalculate from "@customHooks/useReCalculate";
import { requestAction } from "@core/utilities/blockableActions/blockableActionsService";
import { setControlPanelDirty } from "../store/workspaceSlice";
import useNodeIconSvg from "@customHooks/useNodeIconSvg";

const useComputingTaskControlPanel = (props) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const apolloClient = useApolloClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const taskInstanceId = searchParams?.get(ID);
  const { displayDefaultConfirmation } = useConfirmationService();
  const { handlePanelResponseData } = useDataProcessing();
  const [discardDraftChanges] = useMutation(DISCARD_DRAFT_CHANGES);
  const [getTaskDetails, { loading: loadingInOut }] = useLazyQuery(GET_TASK_DETAILS, { fetchPolicy: 'no-cache' });
  const [getTaskDetailsOut, { loading: loadingOut }] = useLazyQuery(GET_TASK_DETAILS_OUTPUT, { fetchPolicy: 'no-cache' });

  const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);

  const getNodes = useSelector((workspaceManagementSlice)=> workspaceManagementSlice.workSpaceSaveInfo.reactFlowInstance.getNodes);

  const updatedAt = useSelector((store) => store.workSpaceSaveInfo.workspaceUpdatedAt);
  const { isCanvasLocked } = useCanvasLocked();
  const additionalConfigurationDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);
  const prevStatusRef = useRef(nodeStatus);    //Storing the initial state of the selected node
  const inputMetaDataDetails = useSelector((store) => store.workspaceStore.canvas.selectedNode?.InputMetadata);

  const isInputsHasAnyValidationErrors = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.isInputsHasAnyValidationErrors);
  const ucValue = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.initInputValues?.Uc?.value);
  const ccovValue = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.initInputValues?.CCOV?.value);
  const ucBinding = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.initInputValues?.Uc?.isBinding);
  const ccovBinding = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.initInputValues?.CCOV?.isBinding);
  const dcovBinding = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.initInputValues?.DCOV?.isBinding);
  const dcovValue = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.initInputValues?.DCOV?.value);
  const inputJsonb = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const general_inputs = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb?.general_inputs);
  const sipl_and_lipl_inputs = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb?.sipl_and_lipl_inputs);
  const initValues = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initInputValues);
  const { resolve } = metaDataService(inputMetaDataDetails);

  const label = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.label);
  const taskId = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.taskId);
  const taskName = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.taskName);
  const nodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails);
  
  const showHideVectorGenerator = useSelector((state) => state.workspaceStore.showVectorGenerator);
  const arresterError = useSelector((state) => state.workspaceStore.arresterError);
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const isRecalculationNeeded = useSelector((state) => state.workspaceStore.canvas.selectedNode.recalculationNeeded)
  const controlPanelData = useSelector((appstore) => appstore.arresterTableStore.controlPanelData);
  const currentStatus = useSelector((store) => store.arresterTableStore.currentStatus);

  const { loading, generateArresterData } = useGenerateArresterData();
  const initialData = { "input": {}, "output": {} };
  const isFormulaGenerated = initValues?.LIPL?.isFormulaGenerated || initValues?.SIPL?.isFormulaGenerated;
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const { instance } = useMsal();
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [, setIsDiscard] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formulaEvaluationLoading, setFormulaEvaluationLoading] = useState(nodeDetails?.data?.additional_configuration?.isFormulasRequired);
  const formulaEvaluationLoadingRef = useRef(false);
  const [panelToggle, setPanelToggle] = useState(false);
  const [inputMetaData, setInputMetaData] = useState({});
  const [outputToggle, setOutputToggle] = useState(false);
  const [modelData, setModelData] = useState(initialData);
  const [openMinMaxDialog, setOpenMinMaxDialog] = useState(false);
  const [showArresterTable, setShowArresterTable] = useState(false);
  const [showFormulaDialog, setShowFormulaDialog] = useState(false);
  const [creepageVoltageSLD, setCreepageVoltageSLD] = useState(false);
  const [formulaButtonClicked,setFormulaButtonClicked] = useState(false);
  const [newCalculateButtonVisible, setNewCalculateButtonVisible] = useState(false);
  const [inputSearchText, setInputSearchText] = useState("");
  const [taskDescription, setTaskDescription] = useState("");

  const taskDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.taskDetails);
  const isDecommissioned = useSelector((state) => state.workspaceStore.canvas.selectedNode.taskDetails?.is_decommisioned ?? false);
  const isVectorValidationRequired = useSelector((state) => state.workspaceStore.canvas.selectedNode?.isVectorValidationRequired ?? false);
  const isArresterTask = useSelector((state) => !!state.workspaceStore.canvas.selectedNode.additional_configuration?.arresterConfiguration);
  const latestVersionAvailable = useSelector((state) => state.workspaceStore.canvas.selectedNode.latestVersionAvailable);
  const isTaskUpgradeNotAllowed = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration?.isTaskUpgradeNotAllowed)
  const getArresterAliasNames = gql`
        query getArresterAliasNames {
          ${generateQuery(taskInstanceId, getNodes(),currentWorkSpaceId)}
        }`;

  const [arresterAliasName] = useLazyQuery(getArresterAliasNames, { fetchPolicy: 'no-cache' });
  const {initiateRecalculation} = useReCalculate(props?.updatedTime);
  const taskIconName = useNodeIconSvg(taskId);

  const isAliasNameUnique = async () => {
      if (isArresterTask) {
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
    return () => {
      if(nodeStatus === taskExecutionStatus.New && isArresterTask) {
        dispatch(updateNodeStatusObject({ id: taskInstanceId, status: taskExecutionStatus.PreparationNeeded}))
      }
    }
  },[]);

  useEffect(()=>{
    if(formulaButtonClicked){
      setFormulaButtonClicked(false);
      let requiredDetails = {};
      getNodes()?.forEach((node) => {
        if (additionalConfigurationDetails?.taskParamsRequiredForFormulaBinding) {
          const [value1,value2,...rest] = node && taskName.split(SINGLE_SPACE)
          const taskNameDisplay = additionalConfigurationDetails?.taskParamsRequiredForFormulaBinding ? `${value1}_${value2}` : taskName.replaceAll(SINGLE_SPACE, UNDER_SCORE)
          requiredDetails[taskNameDisplay] = requiredDetails[taskNameDisplay] ? [{...node},...requiredDetails[taskNameDisplay]] : [{...node}]
        }
      });
      setShowFormulaDialog(true)
    }
  },[formulaButtonClicked]);

  useEffect(() => {
    if (controlPanelData) {
      setModelData(JSON.parse(JSON.stringify(controlPanelData)));
    }
  }, [currentStatus, controlPanelData]);

  useEffect(() => {
    if(taskInstanceId == parseInt(taskInstanceId)){
      getTaskDetailsInOut();
      dispatch(setTaskComponentName(""));
    }
    return () => {
    }
  }, [currentWorkSpaceId, taskInstanceId]);

  const getTaskData = async ()=>{
    await getTaskDetails({
      variables: {
          "workspace_id": currentWorkSpaceId,
          "task_instance_id": taskInstanceId,
          "task_id": taskId
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
       setTaskDescription(res?.data?.get_task_instance_data?.[0]?.task?.description)
       const updatedData = handlePanelResponseData(res?.data, null);
       setInputMetaData(Object.keys(updatedData?.in_metadata ?? {}).length ? updatedData?.in_metadata : initialInputMetaData);
       dispatch(setPossibleSources(res?.data?.possible_sources));
       res?.data?.deleted_sources?.forEach((node) => {
        dispatch(updateNodeDeletedSourcesMap(node));
       });
       if(sessionStorage.getItem(CONTEXT_CLICKED_FLAG)) {
        dispatch(initiateCalculation({aliasError: false, triggerCalculate: false, setSearchParams: false}))
       }
    }).catch((err) => {
      setModelData(initialData);
    });
  }

  /**
   * Get Task Details for initial and well when status is success
   *
   */
  const getTaskDetailsInOut = async () => {
    // don't want to invooke double API calls just because some useEffect ran multiple times
    // the query library will take care of duplicate calls on its own, we need to ensure the utility service API call is not called twice
    if (formulaEvaluationLoadingRef.current) { return; }

    setModelData(initialData);
    dispatch(resetSelectedNode());
    if(nodeDetails?.data?.additional_configuration?.isFormulasRequired){
      setFormulaEvaluationLoading(true);
      formulaEvaluationLoadingRef.current = true;
      await getToken(instance, utilityServiceApiRequest).then((data) => {
      const token = data?.accessToken;
      const payload = {
        "workspaceId": parseInt(currentWorkSpaceId),
        "taskInstanceId": parseInt(taskInstanceId)
      }
      const res = formulaEvaluationWrapperRequest(token, payload);
      res.then(()=>{
        setFormulaEvaluationLoading(false);
        formulaEvaluationLoadingRef.current = false;
        getTaskData();
      })
    });
    }else{
      getTaskData();
    }
  }

  /**
   * Get Task Details for initial and well when status is success
   *
   */
  const getTaskDetailsOutput = (input) => {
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
      const updatedData = handlePanelResponseData(res?.data, input);
      setInputMetaData(Object.keys(updatedData?.in_metadata ?? {}).length ? updatedData?.in_metadata : initialInputMetaData);
    }).catch((err) => {
      setModelData(initialData);
    });
  }

  //Below condition to get the output data when nodeStatus is Success or Failed
  if (nodeStatus !== prevStatusRef.current) {
    if (nodeStatus === taskExecutionStatus.Success || nodeStatus === taskExecutionStatus.Failed) {
      getTaskDetailsOutput(modelData.input);
    }
    prevStatusRef.current = nodeStatus;
  }

  /**
   *
   * @param {*} res
   * Handling the response for input and output seperate API calls  update
   */

  const handleApiResponse = (res) => {
    const updatedData = handlePanelResponseData(res?.data, null);
    setInputMetaData(Object.keys(updatedData?.in_metadata ?? {}).length ? updatedData?.in_metadata : initialInputMetaData);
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
    let updatedMetaData = getModifiedMetaData(newinitValues, metaData, vectorGeneratorSource);
    Object.entries(newinitValues).forEach(([paramKey, param]) => {
      if (param.isVectorGenerated) {
        newinitValues[paramKey].isVectorGenerated = false;
        newinitValues[paramKey].isBinding = false;
        newinitValues[paramKey].value = '';
      }
    });
    newinitValues = updateParameterValues(JSON.parse(JSON.stringify({ ...inputJsonb })), newinitValues, vectorGeneratorSource)
    dispatch(updateVectorDetailsInInput({ initValues: newinitValues, inputMetaData: updatedMetaData }))
  }
  /**
     * To Open the MinMax Dialog on Add Parameter or Edit Parameter button click
  */
  const onAddParameterClick = () => {
    if (isDecommissioned) {
      return displayErrorSnackBar(t("SnackBar.DecommissionedErrorMsg"));
    }

    setOpenMinMaxDialog(true);
  }

  const onGenerateTableClick = () => {
    setShowArresterTable(true);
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

  const checkIsValid = async(triggerCalculate) => {
    let aliasError = await isAliasNameUnique();
    dispatch(initiateCalculation({aliasError: aliasError, triggerCalculate: triggerCalculate, setSearchParams: false}));
    return false;
  }

  const handlePanelClose = () => {
    removeAllSelection();
    requestAction(() => {
      setPanelToggle(false);
      setSearchParams({});
      dispatch(controlPanelClose());
      dispatch(setSelectedNodeDetails({}));
    });
  }

  const handleShowHideVectorGenerator = (showVectorGeneratorBindingPopUp) => {
    if (showVectorGeneratorBindingPopUp) {
      dispatch(showVectorGenerator());
    } else {
      dispatch(hideVectorGenerator());
    }
  }

  const onDiscardDraftClick = () => {
    displayDefaultConfirmation({ message: "ControlPanel.DiscardDraftWarningMsg", onSubmitCallBackFn: handleDiscardDraft });
  }

  const handleDiscardDraft = () => {
    dispatch(setonClickDiscardButton(true));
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
          displayErrorSnackBar(t("SnackBar.failedDiscardDraftMessage"));
        }else{
          const aliasesData = res?.data?.get_task_instance_data[0]?.in_metadata?.aliases;
          let allAliasesData = Object.values(aliasesData || {});
          let allSourceNodeIdArray = []
          let foundNodes = []
          dispatch(setWorkspaceUpdatedAt(res?.data?.get_task_instance_data[0]?.updated_at));
          const updatedData = handlePanelResponseData(res?.data, null);
          setInputMetaData(Object.keys(updatedData?.in_metadata ?? {}).length ? updatedData?.in_metadata : initialInputMetaData);
          allAliasesData?.map((data) => (
            allSourceNodeIdArray?.push(data.sourceNodeId)
          ))
          setIsLoading(false);
          getNodes()?.map((data)=> {
            allSourceNodeIdArray.forEach((id) => {
              if(data.id == id){
                foundNodes.push(data)
              }
            })
          })
          if(foundNodes.length!==0)
          dispatch(setonClickDiscardButton(false));
          displaySuccessSnackBar(t("SnackBar.DiscardDraftMsg"));
          enableOrDisableParameters(res.data.get_task_instance_data[0]);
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
    if (arresterError) {
      dispatch(setToggleTableArresterWindow(false));
      setShowArresterTable(true);
    } else if (checkIsNullBindingOrEmptyValue()) {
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

  function checkIsNullBindingOrEmptyValue(){
    const UcresolvedVal = resolve(ucValue);

    const ccovResolvedValue = resolve(ccovValue);

    const dcovResolvedValue = resolve(dcovValue);
    return (ucValue === EMPTY_VALUE || ccovValue === EMPTY_VALUE || dcovValue === EMPTY_VALUE ||
    (ucBinding && (UcresolvedVal === null || UcresolvedVal === EMPTY_VALUE)) ||
    (ccovBinding && (ccovResolvedValue === null || ccovResolvedValue === EMPTY_VALUE)) ||
    (dcovBinding && (dcovResolvedValue === null || dcovResolvedValue === EMPTY_VALUE)));
  }

  const handleFormulaDialogResults=(formulaExpressions,  formulaVariables, aliasesData)=>{
    dispatch(updateFormulaVariablesInControlPanel({formulaExpressions, formulaVariables, aliasesData}))
  }

  const displayFormulaDialogWindow = useCallback(() => {
    setFormulaButtonClicked(true);
  }, []);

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

  // cleanup
  useEffect(() => {
    return () => {
      dispatch(setControlPanelDirty(false));
      // Clear the apollo client cahce of the node selector dropdown options results, 
      // so that next time the control panel opens, it doesn't use the cache and uses fresh results from server.
      // while this control panel is open, the cache is valid, but becomes invalid as soon as it closes
      // TO-DO this feels too hard coded, find a way for child components to register stuff that they want to clear from cache when parent unmounts
      apolloClient.cache.evict({ fieldName: 'fn_get_node_selector_binding_options' });
      apolloClient.cache.gc(); 
    }
  }, []);

  return {
    isPublished,
    validateVectorGeneratorFlag,
    setModelData,
    handleCloseCreepageVoltageSLD, handleCreepageVoltageSLD, creepageVoltageSLD, onDiscardDraftClick, handleVectorResults, modelData, anchorEl, open, panelToggle, 
    handlePanelClose, handleExpandPanel, handleClickInfoEnter, handleClickInfoLeave,
    loadingInOut, loadingOut, checkIsValid, formulaEvaluationLoading,
    isVectorValidationRequired, showHideVectorGenerator, handleShowHideVectorGenerator, inputMetaData, setInputMetaData, newCalculateButtonVisible,
    setNewCalculateButtonVisible, isLoading, setIsLoading, onAddParameterClick, openMinMaxDialog, closeMinMaxDialog,
    handleApiResponse, outputToggle, setOutputToggle, showFormulaDialog, setShowFormulaDialog, showArresterTable, handleArresterTableDialogPopup, handleFormulaDialogResults, displayFormulaDialogWindow, nodeStatus, onGenerateTableClick,handleArresterTableDialog,
    loading,
    isInputsHasAnyValidationErrors, isFormulaGenerated,
    inputMetaDataDetails, hasFormulaErrors, setIsDiscard, autoBindClickHandler, taskDetails,
    taskId,
    taskName,
    label,
    taskInstanceId,
    isCanvasLocked,
    additionalConfigurationDetails,
    inputSearchText,
    setInputSearchText,
    isRecalculationNeeded,
    initiateRecalculation,
    taskDescription,
    latestVersionAvailable,
    isTaskUpgradeNotAllowed,
    taskIconName
  };
};

export default useComputingTaskControlPanel;
