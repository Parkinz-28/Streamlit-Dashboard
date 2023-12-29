import { EMPTY_VALUE, EMPTY_VAL, NULL_BINDING } from "@core/constants";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { postFormulaExecutionRequest } from "@core/services/executionService/queueExecutionRequest";
import { sasApiRequest } from "@core/services/authService/authConfig";
import { getToken } from "@core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { getFilteredParameters } from "@core/utilities/misc";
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

  // const getExpressionName = (expressions, dropDowns) => {
  //   // addParameterClickHandler;
  //   const usedExpressions = expressions?.map((expression) => expression?.expressionName)
  //   const requiredExpressions = dropDowns.filter((dropDown) => !usedExpressions?.includes(dropDown?.label))
  //   requiredExpressions[0].selected = true
  //   return requiredExpressions
  // }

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
      return { ...expression, expressionValue: null };
    });
    setExpressionList([...updatedList]);
  };

  const addVariableClickHandler = () => {
    setVariablesList([
      ...variablesList,
      {
        variableName: null,
        variableValue: null,
        isBinding: false,
        error: null,
      },
    ]);
  };

  const addParameterClickHandler = () => {
    setExpressionList([
      ...expressionList,
      {
        expressionName: null,
        expressionFormula: null,
        expressionValue: null,
        error: null,
        expressionUnit: null,
        expressionPath: null,
      },
    ]);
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

  const formulaEvaluation = (insertBtnClick) => {
    const aliases = Object.entries(aliasesList ?? []).reduce(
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
    const variablesData = (variablesList ?? []).reduce(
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
    const expressionData = (expressionList ?? []).reduce(
      (prev, curr) => ({
        ...prev,
        [curr?.expressionName]: {
          formula: curr?.expressionFormula,
        },
      }),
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
            const errorsList = [];
            const updatedList = [];
            validateAllVariables();
            res?.data?.success?.forEach((value, index) => {
              updatedList.push({
                expressionName: value?.expression,
                expressionFormula: value?.formula,
                expressionValue: value?.error === NULL_BINDING ? "null" : value?.value,
                error: (value?.error === "" || value?.error === NULL_BINDING) ? null : value?.error,
                expressionUnit: expressionList[index]?.expressionUnit,
                expressionPath: expressionList[index]?.expressionPath,
              });
              if (!(value?.error === "" || value?.error === NULL_BINDING)) {
                errorsList.push(value?.error);
              }
            });
            console.log(errorsList, updatedList);
            setExpressionList([...updatedList]);
            setShowValidationIcons(true);
            const keysToUpdate = updatedList.map((expression) => expression?.expressionPath);
            if (insertBtnClick && errorsList?.length === 0) {
              let formulaUpdateControlPanel = JSON.parse(JSON.stringify(gatorDataValues));
              for (const key in formulaUpdateControlPanel) {
                if (formulaUpdateControlPanel[key]?.["isFormulaGenerated"]) {
                  formulaUpdateControlPanel[key]["isFormulaGenerated"] = false;
                  formulaUpdateControlPanel[key]["value"] = "";
                }
                if (keysToUpdate.includes(key)) {
                  const formulaObject = updatedList?.find(
                    (list) => list?.expressionPath === key
                  );
                  formulaUpdateControlPanel[key]["isFormulaGenerated"] = true;
                  formulaUpdateControlPanel[key]["value"] = formulaObject?.expressionFormula;
                  formulaUpdateControlPanel[key]["isBinding"] = false;
                  formulaUpdateControlPanel[key]["isVectorGenerated"] = false;
                }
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
    closeFormulaDialog
  };
};

export default useFormulasWindow;
