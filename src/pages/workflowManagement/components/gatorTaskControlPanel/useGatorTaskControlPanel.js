import { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from "react-i18next";
import { createSelector } from "@reduxjs/toolkit";
import { useMsal } from "@azure/msal-react";
import { useLazyQuery, useMutation } from "@apollo/client";

import { DRAFT, EXPORT_TABLE_TO_EXCEL, HISTORY, EXPAND, ARCHIVED, ID, AGGREGATOR, DEFAULT_ALIAS, ALIAS_PREFIX,
  ALIAS_END, ALIAS_START, EMPTY_VAL } from "@core/constants";
import { aggregatorPanelStatus, projectStatus, integratorStatus, taskNodeTypes } from "@core/enums";
import { convertBindingValueToString } from "@core/utilities/misc";
import { isDimensionsAllowed } from "@core/utilities/dataModelUtilities";
import useSnackBarService from "@core/utilities/useSnackBarService";

import {
  GET_AGGREGATOR_DATA, GET_PARAMETER_DATA_TYPE  ,GET_MODIFIED_STATUS, GET_LAST_AGG_AUDIT_SEEN
} from "@core/services/dataService/workSpace/queries";
import { SAVE_AGGREGATOR_DATA, COPY_DATA_MASTER_TO_LOCAL, AGG_INSTANCE_HISTORY } from "@core/services/dataService/workSpace/mutations";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { postFormulaEvaluationRequest } from "@core/services/executionService/formulaEvaluationRequest";

import useDisplayMessage from "@components/dataModel/autoBind/autobind.utils";
import { displayAutoBind, closeAutoBind, loadTargetDetails } from "@components/dataModel/autoBind/store/autoBindSlice";
import { openProjectHistoryDialog, setOpenTaskHistoryView, setTaskComponentName, setTaskData, setTaskResponse, setTaskInitialData, setTaskLastSeen, setHistoryTitle } from "@components/HistoryDialog/store/projectHistorySlice";
import { controlPanelClose, setSelectedNodeDetails} from "@pages/workflowManagement/components/store/workspaceSlice";
import { setUpdatePullClicked } from "@pages/workflowManagement/workspaceManagementSlice";
import { setAggregatorPanelDirty, resetAggregatorErrors, setReleaseNotesAndVersion, openAddEditColumn, setIsAddOrDeleteCol } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';

import { setAdditionalConfData, setGatorRenderData, setGatorValuesData, setAggregatorMetaData, updatedBindingValuesinAggIntTable, removeBindingValueIfExists, saveGatorData } from "./store/gatorSlice";
import { returnAliasesData, returnExpressionData, returnExpressionValue, returnVariablesData, clearInputForGatorTable, returnExpressionError } from "./store/gator.utils";

const useGatorTaskControlPanel = (props) => {
  const { instance } = useMsal();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { getDisplayMessage } = useDisplayMessage();
  const [searchParams, setSearchParams] = useSearchParams();
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();

  const [openFormulaDialog, setOpenFormulaDialog] = useState(false)
  const [panelToggle, setPanelToggle] = useState(false);
  const [openExportDialog, setOpenExportDialog] = useState(false);
  const [pulledStatus, setPulledStatus] = useState("");
  const [studyId, setStudyId] = useState(0);
  const [openPublishDialog, setPublishDialog] = useState(false);
  const [openNewDataView, setOpenNewDataView] = useState(false);
  const [openNewParaView, setOpenNewParaView] = useState(false);
  const [showNewParameterDail , setNewParameterDail] = useState(false);
  const [dataType, setDataType] = useState([]);
  const [isPublishedOutdated, setIsPublishedOutdated] = useState(false);
  const [showVersion, setShowVersion] = useState(false);
  const [studyName, setStudyName] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
  const isPublished = useSelector((store) => store.workspaceStore.isPublished);
  const isAddOrDeleteCol = useSelector((state)=>state.gatorStore.isAddOrDeleteCol);
  const additionalConfData = useSelector((state) => state.gatorStore.additionalConfData);

  const getWorkSpaceSaveInfo = createSelector( (state)=> state.workSpaceSaveInfo, (store)=>({
      outdatedPopup : store?.outdatedPopup,
      workSpaceId : store?.workSpaceId,
      workspaceOutdated: store?.workspaceOutdated
    })
  );
  const {outdatedPopup, workSpaceId, workspaceOutdated} = useSelector(getWorkSpaceSaveInfo)

  const gatorRenderData = useSelector((state) => state.gatorStore.gatorRenderData);
  const InputMetadata = useSelector((state) => state.gatorStore.InputMetadata);
  const pulledVersion = useSelector((state) => state.gatorStore.gatorPulledWorkspaceVersion);
  const releaseStatus = useSelector((state) => state.gatorStore.releaseStatus);
  const releaseNotes = useSelector((state) => state.gatorStore.releaseNotes);

  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const isCanvasLocked = useSelector((store) => store.workspaceStore.isCanvasLocked);
  const isProjectArchive = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === ARCHIVED);

  // conditions in which the gator cannot be editable (user does not see option to enter "edit mode")
  const unEditable = isPublished || isViewerRole || isProjectArchive 
    || workspaceOutdated?.toUpperCase() === projectStatus.Archived.toUpperCase() 
    || selectedTaskNodeDetails.type !== taskNodeTypes.aggregator || isCanvasLocked;
  // the flag that checks if the gator is currently in edit or readonly mode
  const [readOnly, setReadOnly] = useState(unEditable);
  // if for any reason, unEditable becomes true from false, then we must update the value of readOnly
  if (unEditable && !readOnly) {
    setReadOnly(true);
  }

  const [markAsDoneAfterSave, setMarkAsDoneAfterSave] = useState(false);

  const [saveAggregatorData, { loading: saveInProgress }] = useMutation(SAVE_AGGREGATOR_DATA, {
    onCompleted: () => {
      if (markAsDoneAfterSave) {
        setMarkAsDoneAfterSave(false);
        setReadOnly(true);
      }
      displaySuccessSnackBar(t("Aggregatordatasaved"));
    },
    onError: () => {
      displayErrorSnackBar(t("FailedToSaveData"));
    }
  });
  const [getPulledData] = useMutation(COPY_DATA_MASTER_TO_LOCAL);
  const [taskHistory] = useMutation(AGG_INSTANCE_HISTORY);

  const [GetLastAuditSeen] = useLazyQuery(GET_LAST_AGG_AUDIT_SEEN, { fetchPolicy: 'no-cache' });
  const [getAggregatorData] = useLazyQuery(
    GET_AGGREGATOR_DATA,
    { fetchPolicy: "no-cache" }
  );
  const [getParameterDataType] = useLazyQuery(
    GET_PARAMETER_DATA_TYPE,
     { fetchPolicy: "no-cache" }
  );

  const isVectorValidationRequired = isDimensionsAllowed(additionalConfData);
  const isProjectArchived = isProjectArchive || workspaceOutdated?.toUpperCase() === projectStatus.Archived.toUpperCase();  
  const tableId = selectedTaskNodeDetails?.data?.tableId;
  const historyParamId = searchParams?.get(HISTORY);
  const expandParamLabel = searchParams?.get(EXPAND);
  const aggInstanceId = selectedTaskNodeDetails?.data?.aggregator_instance_id;
  const taskInstanseID =searchParams?.get(ID);

  useEffect(() => {
    if (gatorRenderData?.columns){
      dispatch(loadTargetDetails(gatorRenderData?.columns));
    }
  }, [gatorRenderData?.columns])

  // whenever the structure of the data model itself changes, it must be auto-saved
  useEffect(() => {
    if (isAddOrDeleteCol) {
      dispatch(saveGatorData(saveRequestWrapper));
    }
  }, [isAddOrDeleteCol]);

  // on first load we fetch the parameter data of the gator
  // also define a clean up function for when the component unmounts, we reset any gator validation errors
  // TO-DO: Do we need to add anything more in the cleanup function here?
  useEffect(() => {
    getParameterData();

    return () => {
      dispatch(resetAggregatorErrors());
    }
  }, []);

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

    // before data is loaded, readOnly is set to initial state based on whether the gator can be edited at all (i.e. unEditable)
    // so in that case, it continues to remain readOnly mode
    // else, if aggregator instance status comes back as "Draft", we set the initial readonly state to true
    setReadOnly(readOnly || aggregatorInstanceStatus === aggregatorPanelStatus.Draft);
    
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
    if (pulledStatus === integratorStatus.Outdated) {
      setOpenNewDataView(true);
    } else if (pulledStatus === integratorStatus.Outdated) {
      setOpenNewDataView(true);
    } else {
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

  const handlePanelClose = () => {
    if (isAggregatorPanelDirty === true && !outdatedPopup) {
      props.handleConfirmationModal();
      dispatch(setIsAddOrDeleteCol(false));
    }
    else {
      setPanelToggle(false);
      dispatch(controlPanelClose());
      dispatch(setSelectedNodeDetails({}));
      setSearchParams({})
    }
  }

  // wrapper function that calls the apollo client mutation
  // this will actually be called by the async thunk defined in gator slice saveGatorData
  const saveRequestWrapper = useCallback(({ gatorDataValues, gatorRenderData, InputMetadata }) => {
    const clearInput = clearInputForGatorTable(
      JSON.parse(JSON.stringify(gatorDataValues)), 
      JSON.parse(JSON.stringify(gatorRenderData?.parameters)), 
      true
    );

    return saveAggregatorData({
      variables: {
        workspaceid: workSpaceId,
        aggregatorinstancemetadata: InputMetadata,
        aggregatorinstanceid: aggInstanceId,
        aggregatorinstancedata: clearInput,
        aggregatorupdatedatamodel: isAddOrDeleteCol ? JSON.parse(JSON.stringify(gatorRenderData)) : null
      }
    });
  }, [isAddOrDeleteCol]);

  const toggleEdit = useCallback((value) => {
    // if we want to toggle edit mode on, set read only to false and we're done
    if (value) { return setReadOnly(false); }

    // if we want to toggle edit mode off, and input is not dirty, we can simply change the state
    if (!isAggregatorPanelDirty) { return setReadOnly(true); }

    // otherwise we have to save the changes first
    // if save already in progress, don't do anything
    if (!saveInProgress) {
      setMarkAsDoneAfterSave(true);
      dispatch(saveGatorData(saveRequestWrapper));
    }
  }, [isAggregatorPanelDirty, saveInProgress, saveRequestWrapper])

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

  const handleAutoBindResponse = useCallback((appliedMappings, targetColumnKey) => {
    const gatorTableAvailableParameters = gatorRenderData?.parameters?.map(item => item?.sourceDisplayName);
    let existingAliases = parseInt(Object.keys(InputMetadata?.aliases)?.pop()?.replace(ALIAS_PREFIX, '')) || 0;
    const newBindings = [];

    appliedMappings?.forEach((map) => {
      // if the mapping is not valid, don't actually apply it
      if (!map?.validdatabinding || !gatorTableAvailableParameters?.includes(map?.target_param_key_displayname)) { return; }

      const groupKey = `${targetColumnKey}.${map.target_param_key}`;

      const aliasesData = {
        sourceNodeId: parseInt(map?.sourcenodeid),
        path: map?.source_param_path,
        sourceValue: convertBindingValueToString(map?.source_value),
        origin: map?.source_type,
        sourceUnit: (map?.source_guiunit === EMPTY_VAL || map?.source_guiunit === null) ? "" : map?.source_guiunit,
        valueType: map?.value_type || null,
        columnSourceDisplayName: map?.column_source_display_name,
        sourceParamDisplayName: map?.source_param_key_displayname
      };

      // update the existing aliases count and set the metadatakey for the new binding
      existingAliases += 1;
      const metaDataKey = `V${existingAliases}`;

      // the new value of the gator table cell
      const newValue = {
        value: `[[${metaDataKey}]]`,
        isBinding: true,
        path: map.target_group
      };

      // add the binding object to the list
      // this will be dispatch together to redux once all binding objects are constructed
      newBindings.push({
        groupKey,
        param: gatorRenderData?.parameters,
        value: newValue,
        metaDataKey,
        aliasesData,
        isVectorValidationRequired
      });
    });

    // actually apply the bindings to the data
    dispatch(updatedBindingValuesinAggIntTable(newBindings));

    dispatch(closeAutoBind());
    // message to show how many bindings were actually applied, vs how many were skipped
    const message = getDisplayMessage(newBindings.length, appliedMappings.length - newBindings.length);
    displaySuccessSnackBar(message);

    // if anything was changed, we mark the form as dirty and initiate the save
    if (newBindings.length > 0) {
      dispatch(setAggregatorPanelDirty(true));
      dispatch(saveGatorData(saveRequestWrapper));
    }
  }, [gatorRenderData, InputMetadata, isVectorValidationRequired, saveRequestWrapper]);

  const autoBindClickHandler = useCallback(() => {
    dispatch(displayAutoBind({ includeAutoSaveDraft: false , callBackFunc: handleAutoBindResponse }));
  }, [handleAutoBindResponse]);
  
  return {
    isViewerRole,
    handlePanelClose,
    isLoading,
    unEditable,
    readOnly,
    panelToggle, setPanelToggle,
    handleExpandPanel,
    toggleEdit,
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
    getUpdatedDataForIntegrator,
    setNewParameterDail,
    showNewParameterDail,
    addColumnClickHandler,
    addRowClickHandler,
    getDataTypes,
    dataType,
    setDataType,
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
