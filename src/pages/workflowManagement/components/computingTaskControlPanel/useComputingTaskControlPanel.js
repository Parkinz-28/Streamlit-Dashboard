import { useEffect, useState } from "react";
import { GET_TASK_DETAILS, GET_TASK_DETAILS_OUTPUT } from "../../../../core/services/dataService/workSpace/queries";
import { useLazyQuery, useMutation } from "@apollo/client";
import { taskExecutionStatus } from "../../../../core/enums";
import { updateParameterValues } from '../vectorGenerator/vectorGeneratorUtil';
import { DISCARD_DRAFT_CHANGES } from "../../../../core/services/dataService/workSpace/mutations";
import { SUCCESS, CLICK_AWAY, MMT_TASKID, SIPL, LIPL, OTHER_EQUIPMENTS_PH_PH_GROUP_IDS, NULL_BINDING, EMPTY_VAL, ERROR } from "../../../../core/constants";
import { useTranslation } from 'react-i18next';
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { updateControlPanelData } from "./ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice";
import { updateFormulaValues } from "core/utilities/formulaDialogUtilitis";
import { getToken } from "core/services/authService/authService";
import { sasApiRequest } from "core/services/authService/authConfig";
import { postFormulaExecutionRequest } from "core/services/executionService/queueExecutionRequest";
import { useMsal } from "@azure/msal-react";
import { resetSiplLiplValues, updateExpressionValue } from "../formulasDialog/store/formulasSlice";
import { setPropValue } from "core/utilities/dataModelUtilities";
import { displayFormulaIcon } from "pages/workflowManagement/useWorkspaceManagementSlice";

const useComputingTaskControlPanel = (props) => {

  const { instance } = useMsal();
  const [displayPanel, setDisplayPanel] = useState(false);
  const [panelToggle, setPanelToggle] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [open, setOpen] = useState(false);
  const [calutating, setCalutating] = useState(false);
  const [inputData, setInputData] = useState({});
  const [outputData, setOutputData] = useState({});
  const [getTaskDetails, { loading: loadingInOut }] = useLazyQuery(GET_TASK_DETAILS, { fetchPolicy: 'no-cache' });
  const [getTaskDetailsOut, { loading: loadingOut }] = useLazyQuery(GET_TASK_DETAILS_OUTPUT, { fetchPolicy: 'no-cache' });
  const initialData = { "input": {}, "output": {} };
  const [modelData, setModelData] = useState(initialData);
  const [executionStatus, setExecutionStatus] = useState(taskExecutionStatus.NotStarted);

  const [validateErrors, setValidateErrors] = useState(false);
  const [checkError, setCheckError] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorCounter, setErrorCounter] = useState(0);
  const [triggerCalulate, setTriggerCalulate] = useState(false);
  const [showVectorGenerator, setShowVectorGenerator] = useState(false);
  const [isVectorValidationRequired, setIsVectorValidationRequired] = useState(false);
  const [openConfirmationDialog, setConfirmationDialog] = useState(false);
  const [openMinMaxDialog, setOpenMinMaxDialog] = useState(false);
  const [newCalculateButtonVisible, setNewCalculateButtonVisible] = useState(false);
  const [discardDraftChanges] = useMutation(DISCARD_DRAFT_CHANGES);
  const [isLoading, setIsLoading] = useState(false);
  const [openSaveConfirmation, setSaveConfirmation] = useState(false);
  const [inputMetaData, setInputMetaData] = useState({});
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState("default");
  const [snackMessage, setSnackMessage] = useState("");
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
  const dispatch = useDispatch();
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

  /*
    To set ModelData to initialstate & API call for getting Workspace Control panel details
  */
  const initiateModelData = () => {
    setModelData(initialData);
    getTaskDetailsInOut();
  }

  useEffect(() => {
    setExecutionStatus(currentStatus);
    setModelData(JSON.parse(JSON.stringify(controlPanelData)));
  }, [currentStatus]);

  useEffect(() => {
    initiateModelData()
  }, [props.workspaceId, props.taskInstanceId, props.taskId]);

  useEffect(() => {
    if (props.node) {
      setDisplayPanel(true);
    } else {
      setDisplayPanel(false);
    }
  }, [props]);

  useEffect(() => {
    if (props?.getTaskNodeStatus && props?.getTaskNodeStatus?.task_instance_execution[0]?.task_instance_id === parseInt(props.taskInstanceId)) {
      setExecutionStatus(props?.getTaskNodeStatus?.task_instance_execution[0]?.execution_status);
      if (props?.getTaskNodeStatus?.task_instance_execution[0]?.execution_status === taskExecutionStatus.Success || props?.getTaskNodeStatus?.task_instance_execution[0]?.execution_status === taskExecutionStatus.Failed) {
        if (Object.keys(modelData.input).length !== 0) {
          getTaskDetailsOutput(modelData.input);
        }
      }
    }
  }, [props.getTaskNodeStatus]);

  useEffect(() => {
    if(inputMetaData !== {} && isOtherEquipmentsOrPhVoltageTask){
      let aliasesData = inputMetaData?.aliases
        ? Object.entries(inputMetaData?.aliases).reduce(
            (prev, curr) => ({ ...prev, [curr[0]]: curr[1].sourceValue }),
            {}
          )
        : {};
      let variablesData = inputMetaData?.formulas?.variables ? inputMetaData?.formulas?.variables.reduce(
        (prev, curr) => ({
          ...prev,
          [curr.name]: curr.value,
        }),
        {}
      ) : {};
      const siplValue = inputMetaData?.formulas?.[SIPL]?.formula !== null ? {[SIPL]: inputMetaData?.formulas?.[SIPL]} : {}
      const liplValue = inputMetaData?.formulas?.[LIPL]?.formula !== null ? {[LIPL]: inputMetaData?.formulas?.[LIPL]} : {}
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
        postFormulaExecutionRequest(token, payload)
          .then((res) => {
            dispatch(displayFormulaIcon(true))
            res.data?.success?.map((e,index)=> e?.expression !== null && dispatch(
              updateExpressionValue({
                Value: e?.error === NULL_BINDING ? EMPTY_VAL : e?.value,
                key: e?.expression !== "" ? e?.expression : index === 0 ? SIPL : LIPL,
                errorMessage: e?.error === NULL_BINDING ? null : e?.error,
              })
            ))
          })
          .catch((error) => {
            setVariant(ERROR);
            setSnackMessage(t("FailedAPI"));
            setOpenSnack(true);
          });
      });
    }
  }, [inputMetaData?.formulas, showFormulaDialog, openSaveConfirmation]);

  /**
   * Get Task Details for initial and well when status is success
   * 
   */
  const getTaskDetailsInOut = () => {
    setModelData(initialData);
    const nodeCopiedFromId = props?.node?.data?.copiedFrom
    getTaskDetails({
      variables: {
        "objects": {
          "workspace_id": props.workspaceId,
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
    setModelData({ input: input, output: {} });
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

  const handlePanelResponseData = (res, input) => {
    setModelData(initialData);
    setOutputUpdate(false);
    setOutputToggle(false);
    props.setIsDirty(false);
    if (res?.data?.get_task_instance_data?.length !== 0 && res?.data?.get_task_instance_data?.length !== undefined) {
      let isVector = res?.data?.get_task_instance_data[0].is_vector_validation;
      setIsVectorValidationRequired(isVector);
      let defaultValues = res.data.get_task_instance_data[0].default_value;
      
      if(defaultValues){
        defaultValues = defaultValues[props.taskId]?defaultValues[props.taskId]:null;
      }
      setModelDataWithDefaultValues(input !== null ? input : res.data.get_task_instance_data[0].in_jsonb, res.data.get_task_instance_data[0].out_jsonb,defaultValues);
      setInputMetaData(res?.data?.get_task_instance_data[0]?.in_metadata || {});
      setShowError(false);
      dispatch(updateControlPanelData({
        input: JSON.parse(JSON.stringify(res.data.get_task_instance_data[0].in_jsonb)),
        output: JSON.parse(JSON.stringify(res.data.get_task_instance_data[0].out_jsonb)),
      }));
      dispatch(resetSiplLiplValues())
      if (props?.getTaskNodeStatus?.task_instance_execution[0]?.task_instance_id !== parseInt(props.taskInstanceId)) {
        setExecutionStatus(res.data.get_task_instance_data[0].current_status);
      } else {
        if (props.taskId === MMT_TASKID) {
          setExecutionStatus(res.data.get_task_instance_data[0].current_status);
        } else {
          setExecutionStatus(props?.getTaskNodeStatus?.task_instance_execution[0]?.execution_status);
        }
      }
      setPreveseResponceData(res?.data?.get_task_instance_data[0]?.prev_execution_out_jsonb)
      setShowOutputToggle((res?.data?.get_task_instance_data[0]?.current_status == taskExecutionStatus.New && res?.data?.get_task_instance_data[0]?.prev_execution_status == taskExecutionStatus.Success) || (res?.data?.get_task_instance_data[0]?.current_status == taskExecutionStatus.Draft && res?.data?.get_task_instance_data[0]?.prev_execution_status == taskExecutionStatus.Success));

    } else if (!res?.data?.fn_discard_draft && res?.data?.fn_new_calculation?.length !== 0) {
      let isVector = res?.data?.fn_new_calculation[0].is_vector_validation;
      setIsVectorValidationRequired(isVector);
      setModelDataWithDefaultValues(input !== null ? input : res.data.fn_new_calculation[0].in_jsonb, res.data.fn_new_calculation[0].out_jsonb,null);
      setInputMetaData(res.data.fn_new_calculation[0]?.in_metadata);
      setShowError(false);

      if (props?.getTaskNodeStatus?.task_instance_execution[0]?.task_instance_id != parseInt(props.taskInstanceId)) {
        setExecutionStatus(res.data.fn_new_calculation[0].current_status);
      } else {
        setExecutionStatus(props?.getTaskNodeStatus?.task_instance_execution[0]?.execution_status);
      }
      setShowOutputToggle((res?.data?.fn_new_calculation[0]?.current_status === taskExecutionStatus.New && res?.data?.fn_new_calculation[0]?.prev_execution_status == taskExecutionStatus.Success) || (res?.data?.fn_new_calculation[0]?.current_status === taskExecutionStatus.Draft && res?.data?.fn_new_calculation[0]?.prev_execution_status == taskExecutionStatus.Success));
      setPreveseResponceData(res?.data?.fn_new_calculation[0]?.prev_execution_out_jsonb);
    } else if (res?.data?.fn_discard_draft?.length !== 0) {
      let isVector = res?.data?.fn_discard_draft[0].is_vector_validation;
      setIsVectorValidationRequired(isVector);
      setModelDataWithDefaultValues(input !== null ? input : res.data.fn_discard_draft[0].in_jsonb, res.data.fn_discard_draft[0].out_jsonb,null);
      setInputMetaData(res.data.fn_discard_draft[0]?.in_metadata ? res.data.fn_discard_draft[0]?.in_metadata : {});
      setShowError(false);
      if (props?.getTaskNodeStatus?.task_instance_execution[0]?.task_instance_id !== parseInt(props.taskInstanceId)) {
        setExecutionStatus(res?.data?.fn_discard_draft[0].current_status);
      } else {
        setExecutionStatus(props?.getTaskNodeStatus?.task_instance_execution[0]?.execution_status);
      }
      setShowOutputToggle((res?.data?.fn_discard_draft[0]?.current_status === taskExecutionStatus.New && res?.data?.fn_discard_draft[0]?.prev_execution_status === taskExecutionStatus.Success) || (res?.data?.fn_discard_draft[0]?.current_status === taskExecutionStatus.Draft && res?.data?.fn_discard_draft[0]?.prev_execution_status === taskExecutionStatus.Success));
      setPreveseResponceData(res?.data?.fn_discard_draft[0]?.prev_execution_out_jsonb);
    } else {
      setShowOutputToggle(false);
      setModelData(initialData);
    }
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

  const handleVectorResults = (vectorGeneratorSource) => {
    const inputModelDatawithVectors = updateParameterValues(modelData.input, vectorGeneratorSource)
    setModelData({ ...modelData, input: inputModelDatawithVectors });
  }
  /**
     * To Open the MinMax Dialog on Add Parameters click
  */
  const onAddParameterClick = () => {
    if (!props.saveButton) {
      setSaveConfirmation(!props.saveButton);
    }
    else {
      setOpenMinMaxDialog(true);
    }
  }

  const setModelDataWithDefaultValues = (input,output,defalutValues) => {
    if(defalutValues) {
      Object.entries(defalutValues).forEach(item=>{
       setPropValue(input, item[0]+'.value', item[1]);
      });
    }
    setModelData({ "input": input, "output": output });
  }

  

  const handleSaveConfirmation = () => {
    props.handleSaveClick();
    setOpenMinMaxDialog(true);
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

  const checkIsValid = () => {
    setCheckError(true);
    setTimeout(() => { setCheckError(false) }, 1000);
    return false;
  }

  const ValidateVectorErrors = () => {
    setValidateErrors(true);
    setTimeout(() => { setValidateErrors(false) }, 1000);
    return false;
  }

  const handlePanelClose = () => {
    if (props.isDirty === true) {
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
  }

  const handleShowHideVectorGenerator = (shouldShow) => {
    setShowVectorGenerator(shouldShow);
  }

  const handleDraftBtnClick = () => {
    setConfirmationDialog(true);
  }

  const handleDiscardDraft = () => {
    //discard all edges of the target node
    setTimeout(() => {
      setIsLoading(true);
      discardDraftChanges({
        variables: {
          "workspace_id": props.workspaceId,
          "task_instance_id": props.taskInstanceId
        }
      }).then((res) => {
        handlePanelResponseData(res, null);
        setIsLoading(false);
        setVariant(SUCCESS);
        setSnackMessage(t("DiscardDraftMsg"));
        setOpenSnack(true);
      })
      props.setIsDirty(false);
    }, 1000)
  }
  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
  };
  const handleCreepageVoltageSLD = () => {
    setCreepageVoltageSLD(true);
  };
  const handleCloseCreepageVoltageSLD = () => {
    setCreepageVoltageSLD(false);
  };

  /**
   * Toggle arrester dialog window
   */
  const handleArresterTableDialogPopup = () => {
    setShowArresterTable(false);
  }

  const handleFormulaDialogResults=(formulaExpressions)=>{
    const inputModelDatawithFormulas = updateFormulaValues(modelData.input,formulaExpressions)
    setModelData({...modelData,input:inputModelDatawithFormulas});
  }

  return {
    handleCloseCreepageVoltageSLD, handleCreepageVoltageSLD, creepageVoltageSLD, handleSnackClose, openSnack, variant, handleDiscardDraft, snackMessage, openConfirmationDialog, setConfirmationDialog, handleDraftBtnClick, handleVectorResults, modelData, anchorEl, open, panelToggle, calutating, displayPanel,
    handlePanelClose, handleExpandPanel, handleClickInfoEnter, handleClickInfoLeave, handleCalculate,
    handleCancelCalculate, setInputData, setOutputData, loadingInOut, loadingOut, executionStatus, checkIsValid, checkError,
    showError, setShowError, errorCounter, setErrorCounter, triggerCalulate, setTriggerCalulate, isVectorValidationRequired, showVectorGenerator, handleShowHideVectorGenerator, inputMetaData, setInputMetaData, newCalculateButtonVisible,
    setNewCalculateButtonVisible, handlePanelResponseData, isLoading, setIsLoading, onAddParameterClick, openMinMaxDialog, closeMinMaxDialog, handleSaveConfirmation, openSaveConfirmation, setSaveConfirmation,
    showOutputToggle, preveseResponceData, validateErrors, handleApiResponse, setIsMMTSubmit, isMMTSubmit, outputToggle, setOutputToggle, outputUpdate, setOutputUpdate, setShowOutputToggle, showFormulaDialog, setShowFormulaDialog, showArresterTable, setShowArresterTable, handleArresterTableDialogPopup, handleFormulaDialogResults, isOtherEquipmentsOrPhVoltageTask, formulaExpressions, showFormulaIcon
  };
};

export default useComputingTaskControlPanel;
