import { NULL_BINDING, ARCHIVED, FLOAT } from "@core/constants";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { postFormulaEvaluationRequest } from "@core/services/executionService/formulaEvaluationRequest";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { getToken } from "@core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { updateFormulaValuesInControlPanel } from "@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice";
import { validateVariableName } from "@core/utilities/formulaDialogUtilitis";
import { returnExpressionError, returnExpressionValue, returnAliasesData, returnExpressionData, returnVariablesData } from "@pages/workflowManagement/components/gatorTaskControlPanel/store/gator.utils";
import useConfirmationService from "@core/utilities/useConfirmationService";

const useFormulasWindow = (props) => {
  const { instance } = useMsal();
  const dispatch = useDispatch();
  const { displayDefaultConfirmation } = useConfirmationService();
  const [variablesList, setVariablesList] = useState([]);
  const [expressionList, setExpressionList] = useState([]);
  const [aliasesList, setAliasesList] = useState({});
  const [isFormulaWindowDirty, setIsFormulaWindowDirty] = useState(false);
  const [dropDownOptions, setDropDownOptions] = useState([]);
  const [showValidationIcons, setShowValidationIcons] = useState(false);

  const [selectedIndex, setSelectedIndex] = useState(-1);

  const gatorData = useSelector((state) => state.gatorStore?.gatorRenderData);
  const gatorDataValues = useSelector((state) => state.gatorStore?.gatorDataValues);
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === ARCHIVED);
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const [addClicked, setAddClicked] = useState(false);

  useEffect(() => {
    if (Object.keys(props.metaData?.aliases)?.length) {
      setAliasesList(JSON.parse(JSON.stringify(props.metaData?.aliases)));
    }
    if (props.metaData?.formulas?.variables?.length) {
      setVariablesList([...(props.metaData?.formulas?.variables ?? [])]);
    }
    if (props.metaData?.formulas?.parameters?.length) {
      setExpressionList([...(props.metaData?.formulas?.parameters ?? [])]);
    }
  }, []);

  useEffect(() => {
    let dropDownValues = [];
    gatorData?.columns?.forEach((columns) => {
      gatorData?.parameters?.forEach((parameters) => {
        if(parameters?.value_type === FLOAT){
          dropDownValues.push({
            label: `${columns?.sourceDisplayName}.${parameters?.sourceDisplayName}`,
            selected: false,
            searchValue: `${columns?.sourceDisplayName}.${parameters?.sourceDisplayName}`,
            unit: parameters?.guiunit === "" ? null : parameters?.guiunit,
            pathKey: `${columns?.key}.${parameters?.key}`,
          });
        }
      });
    });
    setDropDownOptions([...dropDownValues]);
  }, [gatorData]);

  const closeFormulaDialog = () => {
    props.updateFormulaWindowDisplay(false);
  };

  const removeTemporaryEdges = () => {
    if (JSON.stringify(props.metaData?.aliases) !== JSON.stringify(aliasesList)) {
      const initialKeys = Object.keys(props.metaData?.aliases);
      const newKeys = Object.keys(aliasesList);
      const overAllKeys = [...new Set([...initialKeys, ...newKeys])];
      const edgesToBeDeleted = [];
      const edgesToBeAdded = [];
      overAllKeys.forEach((aliasKey) => {
        if (initialKeys.includes(aliasKey) && !newKeys.includes(aliasKey)) {
          const object = {id: `${props.metaData?.aliases?.[aliasKey]?.sourceNodeId}`}
          edgesToBeAdded?.push(object);
        } else if (!initialKeys.includes(aliasKey) && newKeys.includes(aliasKey)) {
          edgesToBeDeleted?.push(aliasesList?.[aliasKey]?.sourceNodeId)
        }
      });
      if(edgesToBeAdded?.length) {
        getCanvasDetails?.createEdgesFunction(edgesToBeAdded);
      }
      if(edgesToBeDeleted?.length) {
        getCanvasDetails?.deleteEdgesFunction(edgesToBeDeleted);
      }
    }
    closeFormulaDialog();
  };

  const cancelClickHandler = () => {
    if (isFormulaWindowDirty) {
      displayDefaultConfirmation({ message: "DirtyWarningMsg", onSubmitCallBackFn:() => { removeTemporaryEdges();} })
    } else {
      closeFormulaDialog();
    }
  };

  const resetIconDisplay = () => {
    setShowValidationIcons(false);
    setIsFormulaWindowDirty(true);
    setSelectedIndex(-1);
  };

  const resetParameterValues = () => {
    const updatedList = expressionList.map((expression, index) => {
      return { ...expression, expressionValue: null, error: null };
    });
    setExpressionList([...updatedList]);
    setShowValidationIcons(false);
    setSelectedIndex(-1);
  };

  const addVariableClickHandler = () => {
    setVariablesList([
      ...variablesList,
      {
        order: (variablesList[variablesList?.length - 1]?.order || 0) + 1,
        name: null,
        value: null,
        isBinding: false,
        errors: null,
      },
    ]);
    resetParameterValues();
  };

  const addParameterClickHandler = () => {
    const resettingAllExpressionValue = expressionList.map((expression) => {
      return { ...expression, expressionValue: null, error: null }
    })
    setExpressionList([
      ...resettingAllExpressionValue,
      {
        id: (expressionList[expressionList?.length - 1]?.id || 0) + 1,
        expressionName: null,
        expressionFormula: null,
        expressionValue: null,
        error: null,
        expressionUnit: null,
        expressionPath: null,
      },
    ]);
    setShowValidationIcons(false);
    setSelectedIndex(-1);
  };

  const evaluateClickHandler = () => {
    formulaEvaluation(false);
    setSelectedIndex(-1);
  };

  const insetValuesClickHandler = () => {
    formulaEvaluation(true);
  };

  const validateAllVariables = () => {
    let errorsArray = [];
    variablesList.forEach((variable, index) => {
      const errorMessage = validateVariableName(variable?.name ?? "", index, variablesList, [], []);
      errorsArray.push(errorMessage === "" ? null : errorMessage)
    })
    const updatedList = variablesList.map((variable, index) => {
        return { ...variable, errors : errorsArray[index]}
    });
    setVariablesList([...updatedList]);
    setSelectedIndex(-1);
  }

  const checkNoError = (value) => {
    return value?.error === null || value?.error === NULL_BINDING
  }
  
  const checkKeyIsPresent = (keysToCheck, key) => {
    return keysToCheck.includes(key)
  }

  const checkIsFormulaGenerated = (Obj) => {
    return Obj?.["isFormulaGenerated"]
  }

  const insertValues = (isInsertButton, errorsList) => {
    return isInsertButton && errorsList?.length === 0
  }

  const updateValues = (formulaUpdateControlPanel, key, keysToUpdate, updatedList) => {
    if (checkIsFormulaGenerated(formulaUpdateControlPanel[key])) {
      formulaUpdateControlPanel[key]["isFormulaGenerated"] = false;
      formulaUpdateControlPanel[key]["value"] = "";
    }
    if (checkKeyIsPresent(keysToUpdate, key)) {
      const formulaObject = updatedList?.find(
        (list) => list?.expressionPath === key
      );
      formulaUpdateControlPanel[key]["isFormulaGenerated"] = true;
      formulaUpdateControlPanel[key]["value"] = formulaObject?.expressionFormula;
      formulaUpdateControlPanel[key]["isBinding"] = false;
      formulaUpdateControlPanel[key]["isVectorGenerated"] = false;
    }
  }

  const deleteEdgesWhenFormulaAdded = (allaisisDataArray, keyNameArray) => {
    let matches = [];
    allaisisDataArray?.forEach(obj => {
      if (keyNameArray?.includes(obj.sourceDisplayName)) {
        matches?.push(obj?.sourceNodeId);
      }
    });

    if (matches.length > 0) {
      getCanvasDetails?.deleteEdgesFunction(matches)
    }
  }

  const updatedListData = (resData) => {
    const updatedList = [];
    resData?.forEach((value, index) => {
      updatedList.push({
        expressionName: value?.expression,
        expressionFormula: value?.formula,
        expressionValue: returnExpressionValue(value),
        error: returnExpressionError(value),
        expressionUnit: expressionList[index]?.expressionUnit,
        expressionPath: expressionList[index]?.expressionPath,
      });
    });
    return updatedList;
  }
  const updateErrorsList = (updatedList) => {
    const errorsList = updatedList.filter((value) => !checkNoError(value));
    return errorsList;
  }
  const removingErrorsUpdate = (variablesList) => {
    const removingErrors = variablesList?.map((variable) => {
      return { ...variable, errors: null }
    })
    return removingErrors;
  }
  const formulaEvaluation = (insertBtnClick) => {
    const payload = {
      alias: returnAliasesData(aliasesList),
      variables: returnVariablesData(variablesList),
      expression: returnExpressionData(expressionList),
    };
    getToken(instance, utilityServiceApiRequest)
      .then((data) => {
        const token = data?.accessToken;
        postFormulaEvaluationRequest(token, payload)
          .then((res) => {
            const keysToUpdate = [];
            let keyNameArray = []
            validateAllVariables();
            let updatedList = updatedListData(res?.data?.success); 
            updatedList.forEach((value) => {
              keyNameArray.push(value?.expressionName?.split('.').pop())
              keysToUpdate.push(value?.expressionPath);
            })
            const errorsList = updateErrorsList(updatedList);
            setExpressionList([...updatedList]);
            setShowValidationIcons(true);
            if (insertValues(insertBtnClick,errorsList)) {
              let formulaUpdateControlPanel = JSON.parse(JSON.stringify(gatorDataValues));
              for (const key in formulaUpdateControlPanel) {
                updateValues(formulaUpdateControlPanel, key, keysToUpdate, updatedList)
              }
              const removingErrors = removingErrorsUpdate(variablesList);
              dispatch(
                updateFormulaValuesInControlPanel({
                  formulaUpdateControlPanel,
                  aliasesList,
                  variablesList: removingErrors,
                  expressionList: updatedList
                })
              );
              closeFormulaDialog();
              let allaisisDataArray = Object.values(aliasesList)
              deleteEdgesWhenFormulaAdded(allaisisDataArray, keyNameArray);
            }
          })
          .catch((error) => {});
      })
      .catch((error) => {});
  };

  return {
    cancelClickHandler,
    variablesList,
    addVariableClickHandler,
    setVariablesList,
    expressionList,
    setExpressionList,
    addParameterClickHandler,
    evaluateClickHandler,
    insetValuesClickHandler,
    dropDownOptions,
    setDropDownOptions,
    showValidationIcons,
    resetIconDisplay,
    resetParameterValues,
    aliasesList,
    setAliasesList,
    validateAllVariables,
    closeFormulaDialog,
    isFormulaWindowDirty,
    isProjectArchived,
    isPublished,
    removeTemporaryEdges,
    selectedIndex,
    setSelectedIndex,
    outdatedPopup,
    addClicked,
    setAddClicked
  };
};

export default useFormulasWindow;