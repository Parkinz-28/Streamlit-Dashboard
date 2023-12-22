import { EMPTY_VALUE, EMPTY_VAL } from "@core/constants";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

const useFormulasWindow = (props) => {
  const [variablesList, setVariablesList] = useState([]);
  const [expressionList, setExpressionList] = useState([]);
  const [aliasesList, setAliasesList] = useState({});
  const [isFormulaWindowDirty, setIsFormulaWindowDirty] = useState(false);
  const [dropDownOptions, setDropDownOptions] = useState([]);
  const [showValidationIcons, setShowValidationIcons] = useState(false);

  const gatorData = useSelector((state) => state.gatorStore?.gatorRenderData);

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

  console.log(props.metaData)
  useEffect(() => {
    let dropDownValues = [];
    gatorData?.columns?.forEach((columns) => {
      gatorData?.parameters?.forEach((parameters) => {
        dropDownValues.push({
          label: `${columns?.sourceDisplayName}.${parameters?.sourceDisplayName}`,
          selected: false,
          searchValue: `${columns?.sourceDisplayName}.${parameters?.sourceDisplayName}`,
          unit: parameters?.guiunit === "" ? null : parameters?.guiunit,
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
      // setOpenCloseConfirmationDialog(true);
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
      },
    ]);
  };

  const evaluateClickHandler = () => {
    console.log("Evaluate");
    setShowValidationIcons(true);
  };

  const insetValuesClickHandler = () => {
    console.log("Insert");
  };

  const formulaEvaluation = () => {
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
      (prev, curr) => ({
        ...prev,
        [curr?.variableName]: curr?.variableValue,
      }),
      {}
    );
    const expressionData = (expressionList ?? []).reduce((prev, curr) => {
      if ("expressionFormula" in curr && curr?.expressionFormula !== null) {
        return { ...prev, [curr?.expressionName]: curr?.expressionFormula };
      } else return { ...prev };
    }, {});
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
            res.data?.success?.map(
              (e) =>
                e?.expression !== null &&
                e?.formula !== null &&
                e?.error !== "" &&
                e?.error !== NULL_BINDING &&
                expressionErrorArray.push(e?.error)
            );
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
    setAliasesList
  };
};

export default useFormulasWindow;
