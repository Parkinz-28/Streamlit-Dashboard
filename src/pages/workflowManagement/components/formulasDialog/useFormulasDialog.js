import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";
import { useLazyQuery } from "@apollo/client";
import {
  addDetailsToMetaData,
  getAliasesDataWithAlias,
  resolveAliases,
  isSourceNodeAvailable
} from "../vectorGenerator/vectorGeneratorUtil";
import {
  addVariable,
  removeVariable,
  resetFormulas,
  makeFormDirty,
  updateDeletedVariableName,
  updateFormulaVariable,
  updateVariableValue,
  updateExpressionNameError,
  loadSuggestedVariables,
  updateFormulaMetaData,
  loadInitialValues,
  deleteFormulaBindingAlias,
  submitForm,
  resetFormSubmittion,
  updateExpressions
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
  EMPTY_VALUE,
  OUTPUT_BINDING,
  CIRCULAR_CONNECTION,
  ORIGINS,
  SOURCENODEID
} from "@core/constants";
import { taskExecutionStatus } from '@core/enums';
import { useTranslation } from "react-i18next";
import {
  validateExpressionName,
} from "@core/utilities/formulaDialogUtilitis";
import { PREDEFINED_LIPL_SIPL_LIST, GET_PREDEFINED_VARIABLES, GET_TASK_DETAILS } from "@core/services/dataService/workSpace/queries";
import { useQuery } from "@apollo/client";
import { postFormulaEvaluationRequest } from "@core/services/executionService/formulaEvaluationRequest";
import { sasApiRequest } from "@core/services/authService/authConfig";
import { getToken } from "@core/services/authService/authService";
import { stringSplitRegex, AlphaSpecialChar, specialCharacterRegex, alphanumericRegex } from "@core/utilities/regex";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { setControlPanelDirty } from "../store/workspaceSlice";
import { useSearchParams } from "react-router-dom";

const useFormulasDialog = (props) => {
  const dispatch = useDispatch();
  const { instance } = useMsal();
  const { t } = useTranslation();
  const { displayErrorSnackBar } = useSnackBarService();
  const inputRef = useRef(null);
  const inputExpressionRef = useRef(null);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const initialTempData = {
    LIPL: "",
    SIPL: ""
  }
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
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
    validationIconDisplay,
    masterVariables, suggestedVariables, suggestedVariablesSource, aliasesData, isFormSubmitted } = useSelector(
      (state) => {
        const store = state.formulasStore;
        return {
          formulaVariables: store.variables,
          formulaExpressions: store.expressions,
          formulaDirtyPopup: store.isFromulaFormDirty,
          validationIconDisplay: store.displayIcon,
          masterVariables: store.masterVariables,
          suggestedVariables: store.suggestedVariables?.map((v) => v?.variable) || [],
          suggestedVariablesSource: store.suggestedVariables || [],
          aliasesData: store.aliases,
          isFormSubmitted: store.isFormSubmitted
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
  const [selectedParameterFilter, setSelectedParameterFilter] = useState({ origin: ORIGINS.output, parameterKey: null });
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
  const [showExpressionExpanded, setShowExpressionExpanded] = useState(false);
  const [previousValueID, setPreviousValueID] = useState(-1);
  const [presentExpressionIndex, setPresentExpressionIndex] = useState("");
  const [tempExpressions, setTempExpressions] = useState();
  const [displayEdit, setDisplayEdit] = useState(true);
  const [ , setSearchParams] = useSearchParams();

  const inputMetaDataDetails = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.InputMetadata
  );
  const workSpaceDetails = useSelector((state) => state.workspaceStore.canvas.workSpace);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const availableNodesForBinding = workSpaceNodes.filter((e) => e?.id !== selectedTaskNodeDetails?.id);
  const defaultExpressions = {
    SIPL: SIPLANDLIPLINITIALSTATE,
    LIPL: SIPLANDLIPLINITIALSTATE,
  }
  const isFormulaExpressionDirty = useSelector((state) => state.formulasStore.isFromulaFormDirty);

  useEffect(() => {
    if (isFormulaExpressionDirty) {
        window.addEventListener("beforeunload", handleLeavePage);
    }
    return () => {
        window.removeEventListener("beforeunload", handleLeavePage);
    };
}, [isFormulaExpressionDirty]);

    // function to check for dirty and display popup when user tries to refresh page
    const handleLeavePage = (e) => {
      let confirmationMessage = t("WorkspaceDirtyWarningMsg");
      e.returnValue = confirmationMessage;
      return confirmationMessage;
    };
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
        "workspaceid": workSpaceSliceId || workSpaceId,
        "taskinstanceid": selectedTaskNodeDetails?.id
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      const suggestedVariables = res.data.predefined_variables;
      dispatch(loadSuggestedVariables({ masterVariables: res.data.master_list_variables[0].variable, suggestedVariables }))
    })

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
    setTempExpressions({
      LIPL: inputMetaDataDetails?.formulas?.[LIPL],
      SIPL: inputMetaDataDetails?.formulas?.[SIPL],
    })
  }, []);

  useEffect(() => {
    if (isFormSubmitted) {
      dispatch(resetFormSubmittion());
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
      const expressionData = Object.entries(tempExpressions).reduce(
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
          postFormulaEvaluationRequest(token, payload)
            .then((res) => {
              setTempExpressions((prevValue) => ({
                ...prevValue,
                [SIPL]: { ...prevValue[SIPL], errors: EMPTY_VALUE },
                [LIPL]: { ...prevValue[LIPL], errors: EMPTY_VALUE }
              }));
              res.data?.success?.map((e) => e?.expression !== null && e?.formula !== null && e?.error !== "" && e?.error !== NULL_BINDING && expressionErrorArray.push(e?.error));
              res.data?.success?.map((e) => e?.expression !== null && setTempExpressions((prev, curr) => {
                return {
                  ...prev,
                  [e?.expression]: {
                    ...prev[e?.expression],
                    errors:
                      e?.error === NULL_BINDING ? EMPTY_VALUE : e?.error,
                    value: e?.error === NULL_BINDING ? EMPTY_VAL : e?.value,
                  },
                };
              })
              )
              if (verifyVariableError || expressionErrorArray.length > 0) {
                return;
              } else {
                let expressionValues = res?.data?.success || [];
                props.setFormulaDialogResults(expressionValues, formulaVariables, aliasesData);
                props.setShowFormulaDialog(false);
                dispatch(updateExpressions(tempExpressions))
                setTempExpressions({});
              }
            })
            .catch((error) => { });
        })
        .catch((error) => { });
    }
  }, [isFormSubmitted]);
  // After selecting the variable from the variable list the value for selected variable is updated automatically
  const autoBindingForVariables = (variable, index) => {
    if (variable.startsWith(SIPL) || variable.startsWith(LIPL)) {
      const [variableName, nodeType] = variable.split(UNDER_SCORE); // A
      if (props.requiredVariableDetails?.[nodeType + UNDER_SCORE + ARRESTER]?.length === 1) {
        let value = props.requiredVariableDetails?.[nodeType + UNDER_SCORE + ARRESTER];
        getTaskDetails({
          variables: {
            "objects": {
              "workspace_id": workSpaceSliceId || workSpaceId,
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
                dispatch(updateFormulaMetaData({ key: newAliasesData.newKey, value: newAliasesData.aliasesData }))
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
                "workspace_id": workSpaceSliceId || workSpaceId,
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
                  dispatch(updateFormulaMetaData({ key: newAliasesData.newKey, value: newAliasesData.aliasesData }))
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
                "workspace_id": workSpaceSliceId || workSpaceId,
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
                  dispatch(updateFormulaMetaData({ key: newAliasesData.newKey, value: newAliasesData.aliasesData }))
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
              "workspace_id": workSpaceSliceId || workSpaceId,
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
                dispatch(updateFormulaMetaData({ key: newAliasesData.newKey, value: newAliasesData.aliasesData }))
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
              "workspace_id": workSpaceSliceId || workSpaceId,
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
                dispatch(updateFormulaMetaData({ key: newAliasesData.newKey, value: newAliasesData.aliasesData }))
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
  };

  const expressionValueChanger = () => {
    setTempExpressions((prevValue) => ({
      ...prevValue,
      [SIPL]: { ...prevValue[SIPL], errors: EMPTY_VALUE },
      [LIPL]: { ...prevValue[LIPL], errors: EMPTY_VALUE }
    }));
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
    const expressionData = Object.entries(tempExpressions).reduce(
      (prev, curr) => {
        if (("formula" in curr[1]) && curr[1]?.formula !== null) {
          return { ...prev, [curr[0]]: curr[1] }
        } else
          return { ...prev };
      },
      {}
    );
    if (Object.keys(variablesData).length || Object.keys(expressionData).length) {
      const payload = {
        alias: aliases,
        variables: variablesData,
        expression: expressionData,
      };
      getToken(instance, sasApiRequest)
        .then((data) => {
          const token = data?.accessToken;
          postFormulaEvaluationRequest(token, payload)
            .then((res) => {
              res.data?.success?.map(
                (e) =>
                  e?.expression !== null &&
                  e?.formula !== null &&
                  e?.error !== "" &&
                  e?.error !== NULL_BINDING &&
                  expressionErrorArray.push(e.error)
              );
              res.data?.success?.map((e) => {
                if (e?.expression !== null) {
                  setTempExpressions((prev, curr) => {
                    return {
                      ...prev,
                      [e?.expression]: {
                        ...prev[e?.expression],
                        errors:
                          e?.error === NULL_BINDING ? EMPTY_VALUE : e?.error,
                        value: e?.error === NULL_BINDING ? EMPTY_VAL : e?.value,
                      },
                    };
                  });
                }
              });
            })
            .catch((error) => { });
        })
        .catch((error) => { });
    }
  };

  const submitClickHandler = () => {
    dispatch(submitForm());
    if(Object.keys(inputMetaDataDetails?.formulas?.[SIPL]).length !== 0 || Object.keys(inputMetaDataDetails?.formulas?.[LIPL]).length !== 0){
      dispatch(setControlPanelDirty(true));
    }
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
    setTimeout(() => {
      let elementToScroll = document.getElementById("autoscroll")
      elementToScroll.scrollTop = elementToScroll.scrollHeight
    }, 5)
  };

  const removeVariableClickHandler = (index) => {
    let formulaVariablesDuplicate = [...formulaVariables];
    if (formulaVariablesDuplicate[index].value && formulaVariablesDuplicate[index].value?.toString().includes(ALIAS_START)) {
      const sourceId = getAliasesDataWithAlias(formulaVariablesDuplicate[index].value, aliasesData).sourceNodeId;
      const deleteEdgesFunction = getCanvasDetails?.deleteEdgesFunction;
      if (sourceId && deleteEdgesFunction) {
        deleteEdgesFunction(sourceId)
      }
    }
    formulaVariablesDuplicate.splice(index, 1);
    dispatch(removeVariable({ value: formulaVariablesDuplicate }));
    dispatch(
      updateDeletedVariableName([...formulaVariables].splice(index, 1).pop())
    );
    setShowExpanded(false);
    props.setIsDirty(true);
  };

  const clearAllClickHandler = () => {
    let allNodeIds = []
    let deleteEdgesFunction = getCanvasDetails?.deleteEdgesFunction;

    // here with the help of aliases we can get node id
    Object.values(aliasesData)?.forEach((data) => {
      allNodeIds.push(data.sourceNodeId)
    })
    if (allNodeIds.length !== 0) {
      deleteEdgesFunction(allNodeIds)
    }
    //deleteAliesJson data from metadata
    dispatch(resetFormulas());
    dispatch(makeFormDirty(true));
    setTempData(initialTempData);
    setTempExpressions(defaultExpressions);
    props.setIsDirty(true);
  };


  const updateVariableName = (Name, index) => {
    dispatch(updateFormulaVariable({ Name, index, isEntryCompleted: false }));
    props.setIsDirty(true);
  };

  const updateVariableVal = (Value, index) => {
    if (isNaN(Value)) return;
    if (AlphaSpecialChar.test(Value)) return;
    dispatch(updateVariableValue({ Value, index, bindingKey: false }));
    props.setIsDirty(true);
  };

  const filteringRequiredNodes = (name) => {
    setIsFormulaBinding(true);
    const variabledata = suggestedVariablesSource.find((sv) => sv.variable === name);
    if (variabledata) {
      const taskIds = variabledata?.Predefined_variable_record.map((task) => task.task_id);
      let outputArray = availableNodesForBinding.filter((e) => (taskIds?.includes(e?.data?.taskId)));
      return outputArray
    }
  }

  const bindingIconClickHandler = (e) => {
    let seletedParameterName = e?.name;
    resetBindingData();
    setSelectedOrder(e?.order);
    let requiredVariableList = suggestedVariables?.includes(e?.name) ? filteringRequiredNodes(e?.name) : availableNodesForBinding;
    setSelectedParameterName(seletedParameterName);
    setNodesAvailableForBinding([...requiredVariableList])
    const suggestedParameter = suggestedVariablesSource.find((v) => v.variable === e?.name);
    if (suggestedParameter) {
      const paramorigin = suggestedParameter.Predefined_variable_record.length > 0 ? suggestedParameter.Predefined_variable_record[0].origin : 'output';
      const paramkey = suggestedParameter.Predefined_variable_record.length > 0 ? suggestedParameter.Predefined_variable_record[0].param_key : null;
      setSelectedParameterFilter({ origin: paramorigin, parameterKey: paramkey })
    }
    setOpenDataBindingPopup(true);
  };

  const boundDataCallBack = (
    path,
    sourceParamValue,
    sourceParamUnitValue,
    sourceNodeId,
    origin,
    name,
    setButtonLoader
  ) => {
    if (isNaN(sourceParamValue) && sourceParamValue !== EMPTY_VAL) {
      displayErrorSnackBar(t("BindingDataTypeErrorMsg"));
      setButtonLoader(false);
      return;
    }
    setTimeout(() => {
      const checkCircular = sessionStorage.getItem(CIRCULAR_CONNECTION)
      setButtonLoader(false);
      if (checkCircular === "false" || checkCircular === null) {
 
        const newAliasesData = addDetailsToMetaData(
          aliasesData,
          path,
          sourceNodeId,
          sourceParamValue,
          sourceParamUnitValue,
          "",
          "",
          origin,
          name
        )
        const index = formulaVariables.findIndex((e) => e.order === selectedOrder);
        dispatch(updateVariableValue({ Value: `${ALIAS_START}${newAliasesData.newKey}${ALIAS_END}`, index, bindingKey: true }));
        dispatch(updateFormulaMetaData({ key: newAliasesData.newKey, value: newAliasesData.aliasesData }))
        setUnitValue([]);
        setIsFormulaBinding(false);
        setOpenDataBindingPopup(false);
        props.setIsDirty(true);
        setSourceNodeName('');
      }
    }, 10);
  };
  const getNameFromPath = (aliaseData) => {
    return aliaseData && aliaseData?.path?.includes('output_') ? aliaseData?.path?.replace('output_', '') : aliaseData?.path;
  }
  const resolveBoundedPath = (item) => {
    const aliaseData = getAliasesDataWithAlias(item, aliasesData);
    const result = workSpaceNodes.filter(
      (e) => e.data.id == aliaseData.sourceNodeId
    );
    return `${result[0]?.data?.label}.${(aliaseData?.name)?aliaseData?.name:getNameFromPath(aliaseData)}(${(aliaseData?.sourceValue || aliaseData?.sourceValue === 0) ? aliaseData?.sourceValue : EMPTY_VAL
      } ${aliaseData?.sourceValue === null ? "" : aliaseData?.sourceUnit})`;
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
      (variable) => variable.toLowerCase()?.startsWith(val.toLowerCase())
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
    setTimeout(() => {
      let elementToScroll = document.getElementById("autoscroll")
      elementToScroll.scrollTop = elementToScroll.scrollHeight
    }, 5);
  }

  // function to get the suggestion list when clicked on expression input
  const getExpressionSuggestions = (val, key) => {
    setPresentExpressionIndex(key);
    setShowExpressionExpanded(true);
  }

  // function to handle on click of a suggestion list of variable input
  const handleSelectedVariableSelection = (val, index) => {
    dispatch(updateFormulaVariable({ Name: val.label, index, isEntryCompleted: true }));
    const sourceNode = suggestedVariablesSource.find(
      (v) => v.variable?.toLowerCase() === val.label.toLowerCase() && v.source_node_id !== null);
    if (sourceNode) {
      getCanvasDetails.createEdgesFunction(sourceNode?.source_node_id?.toString())
    }
    setShowExpanded(false);
  }

  const handleSelectedExpressionSelection = (val, key) => {
    let previousValue = tempData[key];
    setShowExpressionExpanded(false);
    if (previousValue === undefined) {
      setTempExpressions({ ...tempExpressions, [key]: { ...tempExpressions[key], formula: val } });
      return;
    }
    //Regular Expression matches the last alphanumeric sequence in the string
    let lastValue = previousValue.replace(alphanumericRegex, '')
    if (!specialCharacterRegex.test(lastValue)) {
      setTempExpressions({ ...tempExpressions, [key]: { ...tempExpressions[key], formula: val } });
    } else {
      setTempExpressions({ ...tempExpressions, [key]: { ...tempExpressions[key], formula: lastValue + val } });
    }
  }

  const expressionSuggestion = (value, key) => {
    if (value === EMPTY_VALUE || value === undefined) {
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
      const foundValues = [...modifiedPredefinedList, ...availableFormulaVariables].filter(v => v !== null && v !== undefined)
      return foundValues.map((e, index) => ({ id: index + 1, label: e.name, value: e.name }));
    }
    let searchText = ""
    const tempExpressionData = tempData[key] && tempData[key].split(stringSplitRegex);
    const expressionInput = value?.split(stringSplitRegex) || [];
    const diffIndex = tempExpressionData?.findIndex((e, index) => e !== expressionInput[index]);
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
      (e) => e?.name?.toLowerCase().startsWith(searchText.toLowerCase())
    );
    if (foundValues.length === 0) return [];

    let beforeVal = EMPTY_VAL;
    let afterVal = EMPTY_VAL;
    let result = foundValues.map((e, index) => ({ id: index + 1, label: e.name, value: e.name }));
    if (diffIndex === expressionInput.length - 1) {
      beforeVal = expressionInput.slice(0, expressionInput.length - 1).join("");
      result = foundValues.map((e, index) => ({
        id: index + 1,
        label: e.name,
        value: beforeVal + e.name,
      }));
    } else if (diffIndex === 0) {
      afterVal = expressionInput.slice(1, expressionInput.length).join("");
      result = foundValues.map((e, index) => ({
        id: index + 1,
        label: e.name,
        value: e.name + afterVal,
      }));
    } else if (diffIndex < expressionInput.length && diffIndex > 0) {
      beforeVal = expressionInput.slice(0, diffIndex).join("");
      afterVal = expressionInput
        .slice(diffIndex + 1, expressionInput.length)
        .join("");
      result = foundValues.map((e, index) => ({
        id: index + 1,
        label: e.name,
        value: beforeVal + e.name + afterVal,
      }));
    }
    return result || [];
  };

  const expressionNameOnChangeHandler = (Name, key) => {
    dispatch(makeFormDirty(true));
    let missedKey = key !== LIPL ? LIPL : SIPL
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

    const isPreviousValueNull = previousValue[key] === null;
    const isPreviousValueSplitLessThan2 = previousValue[key] && previousValue[key].split(stringSplitRegex).length < 2;
    const isNameSplitLessThanOrEqual2 = Name.split(stringSplitRegex).length <= 2;
    const isPreviousValueKey = (isPreviousValueNull || isPreviousValueSplitLessThan2) && isNameSplitLessThanOrEqual2;

    const previousValueSplitFilteredGreaterThan2 = previousValue[key] && previousValue[key].split(stringSplitRegex).filter((e) => e !== "").length > 2;
    const isPreviousValueSplitFiltered = foundValues && previousValueSplitFilteredGreaterThan2;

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
    if (isPreviousValueKey) {
      let enteredName = Name?.toString().length > 0 ? Name : null;
      setTempExpressions((prevValue) => ({
        ...prevValue,
        [key]: { ...prevValue[key], formula: enteredName, value: null },
        [missedKey]: { ...prevValue[missedKey], value: null }
      }));
      setTempData({ ...tempData, [key]: Name.trim().length === 0 ? undefined : enteredName });
    } else if (isPreviousValueSplitFiltered) {
      let previousValueArray = previousValue[key].split(stringSplitRegex);
      previousValueArray[selectedIndex] = Name;
      let enteredName = previousValueArray.join("")
      setTempExpressions((prevValue) => ({
        ...prevValue,
        [key]: { ...prevValue[key], formula: enteredName, value: null },
        [missedKey]: { ...prevValue[missedKey], value: null }
      }));
      setTempData({ ...tempData, [key]: enteredName });
    } else {
      let enteredName = Name?.toString().length > 0 ? Name : null;
      setTempExpressions((prevValue) => ({
        ...prevValue,
        [key]: { ...prevValue[key], formula: enteredName, value: null },
        [missedKey]: { ...prevValue[missedKey], value: null }
      }));
      setTempData({ ...tempData, [key]: Name.trim().length === 0 ? undefined : enteredName });
    }
    props.setIsDirty(true);
    setShowExpressionExpanded(false);
  };

  const expressionNameOnBlurHandler = (name, key) => {
    let errorMessage = validateExpressionName(name, formulaVariables);
    dispatch(updateExpressionNameError({ key: key, errorMessage }));
  };

  const variableNameOnBlurHandler = (Name, index) => {
    dispatch(updateFormulaVariable({ Name, index, isEntryCompleted: true }));
    const sourceNode = suggestedVariablesSource.find(
      (v) => v.variable?.toLowerCase() === Name.toLowerCase() && v.source_node_id !== null);
    if (sourceNode && formulaVariables[index]?.value === EMPTY_VALUE) {
      getCanvasDetails.createEdgesFunction(sourceNode?.source_node_id?.toString())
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
    const sourceId = getAliasesDataWithAlias(bindingItemData?.value?.value, aliasesData).sourceNodeId;
    const deleteEdgesFunction = getCanvasDetails?.deleteEdgesFunction;
    if (sourceId && deleteEdgesFunction) {
      deleteEdgesFunction(sourceId)
    }
    resetBindingData();
    props.setIsDirty(true);
  };

  const handleBindingRightClick = (evt, obj, index) => {
    evt.preventDefault();
    let sourceNodeId = resolveAliases(obj.value, inputMetaDataDetails, SOURCENODEID);
    let isSourceNodeUndefined = isSourceNodeAvailable(sourceNodeId, workSpaceNodes);
    if (isSourceNodeUndefined) {
      setDisplayEdit(true);
    }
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
    const pathvalues = aliaseData.path.split(".");
    const bindingParameter = pathvalues[pathvalues.length - 1];
    setSelectedOrder(obj?.order);
    setEditOrDeleteIndex(index);
    setSelectedParameterName(bindingParameter);
    setBindingItemData({ ...parameterValues });
    setSourceNodeName(result?.data?.label);
    setUnitValue([]);
    const foundSuggestedVariable = suggestedVariablesSource.find((v) => v.variable === obj.name);
    if (foundSuggestedVariable) {
      let parameterKeyValue = foundSuggestedVariable.source_node_id ? foundSuggestedVariable.param_key : foundSuggestedVariable.Predefined_variable_record[0].param_key
      setSelectedParameterFilter({ origin: aliaseData?.origin, parameterKey: parameterKeyValue })
    }
    else {
      setSelectedParameterFilter({ origin: ORIGINS.output, parameterKey: null });
    }
    let requiredVariableList = suggestedVariables?.includes(obj?.name) ? filteringRequiredNodes(obj?.name) : availableNodesForBinding;
    setNodesAvailableForBinding([...requiredVariableList])
  };

  const handleBindingNavigation = (index, obj) => {
    let sourceNodeId = resolveAliases(obj.value, inputMetaDataDetails, SOURCENODEID);
    let isSourceNodeUndefined = isSourceNodeAvailable(sourceNodeId, workSpaceNodes);
    setEditOrDeleteIndex(index);
    if (formulaDirtyPopup || props.isDirty) {
      setOpenConfirmationDialog(true);
    } else {
      if (isSourceNodeUndefined) {
        displayErrorSnackBar(t("SourceIsMissingErrorMsg"));
      } else {
        closingBindingPopup(index);
      }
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
    setSearchParams({ expand: result?.data?.label.toLowerCase() });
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

  const showValues = (key) => {
    return tempExpressions[key]?.formula && tempExpressions[key]?.formula !== null && tempExpressions[key]?.value !== null && tempExpressions[key]?.value !== undefined
  }

  return {
    isViewerRole,
    displayEdit,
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
    setIsFormulaBinding,
    selectedParameterFilter,
    getExpressionSuggestions,
    inputExpressionRef,
    showExpressionExpanded,
    setShowExpressionExpanded,
    presentExpressionIndex,
    handleSelectedExpressionSelection,
    predefinedLiplSiplData,
    tempExpressions,
    showValues
  };
};

export default useFormulasDialog;
