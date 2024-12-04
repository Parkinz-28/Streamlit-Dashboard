import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from 'react-i18next';
import { useMsal } from "@azure/msal-react";
import { useSearchParams } from 'react-router-dom';
import { useLazyQuery, useMutation, useSubscription } from "@apollo/client";

import { GET_TASK_DETAILS, GET_TASK_DETAILS_OUTPUT } from "@core/services/dataService/workSpace/queries";
import { GET_NODE_STATUS_ID } from "@core/services/dataService/workSpace/subscription.js";
import { taskExecutionStatus, projectStatus } from "@core/enums";
import { validateVectorGenerator, updateParameterValues, resolveAliases, getModifiedMetaData } from '../vectorGenerator/vectorGeneratorUtil';
import { DISCARD_DRAFT_CHANGES } from "@core/services/dataService/workSpace/mutations";
import { SIPL, LIPL, OTHER_EQUIPMENTS_PH_PH_GROUP_IDS, NULL_BINDING, AC_DC_ARRESTER_AND_MCP_CREEPAGE_GROUP_IDS, AC_DC_ARRESTOR_GROUP_IDS, SINGLE_SPACE, UNDER_SCORE, DEFAULTVECTORTABNAME, EMPTY_VALUE, ID, AC_DC_ARRESTOR_TASKIDS, CONTEXT_CLICKED_FLAG } from "@core/constants";
import { setToggleTableArresterWindow } from "./ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import useSnackBarService from "@core/utilities/useSnackBarService";
import useConfirmationService from "@core/utilities/useConfirmationService";
import useGenerateArresterData, { arresterTaskIdExists } from "@core/utilities/arresterTableUtilities";
import { displayFormulaIcon, setonClickDiscardButton, setWorkspaceUpdatedAt } from "@pages/workflowManagement/workspaceManagementSlice";
import { hideVectorGenerator, showVectorGenerator, updateFormulaVariablesInControlPanel, resetSelectedNode, updateVectorDetailsInInput, initiateCalculation, controlPanelClose, setSelectedNodeDetails, setPossibleSources, updateNodeStatusObject } from "@pages/workflowManagement/components/store/workspaceSlice";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { formulaEvaluationWrapperRequest } from "@core/services/executionService/formulaEvaluationRequest";
import { displayAutoBind } from '@components/dataModel/autoBind/store/autoBindSlice';
import { setTaskComponentName } from "@components/HistoryDialog/store/projectHistorySlice";
import { enableOrDisableParameters, generateQuery, removeAllSelection } from "../store/store.utils";
import { createSelector } from "@reduxjs/toolkit";
import gql from "graphql-tag"
import useDataProcessing from "../../../../customHooks/useDataProcessing";

const useComputingTaskControlPanel = (props) => { 
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const taskInstanceId = searchParams?.get(ID);
  const { displayDefaultConfirmation } = useConfirmationService();
  const { handlePanelResponseData } = useDataProcessing();
  const [discardDraftChanges] = useMutation(DISCARD_DRAFT_CHANGES);
  const [getTaskDetails, { loading: loadingInOut }] = useLazyQuery(GET_TASK_DETAILS, { fetchPolicy: 'no-cache' });
  const [getTaskDetailsOut, { loading: loadingOut }] = useLazyQuery(GET_TASK_DETAILS_OUTPUT, { fetchPolicy: 'no-cache' });
  
  const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);

  const getNodes = useSelector((workspaceManagementSlice)=> workspaceManagementSlice.workSpaceSaveInfo.reactFlowInstance.getNodes);

  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
  const updatedAt = useSelector((store) => store.workSpaceSaveInfo.workspaceUpdatedAt);
  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);
  const additionalConfigurationDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);
  const outputToggleValue = useSelector((state) => state.workspaceStore.canvas.selectedNode?.OutputToggle);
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
  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);

  const getNodeDetails = createSelector((state)=> state.workspaceStore.canvas.selectedNode?.nodeDetails,(nodeDetails)=> ({
      label: nodeDetails.data?.label,
      description: nodeDetails.data?.description,
      taskId: nodeDetails.data?.taskId,
      taskName: nodeDetails.data?.taskName,
      nodeIcons: nodeDetails?.data?.node_icons,
      studyResourceGroupId: nodeDetails?.data?.study_resource_group_id,
      nodeDetails: nodeDetails
  }));

  const {label, description, taskId, taskName, nodeIcons, studyResourceGroupId, nodeDetails} = useSelector(getNodeDetails);
  const fileCount = useSelector((state) => state.workspaceStore.assetList);
  const showHideVectorGenerator = useSelector((state) => state.workspaceStore.showVectorGenerator);
  const arresterError = useSelector((state) => state.workspaceStore.arresterError);
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const currentProjectStatus = useSelector((state) => state.workspaceStore.selectedProject.projectStatus);

  const controlPanelData = useSelector((appstore) => appstore.arresterTableStore.controlPanelData);
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const currentStatus = useSelector((store) => store.arresterTableStore.currentStatus);
  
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
  const [executionStatus, setExecutionStatus] = useState(taskExecutionStatus.NotStarted); 
  const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
  const versionNum = useSelector((state) => state.workspaceStore.canvas.selectedNode.versionDetails);
  const isDecommissioned = useSelector((state) => state.workspaceStore.canvas.selectedNode.versionDetails?.is_decommisioned ?? false);

  const isVectorValidationRequired = useSelector((state) => state.workspaceStore.canvas.selectedNode.isVectorValidationRequired)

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
      if(nodeStatus === taskExecutionStatus.New && arresterTaskIdExists(studyResourceGroupId)) {
        dispatch(updateNodeStatusObject({ id: taskInstanceId, status: taskExecutionStatus.PreparationNeeded}))
      }
    }
  },[]);

  useEffect(()=>{
    if(formulaButtonClicked){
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
      setShowFormulaDialog(true)
    }
  },[formulaButtonClicked]);

  useEffect(() => {
    setExecutionStatus(currentStatus);
    setModelData(JSON.parse(JSON.stringify(controlPanelData)));
  }, [currentStatus, controlPanelData]);
  
  useEffect(() => {
    setExecutionStatus(taskExecutionStatus.New);
    if(taskInstanceId == parseInt(taskInstanceId)){
      getTaskDetailsInOut();
      dispatch(setTaskComponentName(""));
    }
    return () => {
    }
  }, [currentWorkSpaceId, taskInstanceId]);

  //rework
  useEffect(() => {
    if (nodeDetails) {
      setDisplayPanel(true);
    } else {
      setDisplayPanel(false);
    }
  }, [nodeDetails]);

  useSubscription(
    GET_NODE_STATUS_ID,
    {
      variables: {
        workspace_id: parseInt(currentWorkSpaceId),
        task_instance_id: parseInt(taskInstanceId)
      },
      onData:(result) => {
        let data = result.data.data.task_instance_execution?.[0];
        let isCalculatingStatus = nodeStatus === taskExecutionStatus.Calculating || nodeStatus === taskExecutionStatus.Queued;
        let isCancelled = data?.execution_status === taskExecutionStatus.Cancelled
        if (data && data !== undefined && data?.task_instance_id === parseInt(taskInstanceId)) {
          setExecutionStatus(data?.execution_status);
          if (data?.execution_status === taskExecutionStatus.Success || data?.execution_status === taskExecutionStatus.Failed || isCancelled) {
            if (isCalculatingStatus || isCancelled) {
              getTaskDetailsOutput(modelData.input);
            }
          }
        }
      }
    }
  );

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
       const updatedData = handlePanelResponseData(res, null);
       setInputMetaData(Object.keys(updatedData?.in_metadata ?? {}).length ? updatedData?.in_metadata : initialInputMetaData);
       dispatch(setPossibleSources(res?.data?.possible_sources));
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
      res.then(()=>{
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
      const updatedData = handlePanelResponseData(res, input);
      setInputMetaData(Object.keys(updatedData?.in_metadata ?? {}).length ? updatedData?.in_metadata : initialInputMetaData);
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
    const updatedData = handlePanelResponseData(res, null);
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
     * To Open the MinMax Dialog on Add Parameters click
  */
  const onAddParameterClick = () => {
    if (isDecommissioned) {
      return displayErrorSnackBar(t("DecommissionedErrorMsg"));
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
    if (isDirty === true && !outdatedPopup) {
      props.handleConfirmationModal();
      setDisplayPanel(true);
    }
    else {
      setDisplayPanel(false);
      setPanelToggle(false);
      setSearchParams({});
      dispatch(controlPanelClose());
      dispatch(setSelectedNodeDetails({}));
    }
    removeAllSelection()
  }

  const handleShowHideVectorGenerator = (showVectorGeneratorBindingPopUp) => {
    if (showVectorGeneratorBindingPopUp) {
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
          const aliasesData = res?.data?.get_task_instance_data[0]?.in_metadata?.aliases;
          let allAliasesData = Object.values(aliasesData || {});
          let allSourceNodeIdArray = []
          let foundNodes = []
          dispatch(setWorkspaceUpdatedAt(res?.data?.get_task_instance_data[0]?.updated_at));
          const updatedData = handlePanelResponseData(res, null);
          setInputMetaData(Object.keys(updatedData?.in_metadata ?? {}).length ? updatedData?.in_metadata : initialInputMetaData);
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
          setIsLoading(false);
          dispatch(setonClickDiscardButton(false));
          displaySuccessSnackBar(t("DiscardDraftMsg"));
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
    const UcresolvedVal = resolveAliases(
      ucValue,
      inputMetaDataDetails,
      "sourceValue"
    );

    const ccovResolvedValue = resolveAliases(
      ccovValue,
      inputMetaDataDetails,
      "sourceValue"
    );

    const dcovResolvedValue = resolveAliases(
      dcovValue,
      inputMetaDataDetails,
      "sourceValue"
    );
    return (ucValue === EMPTY_VALUE || ccovValue === EMPTY_VALUE || dcovValue === EMPTY_VALUE || 
    (ucBinding && (UcresolvedVal === null || UcresolvedVal === EMPTY_VALUE)) || 
    (ccovBinding && (ccovResolvedValue === null || ccovResolvedValue === EMPTY_VALUE)) ||
    (dcovBinding && (dcovResolvedValue === null || dcovResolvedValue === EMPTY_VALUE)));
  }

  const handleFormulaDialogResults=(formulaExpressions,  formulaVariables, aliasesData)=>{
    dispatch(updateFormulaVariablesInControlPanel({formulaExpressions, formulaVariables, aliasesData}))
  }
  
  const displayFormulaDialogWindow = () => {
    setFormulaButtonClicked(true);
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
    setNewCalculateButtonVisible, isLoading, setIsLoading, onAddParameterClick, openMinMaxDialog, closeMinMaxDialog, 
    showOutputToggle, handleApiResponse, outputToggle, setOutputToggle, outputUpdate, setOutputUpdate, setShowOutputToggle, showFormulaDialog, setShowFormulaDialog, showArresterTable, handleArresterTableDialogPopup, handleFormulaDialogResults, isOtherEquipmentsOrPhVoltageTask, displayFormulaDialogWindow, requiredVariableDetails,nodeStatus,onGenerateTableClick,handleArresterTableDialog,
    loading,
    isInputsHasAnyValidationErrors, outputToggleValue, isFormulaGenerated,
    inputMetaDataDetails, hasFormulaErrors, setIsDiscard, autoBindClickHandler, versionNum,
    closeAsset,
    isAssetDialogOpened,
    handleOpenDownloadAsset,
    fileCount,
    setSearchParams,
    taskId,
    isArchivedOrPublished,
    studyResourceGroupId,
    taskName,
    description,
    label,
    taskInstanceId,
    outdatedPopup,
    isCanvasLocked,
    nodeIcons,
    additionalConfigurationDetails
  };
};

export default useComputingTaskControlPanel;
