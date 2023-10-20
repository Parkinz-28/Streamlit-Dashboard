import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";
import { useLazyQuery } from "@apollo/client";
import {
  addDetailsToMetaData,
  getAliasesData,
  getAliasesDataWithAlias,
} from "../vectorGenerator/vectorGeneratorUtil";
import {
  addVariable,
  removeVariable,
  resetFormulas,
  makeFormDirty,
  updateExpressionValue,
  updateDeletedVariableName,
  updateExpressionName,
  updateVariable,
  updateVariableValue,
  updateVariableNameError,
  updateExpressionNameError,
  resetSiplLiplValues,
  loadSuggestedVariables,
  updateFormulaMetaData,
  loadInitialValues,
  deleteFormulaBindingAlias
} from "./store/formulasSlice";
import {
  ALIAS_END,
  EMPTY_VAL,
  LIPL,
  SIPL,
  ALIAS_START,
  STRING,
  CUSTOM,
  PIPE,
  COMMA,
  SIPLANDLIPLINITIALSTATE,
  NULL_BINDING,
  COMMON_CREEPAGE_PARAMETERS,
  ARRESTER,
  MCP_SYMMETRICAL_PARAMETERS,
  MCP_ASYMMETRICAL_PARAMETERS,
  MCP_CREEPAGE_SYMMETRICAL,
  MCP_CREEPAGE_ASYMMETRICAL,
  AC_DC_ARRESTER_AND_MCP_CREEPAGE_GROUP_IDS,
  SINGLE_SPACE,
  UNDER_SCORE,
  ALIASES,
  EMPTY_VALUE,
  OUTPUT_BINDING
} from "core/constants";
import { taskExecutionStatus } from 'core/enums';
import { useTranslation } from "react-i18next";
import {
  validateExpressionName,
  validateVariableName,
} from "core/utilities/formulaDialogUtilitis";
import { PREDEFINED_LIPL_SIPL_LIST, GET_PREDEFINED_VARIABLES, GET_TASK_DETAILS } from "core/services/dataService/workSpace/queries";
import { useQuery } from "@apollo/client";
import { postFormulaExecutionRequest } from "core/services/executionService/queueExecutionRequest";
import { sasApiRequest } from "core/services/authService/authConfig";
import { getToken } from "core/services/authService/authService";
import { stringSplitRegex, AlphaSpecialChar } from "core/utilities/regex";
import { deleteAlieseJsonData } from 'core/utilities/updateBindingDataUtilities';
import { parameterFilterRuleType } from "core/enums";

const useFormulasDialog = (props) => {
  const dispatch = useDispatch();
  const { instance } = useMsal();
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const initialTempData = {
    LIPL: "",
    SIPL: ""
  }
  const { loading: loadingPredefinedLiplSipl, data: predefinedLiplSiplData } =
    useQuery(PREDEFINED_LIPL_SIPL_LIST, {
      variables: {
        task_id: selectedTaskNodeDetails?.data?.taskId,
      },
      fetchPolicy: "network-only",
    });
  const [getTaskDetails] = useLazyQuery(GET_TASK_DETAILS, { fetchPolicy: 'no-cache' });
  const [getPredefinedVariables, { loading }] = useLazyQuery(GET_PREDEFINED_VARIABLES, { fetchPolicy: 'no-cache' });

  const { formulaVariables, formulaExpressions, formulaDirtyPopup,
    expressionDataLoader, validationIconDisplay,
    masterVariables, suggestedVariables, aliasesData } = useSelector(
      (state) => {
        const store = state.formulasStore;
        return {
          formulaVariables: store.variables,
          formulaExpressions: store.expressions,
          formulaDirtyPopup: store.isFromulaFormDirty,
          expressionDataLoader: store.dataLoader,
          validationIconDisplay: store.displayIcon,
          masterVariables: store.masterVariables,
          suggestedVariables: store.suggestedVariables,
          aliasesData: store.aliases
        }
      }
    );
  const workSpaceId = useSelector(
    (state) => state.workspaceStore.canvas.workSpace.workspaceId
  );

  const draftStatusOnFormulaClick = useSelector(
    (state) => state.formulasStore.initialDraftStatus
  )
  const workSpaceSliceId = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId
  );
  const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const [openDataBindingPopup, setOpenDataBindingPopup] = useState(false);
  const [openConfirmationDialog, setOpenConfirmationDialog] = useState(false);
  const [openCloseConfirmationDialog, setOpenCloseConfirmationDialog] = useState(false);
  const [sourceNodeName, setSourceNodeName] = useState("");
  const [unitValue, setUnitValue] = useState([]);
  const [bindingItemData, setBindingItemData] = useState(null);
  const [selectedParameterName, setSelectedParameterName] = useState("");
  const [selectedOrder, setSelectedOrder] = useState("");
  const [anchorEl, setAnchorEl] = useState(null);
  const [boundedPath, setBoundedPath] = useState({});
  const [editOrDeleteIndex, setEditOrDeleteIndex] = useState(-1);
  const [nodesAvailableForBinding, setNodesAvailableForBinding] = useState([]);
  const [isFormulaBinding, setIsFormulaBinding] = useState(false);
  const [tempData, setTempData] = useState(initialTempData);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  let verifySiplExpressionError = formulaExpressions[SIPL]?.errors === "";
  let verifyLiplExpressionError = formulaExpressions[LIPL]?.errors === "";
  let expressionErrorArray = [];
  const [savedAliases, setSavedAliases] = useState({});
  const [showExpanded, setShowExpanded] = useState(false);
  const [previousValueID, setPreviousValueID] = useState(-1);
  const inputMetaDataDetails = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.InputMetadata
  );
  const workSpaceDetails = useSelector((state) => state.workspaceStore.canvas.workSpace);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const availableNodesForBinding = workSpaceNodes.filter((e) => e?.id !== selectedTaskNodeDetails?.id);

  useEffect(() => {
    let requiredDetails = [];
    workSpaceDetails?.Nodes?.forEach((node) => {
      if (
        AC_DC_ARRESTER_AND_MCP_CREEPAGE_GROUP_IDS.includes(
          node?.data?.study_resource_group_id
        )
      ) {
        requiredDetails = [...new Set([node.data.taskId, ...requiredDetails])];
      }
    });
    getPredefinedVariables({
      variables: {
        "task_id": `{${requiredDetails.join(",")}}`
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      dispatch(loadSuggestedVariables({ masterVariables: res.data.master_list_variables[0].variable, suggestedVariables: res.data.predefined_variables[0].variable }))
    });

    dispatch(
      loadInitialValues({
        Variables: inputMetaDataDetails?.formulas?.variables || [],
        SIPL: (inputMetaDataDetails?.formulas?.[SIPL] && inputMetaDataDetails?.formulas?.[SIPL]?.formula !== null) ? inputMetaDataDetails.formulas?.[SIPL] : SIPLANDLIPLINITIALSTATE,
        LIPL: (inputMetaDataDetails?.formulas?.[LIPL] && inputMetaDataDetails?.formulas?.[LIPL]?.formula !== null) ? inputMetaDataDetails?.formulas?.[LIPL] : SIPLANDLIPLINITIALSTATE,
        initialDraftStatus: props.isDirty,
        aliases: inputMetaDataDetails.aliases
      })
    );
    setTempData({
      LIPL: inputMetaDataDetails?.formulas?.[LIPL]?.formula,
      SIPL: inputMetaDataDetails?.formulas?.[SIPL]?.formula,
    })
    setSavedAliases(inputMetaDataDetails.aliases ? JSON.parse(JSON.stringify(inputMetaDataDetails.aliases)) : {});
  }, []);

  useEffect(() => {
    expressionValueChanger();
  }, [expressionDataLoader]);

  // After selecting the variable from the variable list the value for selected variable is updated automatically
  const autoBindingForVariables = (variable, index) => {
    if (variable.startsWith(SIPL) || variable.startsWith(LIPL)) {
      const [variableName, nodeType] = variable.split(UNDER_SCORE); // A
      if (props.requiredVariableDetails?.[nodeType + UNDER_SCORE + ARRESTER]?.length === 1) {
        let value = props.requiredVariableDetails?.[nodeType + UNDER_SCORE + ARRESTER];
        getTaskDetails({
          variables: {
            "objects": {
              "workspace_id": workSpaceSliceId || props.workspaceId,
              "task_instance_id": value[0]?.data?.id,
              "task_id": value[0]?.data?.taskId,
            }
          }
        }, {
          fetchPolicy: 'network-only'
        })
          .then((res) => {
            Object.entries(res?.data?.get_task_instance_data[0]?.out_jsonb?.sipl_lipl_margins).forEach(([key, val]) => {
              const currentStatus = res?.data?.get_task_instance_data[0]?.current_status;
              const hasValidNode = currentStatus === taskExecutionStatus.Draft || currentStatus === taskExecutionStatus.Success || currentStatus === taskExecutionStatus.New
              if (key === `output_${variableName}` && typeof val === "object" && hasValidNode) {
                const newAliasesData = addDetailsToMetaData(aliasesData, `sipl_lipl_margins.${key}`, value[0]?.data?.id, val?.value?.value, val?.guiunit?.value, "", "", OUTPUT_BINDING);
                dispatch(updateVariableValue({ Value: `${ALIAS_START}${newAliasesData.newKey}${ALIAS_END}`, index, bindingKey: true }));
                dispatch(updateFormulaMetaData({ key: newAliasesData.newKey, value: newAliasesData.aliasesData}))
                getCanvasDetails.createEdgesFunction(value[0]?.data?.id)
              }
            });
          })
      }
      return;
    }
    if (COMMON_CREEPAGE_PARAMETERS.includes(variable)) {
      if (Object.keys(props.requiredVariableDetails).includes(MCP_CREEPAGE_SYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE)) && Object.keys(props.requiredVariableDetails).includes(MCP_CREEPAGE_ASYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE))) {
        return
      }
      if (Object.keys(props.requiredVariableDetails).includes(MCP_CREEPAGE_SYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE))) {
        if (props.requiredVariableDetails?.[MCP_CREEPAGE_SYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE)].length === 1) {
          let value = props.requiredVariableDetails?.[MCP_CREEPAGE_SYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE)];
          getTaskDetails({
            variables: {
              "objects": {
                "workspace_id": workSpaceSliceId || props.workspaceId,
                "task_instance_id": value[0]?.data?.id,
                "task_id": value[0]?.data?.taskId,
              }
            }
          }, {
            fetchPolicy: 'network-only'
          })
            .then((res) => {
              Object.entries(res?.data?.get_task_instance_data[0]?.out_jsonb?.outputs).forEach(([key, val]) => {
                if (key === variable && typeof val === "object") {
                  const newAliasesData = addDetailsToMetaData(aliasesData, `outputs.${key}`, value[0]?.data?.id, val?.value?.value, val?.guiunit?.value, "", "", OUTPUT_BINDING);
                  dispatch(updateVariableValue({ Value: `${ALIAS_START}${newAliasesData.newKey}${ALIAS_END}`, index, bindingKey: true }));
                  dispatch(updateFormulaMetaData({ key: newAliasesData.newKey, value: newAliasesData.aliasesData}))
                  getCanvasDetails.createEdgesFunction(value[0]?.data?.id)
                }
              });
            })
        }
        return;
      }
      if (Object.keys(props.requiredVariableDetails).includes(MCP_CREEPAGE_ASYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE))) {
        if (props.requiredVariableDetails?.[MCP_CREEPAGE_ASYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE)].length === 1) {
          let value = props.requiredVariableDetails?.[MCP_CREEPAGE_ASYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE)];
          getTaskDetails({
            variables: {
              "objects": {
                "workspace_id": workSpaceSliceId || props.workspaceId,
                "task_instance_id": value[0]?.data?.id,
                "task_id": value[0]?.data?.taskId,
              }
            }
          }, {
            fetchPolicy: 'network-only'
          })
            .then((res) => {
              Object.entries(res?.data?.get_task_instance_data[0]?.out_jsonb?.outputs).forEach(([key, val]) => {
                if (key === variable && typeof val === "object") {
                  const newAliasesData = addDetailsToMetaData(aliasesData, `outputs.${key}`, value[0]?.data?.id, val?.value?.value, val?.guiunit?.value, "", "", OUTPUT_BINDING);
                  dispatch(updateVariableValue({ Value: `${ALIAS_START}${newAliasesData.newKey}${ALIAS_END}`, index, bindingKey: true }));
                  dispatch(updateFormulaMetaData({ key: newAliasesData.newKey, value: newAliasesData.aliasesData}))
                  getCanvasDetails.createEdgesFunction(value[0]?.data?.id)
                }
              });
            })
        }
        return;
      }
    }
    if (Object.keys(props.requiredVariableDetails).includes(MCP_CREEPAGE_SYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE))
      && MCP_SYMMETRICAL_PARAMETERS.includes(variable)) {
      if (props.requiredVariableDetails?.[MCP_CREEPAGE_SYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE)].length === 1) {
        let value = props.requiredVariableDetails?.[MCP_CREEPAGE_SYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE)];
        getTaskDetails({
          variables: {
            "objects": {
              "workspace_id": workSpaceSliceId || props.workspaceId,
              "task_instance_id": value[0]?.data?.id,
              "task_id": value[0]?.data?.taskId,
            }
          }
        }, {
          fetchPolicy: 'network-only'
        })
          .then((res) => {
            Object.entries(res?.data?.get_task_instance_data[0]?.out_jsonb?.outputs).forEach(([key, val]) => {
              if (key === variable && typeof val === "object") {
                const newAliasesData = addDetailsToMetaData(aliasesData, `outputs.${key}`, value[0]?.data?.id, val?.value?.value, val?.guiunit?.value, "", "", OUTPUT_BINDING);
                dispatch(updateVariableValue({ Value: `${ALIAS_START}${newAliasesData.newKey}${ALIAS_END}`, index, bindingKey: true }));
                dispatch(updateFormulaMetaData({ key: newAliasesData.newKey, value: newAliasesData.aliasesData}))
                getCanvasDetails.createEdgesFunction(value[0]?.data?.id)
              }
            });
          })
        return;
      }
    }
    if (Object.keys(props.requiredVariableDetails).includes(MCP_CREEPAGE_ASYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE))
      && MCP_ASYMMETRICAL_PARAMETERS.includes(variable)) {
      if (props.requiredVariableDetails?.[MCP_CREEPAGE_ASYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE)].length === 1) {
        let value = props.requiredVariableDetails?.[MCP_CREEPAGE_ASYMMETRICAL.replaceAll(SINGLE_SPACE, UNDER_SCORE)];
        getTaskDetails({
          variables: {
            "objects": {
              "workspace_id": workSpaceSliceId || props.workspaceId,
              "task_instance_id": value[0]?.data?.id,
              "task_id": value[0]?.data?.taskId,
            }
          }
        }, {
          fetchPolicy: 'network-only'
        })
          .then((res) => {
            Object.entries(res?.data?.get_task_instance_data[0]?.out_jsonb?.outputs).forEach(([key, val]) => {
              if (key === variable && typeof val === "object") {
                const newAliasesData = addDetailsToMetaData(aliasesData, `outputs.${key}`, value[0]?.data?.id, val?.value?.value, val?.guiunit?.value, "", "", OUTPUT_BINDING);
                dispatch(updateVariableValue({ Value: `${ALIAS_START}${newAliasesData.newKey}${ALIAS_END}`, index, bindingKey: true }));
                dispatch(updateFormulaMetaData({ key: newAliasesData.newKey, value: newAliasesData.aliasesData}))
                getCanvasDetails.createEdgesFunction(value[0]?.data?.id)
              }
            });
          })
        return;
      }
    }
  }
  const cancelClickHandler = () => {
    if (formulaDirtyPopup) {
      setOpenCloseConfirmationDialog(true);
    } else {
      closeFormulaDialog();
    }
  };

  const closeFormulaDialog = () => {
    draftStatusOnFormulaClick ? props.setIsDirty(true) : props.setIsDirty(false);
    props.setShowFormulaDialog(false);
    if (JSON.stringify(savedAliases) !== JSON.stringify(aliasesData)) {
      if (Object.keys(savedAliases).length === 0) {
        Object.values(aliasesData || {}).forEach((alias) => {
          getCanvasDetails.deleteEdgesFunction(alias?.sourceNodeId);
        })
      }
      else {
        const newAliases = Object.keys(aliasesData);
        const oldAliases = Object.keys(savedAliases);
        newAliases?.forEach((alias) => {
          if (!oldAliases?.includes(alias)) {
            getCanvasDetails.deleteEdgesFunction(aliasesData[alias]?.sourceNodeId);
          }
        })
      }
    }
    dispatch(resetFormulas());
  };
  const verifyAllInputs = (formulaVariable) => {
    formulaVariable.map((e, index) => {
      let errorMessage = validateVariableName(e.name, index, formulaVariable, suggestedVariables, masterVariables);
      dispatch(updateVariableNameError({ errorMessage, index }));
    });
  };

  const expressionValueChanger = () => {
    dispatch(resetSiplLiplValues())
    expressionErrorArray = [];
    const aliases = aliasesData
      ? Object.entries(aliasesData).reduce(
        (prev, curr) => ({ ...prev, [curr[0]]: (curr[1]?.sourceValue === "" || curr[1]?.sourceValue === EMPTY_VAL) ? EMPTY_VAL : curr[1]?.sourceValue }),
        {}
      )
      : {};
    const variablesData = formulaVariables.reduce(
      (prev, curr) => ({
        ...prev,
        [curr?.name]: curr?.value,
      }),
      {}
    );
    const expressionData = Object.entries(formulaExpressions).reduce(
      (prev, curr) => {
        if (("formula" in curr[1]) && curr[1]?.formula !== null) {
          return { ...prev, [curr[0]]: curr[1] }
        } else
          return { ...prev };
      },
      {}
    );
    const payload = {
      alias: aliases,
      variables: variablesData,
      expression: expressionData,
    };

    getToken(instance, sasApiRequest)
      .then((data) => {
        const token = data?.accessToken;
        postFormulaExecutionRequest(token, payload)
          .then((res) => {
            res.data?.success?.map((e) => e?.expression !== null && e?.formula !== null && e?.error !== "" && e?.error !== NULL_BINDING && expressionErrorArray.push(e.error));
            res.data?.success?.map((e) => e?.expression !== null && dispatch(
              updateExpressionValue({
                Value: e?.error === NULL_BINDING ? EMPTY_VAL : e?.value,
                key: e?.expression,
                errorMessage: e?.error === NULL_BINDING ? null : e?.error,
              })
            ))
          })
          .catch((error) => { });
      })
      .catch((error) => { });
  };

  const submitClickHandler = () => {
    expressionErrorArray = [];
    const verifyVariableError =
      formulaVariables.filter((e) => e.errors !== "").length > 0;
    const aliases = aliasesData
      ? Object.entries(aliasesData).reduce(
        (prev, curr) => ({ ...prev, [curr[0]]: (curr[1]?.sourceValue === "" || curr[1]?.sourceValue === EMPTY_VAL) ? EMPTY_VAL : curr[1]?.sourceValue }),
        {}
      )
      : {};
    const variablesData = formulaVariables.reduce(
      (prev, curr) => ({
        ...prev,
        [curr?.name]: curr?.value,
      }),
      {}
    );
    const expressionData = Object.entries(formulaExpressions).reduce(
      (prev, curr) => {
        if (("formula" in curr[1]) && curr[1]?.formula !== null) {
          return { ...prev, [curr[0]]: curr[1] }
        } else
          return { ...prev };
      },
      {}
    );
    const payload = {
      alias: aliases,
      variables: variablesData,
      expression: expressionData,
    };

    getToken(instance, sasApiRequest)
      .then((data) => {
        const token = data?.accessToken;
        postFormulaExecutionRequest(token, payload)
          .then((res) => {
            dispatch(resetSiplLiplValues())
            res.data?.success?.map((e) => e?.expression !== null && e?.formula !== null && e?.error !== "" && e?.error !== NULL_BINDING && expressionErrorArray.push(e?.error));
            res.data?.success?.map((e) => e?.expression !== null && dispatch(
              updateExpressionValue({
                Value: e?.error === NULL_BINDING ? EMPTY_VAL : e?.value,
                key: e?.expression,
                errorMessage: e?.error === NULL_BINDING ? null : e?.error,
              })
            ))
            if (verifyVariableError || expressionErrorArray.length > 0) {
              verifyAllInputs(formulaVariables);
            } else {
              const updatedFormulaData = {
                variables: formulaVariables,
                ...formulaExpressions,
              };
              props.setInputMetaData({
                ...props.inputMetaData,
                formulas: updatedFormulaData,
              });
              let expressionValues = res?.data?.success || []
              props.setFormulaDialogResults(expressionValues, formulaVariables, aliasesData);
              props.setShowFormulaDialog(false);
              dispatch(resetFormulas());
            }
          })
          .catch((error) => { });
      })
      .catch((error) => { });
  };

  const addVariableClickHandler = () => {
    let idNumber;
    if (formulaVariables.length > 0) {
      const lastVariable = formulaVariables.slice(-1);
      idNumber = +lastVariable[0].order + 1;
    } else {
      idNumber = 1;
    }
    dispatch(addVariable(idNumber));
    props.setIsDirty(true);
  };

  const removeVariableClickHandler = (index) => {
    let formulaVariablesDuplicate = [...formulaVariables];
    formulaVariablesDuplicate.splice(index, 1);
    const deleteEdgesFunction = getCanvasDetails?.deleteEdgesFunction;
    deleteAlieseJsonData(ALIASES, formulaVariables[index]?.value, props.inputMetaData, deleteEdgesFunction);
    dispatch(removeVariable({ value: formulaVariablesDuplicate }));
    dispatch(
      updateDeletedVariableName([...formulaVariables].splice(index, 1).pop())
    );
    verifyAllInputs(formulaVariablesDuplicate);
    setShowExpanded(false);
    props.setIsDirty(true);
  };

  const clearAllClickHandler = () => {
    let allNodeIds = []
    let AllKeys = []
    let path = ALIASES
    let multipleBinding = true
    let deleteEdgesFunction = getCanvasDetails?.deleteEdgesFunction;
    // code for getting node aliases from metadata
    let inputMetaDataCopy = { ...props.inputMetaData };

    path = path?.split(".");
    for (let i = 0; i < path.length; i++) {
      const key = path[i];

      if (!inputMetaDataCopy.hasOwnProperty(key)) {
        inputMetaDataCopy[key] = {};
      }
      inputMetaDataCopy = inputMetaDataCopy[key];
    }

    // to get the different nodeID for which we need to delete the edges we are finding alias 
    formulaVariables.forEach((formula) => {
      if (formula?.value.toString().includes(ALIAS_START)) {
        AllKeys.push(formula?.value.replace("[[", "").replace("]]", ""));
      }
    });

    // here with the help of aliases we can get node id
    for (const key of AllKeys) {
      if (inputMetaDataCopy.hasOwnProperty(key)) {
        let sourceId = inputMetaDataCopy[key].sourceNodeId;
        allNodeIds.push(sourceId);
      }
    }
    deleteEdgesFunction(allNodeIds)

    //deleteAliesJson data from metadata
    formulaVariables.forEach((formula) => {
      if (formula?.value.toString().includes(ALIAS_START)) {
        deleteAlieseJsonData(ALIASES, formula?.value, props.inputMetaData, deleteEdgesFunction, multipleBinding);
      }
    });

    dispatch(resetFormulas());
    dispatch(makeFormDirty(true));
    setTempData(initialTempData);
    props.setIsDirty(true);
  };


  const updateVariableName = (Name, index) => {
    dispatch(updateVariable({ Name, index }));
    if(!showExpanded){
      autoBindingForVariables(Name, index);
    }
    props.setIsDirty(true);
  };

  const updateVariableVal = (Value, index) => {
    // if (isNaN(Value)) return;
    if (AlphaSpecialChar.test(Value)) return;
    dispatch(updateVariableValue({ Value, index, bindingKey: false }));
    props.setIsDirty(true);
  };

  const filteringRequiredNodes = (name) => {
    if (name.trim().startsWith(LIPL) || name.trim().startsWith(SIPL)) {
      setIsFormulaBinding(true);
      let key = name.split(UNDER_SCORE).pop();
      let outputArray = availableNodesForBinding.filter((e) => (e?.data?.taskName?.trim().startsWith(`${key} ${ARRESTER}`)));
      return outputArray
    } else {
      if (COMMON_CREEPAGE_PARAMETERS.includes(name.trim())) {
        setIsFormulaBinding(true);
        let outputArray = availableNodesForBinding.filter((e) => (e?.data?.taskName === MCP_CREEPAGE_SYMMETRICAL || e?.data?.taskName === MCP_CREEPAGE_ASYMMETRICAL));
        return outputArray
      } else if (MCP_SYMMETRICAL_PARAMETERS.includes(name.trim())) {
        setIsFormulaBinding(true);
        let outputArray = availableNodesForBinding.filter((e) => (e?.data?.taskName === MCP_CREEPAGE_SYMMETRICAL));
        return outputArray
      } else if (MCP_ASYMMETRICAL_PARAMETERS.includes(name.trim())) {
        setIsFormulaBinding(true);
        let outputArray = availableNodesForBinding.filter((e) => (e?.data?.taskName === MCP_CREEPAGE_ASYMMETRICAL));
        return outputArray
      }
    }
  }

  const bindingIconClickHandler = (e) => {
    setSelectedParameterName(e?.name);
    setSelectedOrder(e?.order);
    let requiredVariableList = suggestedVariables?.includes(e?.name) ? filteringRequiredNodes(e?.name) : availableNodesForBinding;
    setNodesAvailableForBinding([...requiredVariableList])
    setOpenDataBindingPopup(true);
  };

  const boundDataCallBack = (
    data,
    path,
    sourceParamValue,
    sourceParamUnitValue,
    sourceNodeId,
    taskName,
    origin
  ) => {
    let pathWithOutNodeLabel = "";
    if (taskName !== "" && taskName !== undefined) {
      let taskIndex = path.indexOf(taskName);
      if (taskIndex !== -1) {
        pathWithOutNodeLabel = path.slice(taskIndex + taskName.length);
      }
      let index = pathWithOutNodeLabel.indexOf(".");
      if (index !== -1) {
        pathWithOutNodeLabel =
          pathWithOutNodeLabel.slice(0, index) +
          pathWithOutNodeLabel.slice(index + 1); // Removes the character at the found index
      }
    }
    const newAliasesData = addDetailsToMetaData(
      aliasesData,
      pathWithOutNodeLabel,
      sourceNodeId,
      sourceParamValue,
      sourceParamUnitValue,
      "",
      "",
      origin
    )
    const index = formulaVariables.findIndex((e) => e.order === selectedOrder);
    dispatch(updateVariableValue({ Value: `${ALIAS_START}${newAliasesData.newKey}${ALIAS_END}`, index, bindingKey: true }));
    dispatch(updateFormulaMetaData({ key: newAliasesData.newKey, value: newAliasesData.aliasesData}))
    setUnitValue([]);
    setIsFormulaBinding(false);
    setOpenDataBindingPopup(false);
    props.setIsDirty(true);
    dispatch(resetSiplLiplValues());
    setSourceNodeName('');
  };

  const resolveBoundedPath = (item) => {
    const aliaseData = getAliasesDataWithAlias(item, aliasesData);
    const result = workSpaceNodes.filter(
      (e) => e.data.id == aliaseData.sourceNodeId
    );
    return `${result[0]?.data?.label}.${aliaseData?.path}(${(aliaseData?.sourceValue || aliaseData?.sourceValue === 0) ? aliaseData?.sourceValue : EMPTY_VAL
      } ${aliaseData?.sourceUnit})`;
  };

  const variableSuggestions = (val) => {
    if (typeof val !== STRING || val.trim() === "") return null;
    const availableVariables = formulaVariables.map((e) => {
      if (e?.name !== "") {
        return e.name
      }
    })
    const foundValues = [...suggestedVariables].filter((variable) => {
      if (!availableVariables.includes(variable)) {
        return variable
      }
    }).filter(
      (variable) => variable?.startsWith(val)
    );
    if (foundValues.length === 0) return null;
    const sorted = [...foundValues].sort((a, b) => {
      return a.localeCompare(b, undefined, { sensitivity: 'base' });
    });
    return sorted.map((e, index) => ({ id: index + 1, label: e }));
  }

  // function to get the suggestion list when clicked on variable input
  const getVariableSuggestions = (val, index) => {
    setPreviousValueID(index);
    if (suggestedVariables.length > 0) {
      setShowExpanded(true);
    }
    else {
      setShowExpanded(false);
    }
  }

  // function to handle on click of a suggestion list of variable input
  const handleSelectedVariableSelection = (val, index) => {
    dispatch(updateVariable({ Name: val.label, index }));
    autoBindingForVariables(val.label, index)
    let formulaVariablesCopy = JSON.parse(JSON.stringify(formulaVariables))
    formulaVariablesCopy[index].name = val.label
    verifyAllInputs(formulaVariablesCopy);
    setShowExpanded(false);
  }
  const expressionSuggestion = (value, key) => {
    let searchText = ""
    const tempExpressionData = tempData[key] && tempData[key].split(stringSplitRegex);
    const expressionInput = value.split(stringSplitRegex);
    const diffIndex = tempExpressionData?.findIndex((e,index) => e !== expressionInput[index]);
    expressionInput.forEach((e, index) => {
      if (tempExpressionData === undefined || tempExpressionData === EMPTY_VALUE) {
        return searchText = e
      }
      if (tempExpressionData && tempExpressionData[index] !== e) {
        return searchText = e
      }
    })
    if (typeof searchText !== STRING || searchText.trim() === "") return null;
    const predefinedListFromDB =
      predefinedLiplSiplData?.predefined_expression?.find(
        (e) => e.param_name === key
      );
    const modifiedPredefinedList = predefinedListFromDB?.expression_val.map(
      (e) => {
        if (e !== CUSTOM) return { name: e.replaceAll(PIPE, COMMA) };
      }
    );
    const availableFormulaVariables = formulaVariables.filter((e) => e?.errors === "")
    const foundValues = [...modifiedPredefinedList, ...availableFormulaVariables].filter(
      (e) => e?.name?.startsWith(searchText)
    );
    if (foundValues.length === 0) return null;

    let beforeVal = EMPTY_VAL;
    let afterVal = EMPTY_VAL;
    
    if (diffIndex === expressionInput.length - 1) {
      beforeVal = expressionInput.slice(0, expressionInput.length - 1).join("");
      return foundValues.map((e, index) => ({
        id: index + 1,
        label: e.name,
        value: beforeVal + e.name,
      }));
    } else if (diffIndex === 0) {
      afterVal = expressionInput.slice(1, expressionInput.length).join("");
      return foundValues.map((e, index) => ({
        id: index + 1,
        label: e.name,
        value: e.name + afterVal,
      }));
    } else if (diffIndex < expressionInput.length && diffIndex > 0) {
      beforeVal = expressionInput.slice(0, diffIndex).join("");
      afterVal = expressionInput
        .slice(diffIndex + 1, expressionInput.length)
        .join("");
      return foundValues.map((e, index) => ({
        id: index + 1,
        label: e.name,
        value: beforeVal + e.name + afterVal,
      }));
    }
    return foundValues.map((e, index) => ({ id: index + 1, label: e.name, value: e.name}));
  };

  const expressionNameOnChangeHandler = (Name, key) => {
    let previousValue = tempData;
    const predefinedListFromDB =
      predefinedLiplSiplData?.predefined_expression?.find(
        (e) => e.param_name === key
      );
    const modifiedPredefinedList = predefinedListFromDB?.expression_val.map(
      (e) => {
        if (e !== CUSTOM) return { name: e.replaceAll(PIPE, COMMA) };
      }
    );
    const availableFormulaVariables = formulaVariables.filter((e) => e?.errors === "")
    const foundValues = [...modifiedPredefinedList, ...availableFormulaVariables].find((e) => e?.name === Name);
    if (!foundValues) {
      const tempExpressionData = previousValue[key] && previousValue[key].split(stringSplitRegex);
      const expressionInput = Name.split(stringSplitRegex);
      expressionInput.forEach((e, index) => {
        if (tempExpressionData === undefined) {
          setSelectedIndex(index)
        }
        if (tempExpressionData && tempExpressionData[index] !== e) {
          setSelectedIndex(index)
        }
      })
    }
    if ((previousValue[key] === null || (previousValue[key] && previousValue[key].split(stringSplitRegex).length < 2)) && Name.split(stringSplitRegex).length <= 2) {
      let enteredName = Name?.toString().length > 0 ? Name : null;
      dispatch(updateExpressionName({ Name: enteredName, key }));
      setTempData({ ...tempData, [key]: Name.trim().length === 0 ? undefined : enteredName });
    } else if (foundValues && (previousValue[key] && previousValue[key].split(stringSplitRegex).filter((e) => e !== "").length > 2)) {
      let previousValueArray = previousValue[key].split(stringSplitRegex);
      previousValueArray[selectedIndex] = Name;
      let enteredName = previousValueArray.join("")
      dispatch(updateExpressionName({ Name: enteredName, key }));
      setTempData({ ...tempData, [key]: enteredName });
    } else {
      let enteredName = Name?.toString().length > 0 ? Name : null;
      dispatch(updateExpressionName({ Name: enteredName, key }));
      setTempData({ ...tempData, [key]: Name.trim().length === 0 ? undefined : enteredName });
    }
    props.setIsDirty(true);
  };

  const expressionNameOnBlurHandler = (name, key) => {
    let errorMessage = validateExpressionName(name, formulaVariables);
    dispatch(updateExpressionNameError({ key: key, errorMessage }));
  };

  const variableNameOnBlurHandler = (value, index) => {
    verifyAllInputs(formulaVariables);
    let errorMessage = validateVariableName(value, index, formulaVariables, suggestedVariables, masterVariables);
    if (formulaVariables[index]?.value === "" && !errorMessage) {
      autoBindingForVariables(value, index)
    }
  };

  const onEditBindingHandler = () => {
    setOpenDataBindingPopup(true);
  };

  const onDeleteBindingHandler = () => {
    dispatch(
      updateVariableValue({
        Value: "",
        index: editOrDeleteIndex,
        bindingKey: false,
      })
    );
    dispatch(deleteFormulaBindingAlias(bindingItemData?.value?.value));
    const deleteEdgesFunction = getCanvasDetails?.deleteEdgesFunction;
    deleteAlieseJsonData(ALIASES, bindingItemData?.value?.value, props.inputMetaData, deleteEdgesFunction);
    resetBindingData();
    props.setIsDirty(true);
  };

  const handleBindingRightClick = (evt, obj, index) => {
    evt.preventDefault();
    setAnchorEl(evt.target.parentElement);
    const aliaseData = getAliasesDataWithAlias(obj.value, aliasesData);
    const result = workSpaceNodes.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    const parameterValues = {
      value: {
        value: obj.value,
        isBinding: true,
        unit_conversion: {
          operand: 1
        }
      },
    };
    setSelectedOrder(obj?.order);
    setEditOrDeleteIndex(index);
    setSelectedParameterName(obj.name);
    setBindingItemData({ ...parameterValues });
    setSourceNodeName(result?.data?.label);
    setUnitValue([]);
    let requiredVariableList = suggestedVariables?.includes(obj?.name) ? filteringRequiredNodes(obj?.name) : availableNodesForBinding;
    setNodesAvailableForBinding([...requiredVariableList])
  };

  const handleBindingNavigation = (index) => {
    setEditOrDeleteIndex(index);
    if (formulaDirtyPopup || props.isDirty) {
      setOpenConfirmationDialog(true);
    } else {
      closingBindingPopup(index);
    }
  };

  const closingBindingPopup = (index) => {
    const parameterValue =
      formulaVariables[editOrDeleteIndex]?.value ||
      formulaVariables[index]?.value;
    const aliaseData = getAliasesDataWithAlias(parameterValue, aliasesData);
    const result = workSpaceNodes.find((data) => {
      return data?.id == aliaseData?.sourceNodeId;
    });
    props.setSearchParams({ expand: result?.data?.label.toLowerCase() });
    props.setIsDirty(false)
    props.setShowFormulaDialog(false);
    setEditOrDeleteIndex(-1);
    dispatch(resetFormulas())
  };

  const resetBindingData = () => {
    setEditOrDeleteIndex(-1);
    setSelectedParameterName("");
    setBindingItemData({});
    setSourceNodeName("");
    setBoundedPath("");
    setUnitValue([]);
  };

  const evaluateClickHandler = () => {
    expressionValueChanger();
  };

  return {
    formulaVariables,
    addVariableClickHandler,
    cancelClickHandler,
    removeVariableClickHandler,
    openDataBindingPopup,
    setOpenDataBindingPopup,
    sourceNodeName,
    setSourceNodeName,
    unitValue,
    setUnitValue,
    bindingItemData,
    setBindingItemData,
    clearAllClickHandler,
    updateVariableName,
    updateVariableVal,
    bindingIconClickHandler,
    selectedParameterName,
    submitClickHandler,
    boundDataCallBack,
    resolveBoundedPath,
    formulaExpressions,
    expressionSuggestion,
    variableSuggestions,
    expressionNameOnChangeHandler,
    expressionNameOnBlurHandler,
    variableNameOnBlurHandler,
    boundedPath,
    anchorEl,
    setAnchorEl,
    onEditBindingHandler,
    onDeleteBindingHandler,
    handleBindingRightClick,
    handleBindingNavigation,
    openConfirmationDialog,
    setOpenConfirmationDialog,
    closingBindingPopup,
    evaluateClickHandler,
    loadingPredefinedLiplSipl,
    verifySiplExpressionError,
    verifyLiplExpressionError,
    validationIconDisplay,
    openCloseConfirmationDialog,
    setOpenCloseConfirmationDialog,
    closeFormulaDialog,
    nodesAvailableForBinding,
    isFormulaBinding,
    getVariableSuggestions,
    suggestedVariables,
    inputRef,
    showExpanded,
    handleSelectedVariableSelection,
    previousValueID,
    setShowExpanded,
    aliasesData,
    workSpaceId,
    selectedTaskNodeDetails,
    setIsFormulaBinding
  };
};

export default useFormulasDialog;
