import { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams, useBlocker } from 'react-router-dom';
import { useTranslation } from "react-i18next";
import { createSelector } from "@reduxjs/toolkit";
import { useMsal } from "@azure/msal-react";
import { useLazyQuery, useMutation } from "@apollo/client";

import { HISTORY, AGGREGATOR, ALIAS_PREFIX, EMPTY_VAL } from "@core/constants";
import { aggregatorPanelStatus, taskNodeTypes } from "@core/enums";
import { convertBindingValueToString } from "@core/utilities/misc";
import { isDimensionsAllowed } from "@core/utilities/dataModelUtilities";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { openProjectHistoryDialog,setOpenTaskHistoryView, setTaskComponentName,setHistoryTitle } from "@components/HistoryDialog/store/projectHistorySlice";
import {
  GET_AGGREGATOR_DATA 
} from "@core/services/dataService/workSpace/queries";
import { SAVE_AGGREGATOR_DATA, RESET_AGGREGATOR_DATA } from "@core/services/dataService/workSpace/mutations";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { postFormulaEvaluationRequest } from "@core/services/executionService/formulaEvaluationRequest";

import useDisplayMessage from "@components/dataModel/autoBind/autobind.utils";
import { displayAutoBind, closeAutoBind, loadTargetDetails } from "@components/dataModel/autoBind/store/autoBindSlice";
import { setAggregatorPanelDirty, resetAggregatorErrors, setReleaseNotesAndVersion, setIsAddOrDeleteCol, setIsLatestVersionAvailable } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';

import { setAdditionalConfData, setGatorRenderData, setGatorValuesData, setAggregatorMetaData, updatedBindingValuesinAggIntTable, saveGatorData, resetGatorState } from "./store/gatorSlice";
import { returnAliasesData, returnExpressionData, returnExpressionValue, returnVariablesData, clearInputForGatorTable, returnExpressionError } from "./store/gator.utils";
import { wrapAlias } from "@core/utilities/metaDataUtilities";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import { useActionBlocker } from "@core/utilities/blockableActions/useActionBlocker";

const useGatorTaskControlPanel = () => {
  const { instance } = useMsal();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { getDisplayMessage } = useDisplayMessage();
  const [searchParams] = useSearchParams();
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();

  const [panelToggle, setPanelToggle] = useState(false);
  const [pulledStatus, setPulledStatus] = useState("");
  const [studyId, setStudyId] = useState(0);
  const [isPublishedOutdated, setIsPublishedOutdated] = useState(false);
  const [showVersion, setShowVersion] = useState({});
  const [studyName, setStudyName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [updateModifiedTag, setUpdateModifiedTag] = useState(false);

  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
  const isPublished = useSelector((store) => store.workspaceStore.isPublished);
  const isAddOrDeleteCol = useSelector((state)=>state.gatorStore.isAddOrDeleteCol);
  const additionalConfData = useSelector((state) => state.gatorStore.additionalConfData);
  const [searchTerm , setSearchTerm] = useState("");

  const getWorkSpaceSaveInfo = createSelector( (state)=> state.workSpaceSaveInfo, (store)=>({
      workSpaceId : store?.workSpaceId,
    })
  );
  const {workSpaceId} = useSelector(getWorkSpaceSaveInfo)

  const gatorRenderData = useSelector((state) => state.gatorStore.gatorRenderData);
  const InputMetadata = useSelector((state) => state.gatorStore.InputMetadata);
  const releaseStatus = useSelector((state) => state.gatorStore.releaseStatus);

  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const { isCanvasLocked } = useCanvasLocked();

  // conditions in which the gator cannot be editable (user does not see option to enter "edit mode")
  const unEditable = selectedTaskNodeDetails?.type !== taskNodeTypes.aggregator || isCanvasLocked;
  // the flag that checks if the gator is currently in edit or readonly mode
  const [readOnly, setReadOnly] = useState(unEditable);
  // if for any reason, unEditable becomes true from false, then we must update the value of readOnly
  if (unEditable && !readOnly) {
    setReadOnly(true);
  }

  const [markAsDoneAfterSave, setMarkAsDoneAfterSave] = useState(false);

  const navigationBlocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isAggregatorPanelDirty && currentLocation.pathname !== nextLocation.pathname && !isCanvasLocked
  );
  const actionBlocker = useActionBlocker('GATOR_PANEL', () => isAggregatorPanelDirty && !isCanvasLocked);

  const [saveAggregatorData, { loading: saveInProgress }] = useMutation(SAVE_AGGREGATOR_DATA, {
    onCompleted: () => {
        setUpdateModifiedTag(isAddOrDeleteCol);
      if (markAsDoneAfterSave) {
        setMarkAsDoneAfterSave(false);
        setReadOnly(true);
      }
      displaySuccessSnackBar(t("SnackBar.Aggregatordatasaved"));
    },
    onError: () => {
      displayErrorSnackBar(t("SnackBar.FailedToSaveData"));
    }
  });

  
  const [resetAggregatorTable] = useMutation(
    RESET_AGGREGATOR_DATA, {
    onCompleted: (res) => {
      const resetResponse = res?.fn_reset_aggregator;
      processResponseData(resetResponse);
      dispatch(setAggregatorPanelDirty(false));
      dispatch(resetAggregatorErrors());
      setUpdateModifiedTag(false);
      dispatch(setIsAddOrDeleteCol(false));
      displaySuccessSnackBar(t("SnackBar.AggregatorResetSuccess"));
    },
    onError: () => {
      displayErrorSnackBar(t("SnackBar.FailedToResetAggregator"));
    }
  }
  );

  const [getAggregatorData] = useLazyQuery(
    GET_AGGREGATOR_DATA,
    { fetchPolicy: "no-cache" }
  );

  const isVectorValidationRequired = isDimensionsAllowed(additionalConfData);  
  const tableId = selectedTaskNodeDetails?.data?.tableId;
  const historyParamId = searchParams?.get(HISTORY);
  const aggInstanceId = selectedTaskNodeDetails?.data?.aggregator_instance_id;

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

  useEffect(() => {
    const taskResData = () => {
      if(historyParamId){
          dispatch(openProjectHistoryDialog(true)); 
          dispatch(setOpenTaskHistoryView(true));
          dispatch(setTaskComponentName(AGGREGATOR[1]))
          dispatch(setHistoryTitle(t("ControlPanel.TaskHistoryLabel")))
       } 
    };
    taskResData();
  }, [historyParamId]);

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
      const aggregatorResponse = res?.data?.get_aggregator_table_instance_data;
      const aggregatorUpgradeDetails = res?.data?.upgrade_table_agg;
      processResponseData(aggregatorResponse);
      dispatch(setIsLatestVersionAvailable(aggregatorUpgradeDetails[0]?.latest_version ?? ""));
    });
  };

  const processResponseData = (responseData) => {
    if (
      responseData?.length !== 0 &&
      responseData?.length !== undefined
    ) {
      if (responseData[0].aggregator_instance_metadata?.formulas?.parameters?.length) {
        const requiredOutputObject = JSON.parse(JSON.stringify(responseData[0]))
        const payload = {
          alias: returnAliasesData(requiredOutputObject.aggregator_instance_metadata?.aliases),
          variables: returnVariablesData(requiredOutputObject.aggregator_instance_metadata?.formulas?.variables),
          expression: returnExpressionData(requiredOutputObject.aggregator_instance_metadata?.formulas?.parameters),
        };
        getEvaluatedValues(payload, requiredOutputObject)
      } else {
        updateInitialValues(responseData[0]);
      }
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
      return dispatch(saveGatorData(saveRequestWrapper))
        .then((result) => {
          if (result.error) {
            displayErrorSnackBar(result.error?.message || t("SnackBar.FailedToSaveData"));
            throw result.error;
          }
        });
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
        value: wrapAlias(metaDataKey),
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

  // cleanup
  useEffect(() => {
    return () => {
      dispatch(resetGatorState());
    }
  }, []);
  
  return {
    isViewerRole,
    isLoading,
    unEditable,
    readOnly,
    panelToggle, setPanelToggle,
    handleExpandPanel,
    toggleEdit,
    isPublished,
    pulledStatus,
    releaseStatus,
    studyId,
    isPublishedOutdated,
    showVersion,
    studyName,
    autoBindClickHandler,
    isCanvasLocked,
    selectedTaskNodeDetails,
    handleAutoBindResponse,
    resetAggregatorTable,
    updateModifiedTag,
    searchTerm,
    setSearchTerm,
    navigationBlocker,
    actionBlocker
  };
};

export default useGatorTaskControlPanel;
