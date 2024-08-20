import { useEffect, useState } from "react";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useDispatch, useSelector } from "react-redux";
import { setAdditionalConfData, setGatorRenderData, setGatorValuesData, setAggregatorMetaData, updatedBindingValuesinAggIntTable, removeBindingValueInControlPanel } from "./store/gatorSlice";
import {
  GET_AGGREGATOR_DATA, GET_PARAMETER_DATA_TYPE  ,GET_MODIFIED_STATUS, GET_LAST_AGG_AUDIT_SEEN
} from "@core/services/dataService/workSpace/queries";
import { SAVE_AGGREGATOR_DATA, COPY_DATA_MASTER_TO_LOCAL, AGG_INSTANCE_HISTORY } from "@core/services/dataService/workSpace/mutations";
import { setAggregatorPanelDirty, resetAggregatorErrors, setReleaseNotesAndVersion, openAddEditColumn, setIsAddOrDeleteCol, closeGatorPanel } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';
import { aggregatorPanelStatus, projectStatus } from "@core/enums";
import { setUpdatePullClicked, setProjectIconClick } from "@pages/workflowManagement/workspaceManagementSlice";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useTranslation } from "react-i18next";
import { getToken } from "@core/services/authService/authService";
import { postFormulaEvaluationRequest } from "@core/services/executionService/formulaEvaluationRequest";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { useMsal } from "@azure/msal-react";
import { returnAliasesData, returnExpressionData, returnExpressionValue, returnVariablesData, clearInputForGatorTable, returnExpressionError } from "./store/gator.utils";
import { DRAFT, EXPORT_TABLE_TO_EXCEL, HISTORY, EXPAND, ARCHIVED, ID, AGGREGATOR, DEFAULT_ALIAS, ALIAS_PREFIX,
  ALIAS_END, ALIAS_START, EMPTY_VAL, SELECTED_VERSION, NO_STORAGE_VERSION } from "@core/constants";
import { integratorStatus } from "@core/enums";
import { useSearchParams } from 'react-router-dom';
import { displayAutoBind, closeAutoBind, loadTargetDetails } from "@components/dataModel/autoBind/store/autoBindSlice";
import { openProjectHistoryDialog, setOpenTaskHistoryView, setTaskComponentName, setTaskData, setTaskResponse, setTaskInitialData, setTaskLastSeen, setHistoryTitle } from "@components/HistoryDialog/store/projectHistorySlice";
import { createSelector } from "@reduxjs/toolkit";
import { convertBindingValueToString } from "@core/utilities/misc";
import { isDimensionsAllowed } from "@core/utilities/dataModelUtilities";
import useDisplayMessage from "@components/dataModel/autoBind/autobind.utils";
import useConfirmationService from "@core/utilities/useConfirmationService";

const useGatorTaskControlPanel = (props) => {
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const {getDisplayMessage} = useDisplayMessage();
  const { instance } = useMsal();
  const { displayDefaultConfirmation } = useConfirmationService();
  const [showNodeInfo, setShowNodeInfo] = useState(false);
  const [updatedDataModel, setUpdatedDataModel] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [openFormulaDialog, setOpenFormulaDialog] = useState(false)
  const [getAggregatorData] = useLazyQuery(
    GET_AGGREGATOR_DATA,
    { fetchPolicy: "no-cache" }
  );
  const [saveAggregatorData] = useMutation(SAVE_AGGREGATOR_DATA);
  const [displayPanel, setDisplayPanel] = useState(false);
  const dispatch = useDispatch();
  const [tabelStatus, setTableStatus] = useState();
  const [isReadyOnly, setReadyOnly] = useState(false);
  const [panelToggle, setPanelToggle] = useState(false);
  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
  const isPublished = useSelector((store) => store.workspaceStore.isPublished);
  const [openExportDialog, setOpenExportDialog] = useState(false);
  const [pulledStatus, setPulledStatus] = useState("");
  const [studyId, setStudyId] = useState(0);
  const [openPublishDialog, setPublishDialog] = useState(false);
  const [openNewDataView, setOpenNewDataView] = useState(false);
  const [openNewParaView, setOpenNewParaView] = useState(false);
  const [saveDraftFlag, setSaveDraftFlag] = useState(false);
  const [showNewParameterDail , setNewParameterDail] = useState(false);
  const [dataType, setDataType] = useState([]);
  const [isPublishedOutdated, setIsPublishedOutdated] = useState(false);
  const [showVersion, setShowVersion] = useState(false);
  const [studyName, setStudyName] = useState('');
  const [autoSave, setAutoSave] = useState(false);
  const { t } = useTranslation();
  const isAddOrDeleteCol = useSelector((state)=>state.gatorStore.isAddOrDeleteCol);
  const additionalConfData = useSelector((state) => state.gatorStore.additionalConfData);
  const isVectorValidationRequired = isDimensionsAllowed(additionalConfData);
  const createEdgesFunction = useSelector((state) => state.workSpaceSaveInfo?.createEdgesFunction);
  const handleSaveFunc = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.handleSaveFunc);
  const getInitialEdges = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo?.getInitialEdges);

  const getWorkSpaceSaveInfo = createSelector( (state)=> state.workSpaceSaveInfo, (store)=>({
      outdatedPopup : store?.outdatedPopup,
      workSpaceId : store?.workSpaceId,
      saveButton: store?.isWorkSpaceSavedOrNot,
      workspaceOutdated: store?.workspaceOutdated
    })
  );

  const {outdatedPopup, workSpaceId, saveButton, workspaceOutdated} = useSelector(getWorkSpaceSaveInfo)
  
  const getGatorStore = createSelector(
    (state)=> state.gatorStore,(store) => ({
        gatorRenderData: store.gatorRenderData,
        gatorDataValues: store.gatorDataValues,
        InputMetadata: store.InputMetadata,
        isInputsHasAnyValidationErrors: store.isInputsHasAnyValidationErrors,
        pulledVersion: store.gatorPulledWorkspaceVersion,
        releaseStatus: store.releaseStatus,
        releaseNotes: store.releaseNotes
    })
  );
  const {gatorRenderData, gatorDataValues, InputMetadata, isInputsHasAnyValidationErrors, pulledVersion, releaseNotes, releaseStatus} = useSelector(getGatorStore);
  
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const [getPulledData] = useMutation(COPY_DATA_MASTER_TO_LOCAL);
  const [isLoading, setIsLoading] = useState(false);
  const saveDraftStatus = useSelector((state) => state.workspaceStore.saveDraftStatus);

  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);
  const isProjectArchive = useSelector(
    (state) =>
      state.workspaceStore.selectedProject?.projectStatus === ARCHIVED
  );
  const isProjectArchived = isProjectArchive || workspaceOutdated?.toUpperCase() === projectStatus.Archived.toUpperCase();  
  const [searchParams, setSearchParams] = useSearchParams();
  const [taskHistory] = useMutation(AGG_INSTANCE_HISTORY);
  const [GetLastAuditSeen] = useLazyQuery(GET_LAST_AGG_AUDIT_SEEN, { fetchPolicy: 'no-cache' })
  const tableId = selectedTaskNodeDetails?.data?.tableId;

  const [getParameterDataType] = useLazyQuery(
    GET_PARAMETER_DATA_TYPE,
     { fetchPolicy: "no-cache" }
   );  
   const [getModifiedStatus, { loading, data }] = useLazyQuery(
    GET_MODIFIED_STATUS,
    { fetchPolicy: 'no-cache' }
  );

  const historyParamId = searchParams?.get(HISTORY);
  const expandParamLabel = searchParams?.get(EXPAND);
  const aggInstanceId = selectedTaskNodeDetails?.data?.aggregator_instance_id;
  const taskInstanseID =searchParams?.get(ID);

  useEffect(() => {
    if (!loading && data) {
      const { aggregator_instance } = data;
      if (aggregator_instance && aggregator_instance.length > 0) {
        const { updated_data_model } = aggregator_instance[0];
        setUpdatedDataModel(updated_data_model);
      }
    }
  }, [loading, data ]);

  useEffect(() => {
    if(gatorRenderData?.columns){
        dispatch(loadTargetDetails(gatorRenderData?.columns));
    }
}, [gatorRenderData?.columns])

  useEffect(() => {
      getModifiedStatus({
        variables: { aggregatorInstanceId: aggInstanceId }
      });
  }, [aggInstanceId, tabelStatus]);

  useEffect(() => {
    if (selectedTaskNodeDetails) {
      if(!saveButton){
        handleSaveFunc();
      }
      setDisplayPanel(true);     
    } else {
      setDisplayPanel(false);
    }
  }, [selectedTaskNodeDetails]);

  useEffect(() => {
    if (
      (saveButton && isAggregatorPanelDirty && !saveDraftFlag) || autoSave
    ) {
      saveData();
    }
  }, [saveDraftStatus, autoSave]);

  useEffect(() => {
    setIsLoading(true);
    getParameterData();
    if (isPublished) {
      setTableStatus(aggregatorPanelStatus.Draft);
    }
    dispatch(resetAggregatorErrors());
  }, [selectedTaskNodeDetails]);

  const lastSeenData = async () => {
    try {
      const res = await GetLastAuditSeen({
      variables: {
        aggregator_instance_id: aggInstanceId,
        workspaceId: workSpaceId
      },
      fetchPolicy: 'network-only'
    })
      dispatch(setTaskInitialData(res?.data?.aggregator_instance_audit_seen?.length))
      dispatch(setTaskLastSeen(res?.data?.aggregator_instance_audit_seen[0].last_audit_id_seen))
   }catch(error){}
    };

  const taskInstanceHistory = async() => {
    try { 
      const res = await taskHistory({
      variables: {
        aggregator_instance_id: aggInstanceId,
        workspace_id : workSpaceId
      },
      fetchPolicy: 'network-only'
    });
      dispatch(setTaskData(res?.data?.fn_get_aggregator_instance_audit))
    }catch(error){} 
  };

  useEffect(() => {

    const taskResData = async () => {
      if(historyParamId){
        try {
          dispatch(setTaskResponse(true))
          dispatch(openProjectHistoryDialog(true)); 
          dispatch(setOpenTaskHistoryView(true));
          dispatch(setTaskComponentName(AGGREGATOR[1]))
          dispatch(setHistoryTitle(t("TaskHistoryLabel")))
          await lastSeenData();
          await taskInstanceHistory();
        }catch(error){
        }finally{
          dispatch(setTaskResponse(false))
        }
       } 
    };
    taskResData();
  }, [historyParamId])

  const updateInitialValues = (resultObject) => {
    const aggregatorInstanceStatus = resultObject?.aggregator_instance_status;
    const aggregatorDataModel = resultObject?.aggregator_data_model;
    const aggregatorInstanceData = resultObject?.aggregator_instance_data;
    const aggregatorInstanceMetadata = resultObject?.aggregator_instance_metadata;
    const additionalConfData = resultObject?.additional_configuration;
    dispatch(setAdditionalConfData(additionalConfData));
    setTableStatus(aggregatorInstanceStatus);
    setStudyId(resultObject?.study_id);
    setPulledStatus(resultObject.pulled_status);
    dispatch(setGatorRenderData(aggregatorDataModel));
    dispatch(setGatorValuesData(aggregatorInstanceData));
    dispatch(setAggregatorMetaData(aggregatorInstanceMetadata || {
      aliases: {},
      formulas: {
        variables: [],
        parameters: [],
      }
    }));
    if (aggregatorInstanceStatus === DRAFT) {
      setReadyOnly(true);
    } else {
      setReadyOnly(false);
    }
    dispatch(setReleaseNotesAndVersion({ version: resultObject?.pulled_workspace_version, releaseNotes: resultObject?.publish_release_notes, releaseStatus: resultObject?.publish_type }))
    setIsPublishedOutdated(resultObject?.is_published_outdated);
    setShowVersion(resultObject?.published_workspace);
    setStudyName(resultObject?.study_name);
    setIsLoading(false);
  }

  async function getEvaluatedValues(payload, outputObject) {
    try {
      const data = await getToken(instance, utilityServiceApiRequest);
      const evalutionResponse = await postFormulaEvaluationRequest(data?.accessToken, payload);
      evalutionResponse?.data?.success?.forEach((value, index) => {
        outputObject.aggregator_instance_metadata.formulas.parameters[index].expressionValue = returnExpressionValue(value)
        outputObject.aggregator_instance_metadata.formulas.parameters[index].error = returnExpressionError(value)
      });
      updateInitialValues(outputObject);
    } catch (error) {
      return error
    }
  }
  const getParameterData = () => {
    const stationData = selectedTaskNodeDetails?.data?.station
    setTableStatus(aggregatorPanelStatus.New);
    getAggregatorData(
      {
        variables: {
          workspaceid: workSpaceId,
          aggregatorinstanceid: aggInstanceId,
          aggregatortableid: tableId,
          p_station_name: stationData
        },
      },
      {
        fetchPolicy: "network-only",
      }
    ).then((res) => {
      if (
        res?.data?.get_aggregator_table_instance_data?.length !== 0 &&
        res?.data?.get_aggregator_table_instance_data?.length !== undefined
      ) {
        if (res?.data?.get_aggregator_table_instance_data[0].aggregator_instance_metadata?.formulas?.parameters?.length) {
          const requiredOutputObject = JSON.parse(JSON.stringify(res?.data?.get_aggregator_table_instance_data[0]))
          const payload = {
            alias: returnAliasesData(requiredOutputObject.aggregator_instance_metadata?.aliases),
            variables: returnVariablesData(requiredOutputObject.aggregator_instance_metadata?.formulas?.variables),
            expression: returnExpressionData(requiredOutputObject.aggregator_instance_metadata?.formulas?.parameters),
          };
          getEvaluatedValues(payload, requiredOutputObject)
        } else {
          updateInitialValues(res?.data?.get_aggregator_table_instance_data[0]);
        }
      }
    });
  };

  const handleUpdatePulledData = () => {
    if (!saveButton && pulledStatus === integratorStatus.Outdated) {
      handleSaveFunc();
      setOpenNewDataView(true);
    } else if (pulledStatus === integratorStatus.Outdated) {
      setOpenNewDataView(true);
    } else if (saveButton) {
      getUpdatedDataForIntegrator();
    } else {
      handleSaveFunc();
      getUpdatedDataForIntegrator();
    }
  };

  const getUpdatedDataForIntegrator = () => {
    getPulledData({
      variables: {
        workspace_id: workSpaceId,
        study_id: studyId
      }
    }).then((res) => {
      dispatch(setUpdatePullClicked(true));
    })
  }

  const isFormulaGenerated = InputMetadata?.formulas?.parameters?.length;
  /**
  * 
  * @param {*} event 
  * Event to display the node information on mouse over
  */
  const handleClickInfoEnter = (event) => {
    setAnchorEl(event.currentTarget);
    setShowNodeInfo(true);
  };

  /**
   * 
   * @param {*} event 
   * Event to hide the node information on mouse exit
   */
  const handleClickInfoLeave = (event) => {
    setAnchorEl(event.currentTarget);
    setShowNodeInfo(false);
  };

  const undoUnsavedBindingConnections = () => {
    setEdges(getInitialEdges || []);
};

  const clickOkConfirmation = () => {
    sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
    dispatch(setProjectIconClick(false));
    dispatch(setAggregatorPanelDirty(false));
    dispatch(closeGatorPanel());
    setSearchParams({});
    setTimeout(() => {
      undoUnsavedBindingConnections();
    }, 100)
  };

  const handlePanelClose = () => {
    if (isAggregatorPanelDirty === true && !outdatedPopup) {
      displayDefaultConfirmation({ message: "AggregatorDirtyWarningMsg", onSubmitCallBackFn: clickOkConfirmation });
      setDisplayPanel(true);
      dispatch(setIsAddOrDeleteCol(false));
    }
    else {
      setDisplayPanel(false);
      setPanelToggle(false);
      dispatch(closeGatorPanel());
      setSearchParams({})
    }   
  }

  const saveCanvasData = () => {
    if (!saveButton && !isInputsHasAnyValidationErrors) {
      handleSaveFunc(saveData);
      setSaveDraftFlag(true);
    }
    else{
      setSaveDraftFlag(false);
      saveData();
      dispatch(setIsAddOrDeleteCol(false));
    }
  } 
  
  const saveData = () => {
    if(gatorDataValues !== undefined && gatorRenderData?.parameters !== undefined) {
      let clearInput = clearInputForGatorTable(JSON.parse(JSON.stringify(gatorDataValues)), JSON.parse(JSON.stringify(gatorRenderData?.parameters)), true);
      if (!isInputsHasAnyValidationErrors) {
        saveAggregatorData({
          variables: {
            workspaceid: workSpaceId,
            aggregatorinstancemetadata: InputMetadata,
            aggregatorinstanceid: aggInstanceId,
            aggregatorinstancedata: clearInput,
            aggregatorupdatedatamodel: isAddOrDeleteCol ? JSON.parse(JSON.stringify(gatorRenderData)) : null
          }
        }).then((res) => {
          if (res?.data) {
            const aggregatorInstanceStatus = res?.data?.fn_update_aggregator_instance_data[0]?.aggregator_instance_status;
            setTableStatus(aggregatorInstanceStatus);
            setReadyOnly(true);
            dispatch(setAggregatorPanelDirty(false));
            dispatch(setIsAddOrDeleteCol(false));
            displaySuccessSnackBar(t("Aggregatordatasaved"));
            setAutoSave(false);
          }
        }).catch((error) => {
          displayErrorSnackBar(t("FailedToSaveData"));
          setAutoSave(false);
        });
      }
    }
  }

  const editData = () => {
    setTableStatus(aggregatorPanelStatus.New);
    setReadyOnly(false);
  }

  /**
    * 
    * @param {*} event 
    * Click event to handle expand collapse the config panel
  */
  const handleExpandPanel = (event) => {
    setPanelToggle(event);
  }

  const onDownloadClick = (item) => {
    if(item?.name === EXPORT_TABLE_TO_EXCEL){
      setOpenExportDialog(true);
    }else{
      dispatch(setOpenTaskHistoryView(true));
      setSearchParams({ expand: expandParamLabel, id: taskInstanseID, history: "1" })
    }
  }

  const closeDownload = () => {
    setOpenExportDialog(false);
  }

  const handleFormulasButtonClick = () => {
    setOpenFormulaDialog(true)
  }

  const handlePublishDialog = () => {
    setPublishDialog(prevState => !prevState);
  }

  const addColumnClickHandler = () => {
    dispatch(openAddEditColumn(""))
  }

  const addRowClickHandler =() =>{
    getDataTypes();
    setOpenNewParaView(true)
  }

  const getDataTypes = ()=>{
    getParameterDataType(
      {
        fetchPolicy: "network-only",
      }
    )
    .then((res) => {
      setDataType(res);
    })
    .catch((err) => {});
  }

  const handleAutoBindResponse = (appliedMappings, targetColumnKey) => {
    let [applied, skipped] = [0, 0];
    const gatorTableAvailableParameters = gatorRenderData?.parameters?.map(item => item?.sourceDisplayName)
    if (appliedMappings?.length > 0) {
      let defaultAliasKey = DEFAULT_ALIAS;
      let existingAliases = parseInt(
        Object.keys(InputMetadata?.aliases)
          ?.pop()
          ?.replace(ALIAS_PREFIX, "")
      ) || 0;

      let sourceNodes = [];
      let deleteEdgeSourceNodeIds = [];
      appliedMappings.forEach((map) => {
        if (map?.validdatabinding && gatorTableAvailableParameters?.includes(map?.target_param_key_displayname)) {
            const paramValue = gatorDataValues[`${targetColumnKey}.${map.target_param_key}`]?.value;
            const isBinding = paramValue?.toString()?.includes(ALIAS_START);
            if (isBinding) {
              const bindingKey = paramValue.replace(ALIAS_START, "").replace(ALIAS_END, "");
              const binding = InputMetadata?.aliases[bindingKey]
              dispatch(
                removeBindingValueInControlPanel({
                  groupKey: `${targetColumnKey}.${map.target_param_key}`,
                  valueToBeDeleted: bindingKey,
                })
              );
              deleteEdgeSourceNodeIds = [...deleteEdgeSourceNodeIds, binding?.sourceNodeId.toString()];
            }

          const aliasesData = {
            sourceNodeId: parseInt(map?.sourcenodeid),
            path: map?.source_param_key,
            sourceValue: convertBindingValueToString(map?.source_value),
            origin: map?.source_type,
            sourceUnit: (map?.source_guiunit === EMPTY_VAL || map?.source_guiunit === null) ? "" : map?.source_guiunit,
            valueType: map?.value_type || null
          };

          const newAliasNumber = existingAliases + 1;
          let metaDataKey =
          existingAliases?.length === 0
              ? defaultAliasKey
              : `V${newAliasNumber}`;

          const newValue = {
            "value": `[[${metaDataKey}]]`,
            "isBinding": true,
            "path": map.target_group
          }
          existingAliases = existingAliases + 1;
          sourceNodes = [...sourceNodes, map.sourcenodeid];
          applied = applied + 1;
          dispatch(
            updatedBindingValuesinAggIntTable({
              groupKey: `${targetColumnKey}.${map.target_param_key}`,
              param: gatorRenderData?.parameters,
              value: newValue,
              metaDataKey: metaDataKey,
              aliasesData: aliasesData,
              isVectorValidationRequired: isVectorValidationRequired
            })
          );
          dispatch(setAggregatorPanelDirty(true));
        }
        else {
            skipped = skipped + 1;
        }
      });
      let deleteNodes = null;
      if (deleteEdgeSourceNodeIds.length > 0) {
        deleteNodes = deleteEdgeSourceNodeIds.map((nodeId) => { return nodeId.toString() })
      }
      if (sourceNodes.length > 0) {
        const nodeIds = sourceNodes.map((id) => { return { id: id.toString() } })
        createEdgesFunction(nodeIds, null, deleteNodes);
      }
    }
    dispatch(closeAutoBind());
    if(applied > 0) {
      setAutoSave(true)
    }
    const message = getDisplayMessage(applied, skipped);
    displaySuccessSnackBar(message);
  }

  const autoBindClickHandler = () =>{
    dispatch(displayAutoBind({ includeAutoSaveDraft: false , callBackFunc: handleAutoBindResponse }));
  }
  
  return {
    isViewerRole,
    handlePanelClose,
    displayPanel,
    isLoading,
    isReadyOnly,
    panelToggle, setPanelToggle,
    handleExpandPanel,
    editData,
    isInputsHasAnyValidationErrors,
    tabelStatus,
    handleClickInfoEnter,
    handleClickInfoLeave,
    showNodeInfo,
    anchorEl,
    aggregatorPanelStatus,
    isPublished,
    onDownloadClick,
    openExportDialog,
    closeDownload,
    handleFormulasButtonClick,
    openFormulaDialog,
    setOpenFormulaDialog,
    InputMetadata,
    pulledStatus,
    pulledVersion,
    releaseNotes,
    releaseStatus,
    openPublishDialog,
    setPublishDialog,
    handlePublishDialog,
    isFormulaGenerated,
    handleUpdatePulledData,
    openNewDataView,
    setOpenNewDataView,
    setOpenNewParaView,
    openNewParaView,
    studyId,
    setDisplayPanel,
    getUpdatedDataForIntegrator,
    saveCanvasData,
    setNewParameterDail,
    showNewParameterDail,
    addColumnClickHandler,
    addRowClickHandler,
    getDataTypes,
    dataType,
    setDataType,
    updatedDataModel,
    isPublishedOutdated,
    showVersion,
    studyName,
    autoBindClickHandler,
    outdatedPopup,
    isCanvasLocked,
    tableId,
    selectedTaskNodeDetails,
    isProjectArchived,
    aggInstanceId,
    handleAutoBindResponse
  };
};

export default useGatorTaskControlPanel;
