import { EMPTY_VALUE, EMPTY_VAL, NULL_BINDING } from "@core/constants";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { postFormulaExecutionRequest } from "@core/services/executionService/queueExecutionRequest";
import { sasApiRequest } from "@core/services/authService/authConfig";
import { getToken } from "@core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { updateFormulaValuesInControlPanel } from "@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice";
import { validateVariableName } from "@core/utilities/formulaDialogUtilitis";

const useFormulasWindow = (props) => {
  const { instance } = useMsal();
  const dispatch = useDispatch();

  const [variablesList, setVariablesList] = useState([]);
  const [expressionList, setExpressionList] = useState([]);
  const [aliasesList, setAliasesList] = useState({});
  const [isFormulaWindowDirty, setIsFormulaWindowDirty] = useState(false);
  const [dropDownOptions, setDropDownOptions] = useState([]);
  const [showValidationIcons, setShowValidationIcons] = useState(false);

  const [openConfirmationDialog, setOpenConfirmationDialog] = useState(false);

  const gatorData = useSelector((state) => state.gatorStore?.gatorRenderData);
  const gatorDataValues = useSelector((state) => state.gatorStore?.gatorDataValues);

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
        dropDownValues.push({
          label: `${columns?.sourceDisplayName}.${parameters?.sourceDisplayName}`,
          selected: false,
          searchValue: `${columns?.sourceDisplayName}.${parameters?.sourceDisplayName}`,
          unit: parameters?.guiunit === "" ? null : parameters?.guiunit,
          pathKey: `${columns?.key}.${parameters?.key}`,
        });
      });
    });
    setDropDownOptions([...dropDownValues]);
  }, [gatorData]);

  const closeFormulaDialog = () => {
    props.updateFormulaWindowDisplay(false);
  };

  const cancelClickHandler = () => {
    if (isFormulaWindowDirty) {
      setOpenConfirmationDialog(true);
    } else {
      closeFormulaDialog();
    }
  };

  const resetIconDisplay = () => {
    setShowValidationIcons(false);
    setIsFormulaWindowDirty(true);
  };

  const resetParameterValues = () => {
    const updatedList = expressionList.map((expression, index) => {
      return { ...expression, expressionValue: null, error: null };
    });
    setExpressionList([...updatedList]);
    setShowValidationIcons(false);
  };

  const addVariableClickHandler = () => {
    setVariablesList([
      ...variablesList,
      {
        id: (variablesList[variablesList?.length - 1]?.id || 0) + 1,
        variableName: null,
        variableValue: null,
        isBinding: false,
        error: null,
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
  };

  const evaluateClickHandler = () => {
    formulaEvaluation(false);
  };

  const insetValuesClickHandler = () => {
    formulaEvaluation(true);
  };

  const validateAllVariables = () => {
    let errors = [];
    variablesList.forEach((variable, index) => {
      const errorMessage = validateVariableName(variable?.variableName ?? "", index, variablesList, [], []);
      errors.push(errorMessage === "" ? null : errorMessage)
    })
    const updatedList = variablesList.map((variable, index) => {
        return { ...variable, error : errors[index]}
    });
    setVariablesList([...updatedList]);
  }

  const returnAliasesData = () => {
    return Object.entries(aliasesList ?? []).reduce(
      (prev, curr) => ({
        ...prev,
        [curr[0]]:
          curr[1]?.sourceValue === EMPTY_VALUE ||
          curr[1]?.sourceValue === EMPTY_VAL
            ? EMPTY_VAL
            : curr[1]?.sourceValue,
      }),
      {}
    );
  }

  const returnVariablesData = () => {
    return (variablesList ?? []).reduce(
      (prev, curr) => {
        if(curr?.variableName !== null){
          return {
            ...prev,
            [curr?.variableName]: curr?.variableValue,
          }
        } else return { ...prev }
        },
      {}
    );
  }

  const returnExpressionData = () => {
    return (expressionList ?? []).reduce(
      (prev, curr) => ({
        ...prev,
        [curr?.expressionName]: {
          formula: curr?.expressionFormula,
        },
      }),
      {}
    );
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

  const returnExpressionValue = (value) => {
    return value?.error === NULL_BINDING ? "null" : value?.value;
  }
  
  const returnExpressionError = (value) => {
    if(value?.error === "" || value?.error === NULL_BINDING) return null;
    else return value?.error;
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
  
  const formulaEvaluation = (insertBtnClick) => {
    const payload = {
      alias: returnAliasesData(),
      variables: returnVariablesData(),
      expression: returnExpressionData(),
    };
    getToken(instance, sasApiRequest)
      .then((data) => {
        const token = data?.accessToken;
        postFormulaExecutionRequest(token, payload)
          .then((res) => {
            const updatedList = [];
            const keysToUpdate = [];
            validateAllVariables();
            res?.data?.success?.forEach((value, index) => {
              updatedList.push({
                expressionName: value?.expression,
                expressionFormula: value?.formula,
                expressionValue: returnExpressionValue(value),
                error: returnExpressionError(value),
                expressionUnit: expressionList[index]?.expressionUnit,
                expressionPath: expressionList[index]?.expressionPath,
              });
            });
            updatedList.forEach((value) => {
              keysToUpdate.push(value?.expressionPath);
            })
            const errorsList = updatedList.filter((value) => !checkNoError(value));
            setExpressionList([...updatedList]);
            setShowValidationIcons(true);
            if (insertValues(insertBtnClick,errorsList)) {
              let formulaUpdateControlPanel = JSON.parse(JSON.stringify(gatorDataValues));
              for (const key in formulaUpdateControlPanel) {
                updateValues(formulaUpdateControlPanel, key, keysToUpdate, updatedList)
              }
              const removingErrors = variablesList?.map((variable) => {
                return { ...variable, error: null }
              })
              dispatch(
                updateFormulaValuesInControlPanel({
                  formulaUpdateControlPanel,
                  aliasesList,
                  variablesList: removingErrors,
                  expressionList: updatedList,
                })
              );
              closeFormulaDialog();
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
    openConfirmationDialog,
    setOpenConfirmationDialog,
    closeFormulaDialog,
    isFormulaWindowDirty
  };
};

export default useFormulasWindow;
