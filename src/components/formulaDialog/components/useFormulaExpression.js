import { getFilteredParameters, checkMathemticalSymbols, returnOptionsList } from "@core/utilities/misc";
import { STRING , EXPRESSIONFORMULA } from "@core/constants";
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { formulaSplitRegex } from "@core/utilities/regex";
import { makeFormDirty } from "@pages/workflowManagement/components/formulasDialog/store/formulasSlice";
import { useTranslation } from "react-i18next";

const useFormulaExpression = (props) => {
  const [filteredDropDownOptions, setFilteredDropDownOptions] = useState(
    props.dropDownOptions
  );
  const [showAutoSuggestion, setShowAutoSuggestion] = useState(false)
  const [suggestionList, setSuggestionList] = useState([]);
  const [toggle, setToggle] = useState(false);
  const isFormulaExpressionDirty = useSelector((state) => state.formulasStore.isFromulaFormDirty);
  const { t } = useTranslation();
  const dispatch = useDispatch();

  useEffect(() => {
    const requiredSuggestionList = returnOptionsList(props.variablesList ?? [])
    setSuggestionList([...requiredSuggestionList])
  }, [props.variablesList]);



  useEffect(() => {
    const parentDiv = document.querySelector('.HvDropdownList-searchContainer');
    if (parentDiv) {
      const inputElement = parentDiv.querySelector('input');

      if (inputElement) inputElement.setAttribute('autocomplete', 'off');
    }
}, [toggle]);


  useEffect(() => {
    const requiredList = getFilteredParameters(
      props.dropDownOptions,
      props.expressionList
    );
    setFilteredDropDownOptions([...requiredList]);
    if (
      props.expressionList[props.expressionList.length - 1]?.expressionName ===
      null
    ) {
      const value = requiredList.find((expression) => expression.selected);
      const updatedList = props.expressionList.map((expression, index) => {
        if (index === props.expressionList.length - 1)
          return {
            ...expression,
            expressionName: value?.label,
            expressionUnit: value?.unit,
            expressionPath: value?.pathKey,
          };
        return { ...expression };
      });
      props.setExpressionList([...updatedList]);
    }
  }, [props.expressionList]);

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
    let confirmationMessage = t("Global.WorkspaceDirtyWarningMsg");
    e.returnValue = confirmationMessage;
    return confirmationMessage;
};
  const updateValue = (value, ind, key) => {
    const updatedList = props.expressionList.map((expression, index) => {
      if (index === ind) {
        if (typeof value === "object") {
          return {
            ...expression,
            [key]: value?.label,
            expressionValue: null,
            expressionUnit: value?.unit,
            expressionPath: value?.pathKey,
          };
        } else return { ...expression, [key]: value === "" ? null : value, expressionValue: null };
      }
      return { ...expression, expressionValue: null };
    });
    props.setExpressionList([...updatedList]);
    props.resetIconDisplay();
  };

  const updateDropDownValue = (event) => {
    updateValue(event, props.index, "expressionName");
    const updatedList = filteredDropDownOptions.map((dropDownOption) => {
      if (dropDownOption?.label === event?.label)
        return { ...dropDownOption, selected: true };
      else return { ...dropDownOption, selected: false };
    });
    setFilteredDropDownOptions([...updatedList]);
  };

  const removeExpressionClickHandler = () => {
    const updatedList = props.expressionList.filter(
      (expression, ind) => props.index !== ind
    );
    props.setExpressionList([...updatedList]);
    props.resetIconDisplay();
  };
  const handleOnChange=(event) =>{
    updateParameterFormula(event);
    suggestionListForExpression(event);
  }
  const updateParameterFormula = (event) => {
    dispatch(makeFormDirty(true));
    const previousValue = props.expressionDetails?.expressionFormula;
    const enteredCurrentValue = event.target.value;
    const suggestionSelectedCurrentValue = event.target.textContent;
    let valueToUpdate = "";
    if (suggestionSelectedCurrentValue === ""){
      valueToUpdate = enteredCurrentValue;
    } else {
      const previousTextInArray = previousValue?.match(formulaSplitRegex) ?? [];
      const lastValue = [...previousTextInArray].pop();
      const mathemticalExpCheck = checkMathemticalSymbols(lastValue ?? "")
      if(mathemticalExpCheck){
        previousTextInArray.push(suggestionSelectedCurrentValue)
      } else {
        const index = previousTextInArray?.length > 0 ? previousTextInArray?.length - 1 : 0;
        previousTextInArray[index] = suggestionSelectedCurrentValue;
      }
      valueToUpdate = previousTextInArray.join("");
    }
    updateValue(valueToUpdate , props.index , "expressionFormula");
  };
  const suggestionListForExpression = (event)=>{
    let resultvalues = [];
    const enteredCurrentValue = event.target.value;
    let valueArray = enteredCurrentValue.match(formulaSplitRegex) || [''];
    if(!(typeof enteredCurrentValue !== STRING  || !props.variablesList )){
      const requiredSuggestionList = returnOptionsList(props.variablesList)
      const lastValueInValueArray = [...valueArray].pop();
      const mathemticalExpCheck = checkMathemticalSymbols(lastValueInValueArray)
      resultvalues=[...requiredSuggestionList];
      if (lastValueInValueArray.length > 0 && !mathemticalExpCheck) {
        const filteredValues = resultvalues.filter((variable) =>
          variable?.label
        ?.toLowerCase()
        .startsWith(lastValueInValueArray.toLowerCase())
      );
        resultvalues = [...filteredValues];
      }  
    }
    setSuggestionList(resultvalues);
    setShowAutoSuggestion(true);
    props.setSelectedIndex(props.index);
  }
  
const handleAutoSuggestion = (event) => {
    const formula = event.target.value;
    let isLastValueSymbol = "";
    if (!formula || (isLastValueSymbol = checkMathemticalSymbols(
      formula.charAt(formula.length - 1)
    ))) {
      event.stopPropagation();
      setShowAutoSuggestion(true);
      props.setSelectedIndex(props.index);
    } 
  };

  const handlingSuggestionClick = (event, selectedValue) => {
    const validCurrentValue = checkMathemticalSymbols(event.target.textContent);
    const previousValue = props.expressionDetails?.expressionFormula;
    let lastSymbolIndex = 0;
   
    if (previousValue) {
      const symbols = ["+", "-", "*", "/", ",", "^", "(", ")"];
      lastSymbolIndex = Math.max(
        ...symbols.map((symbol) => previousValue.lastIndexOf(symbol))
      );
    }
   
    let newValue = selectedValue?.label;
    if(previousValue === null){
      newValue = selectedValue?.label;
    }
    if(previousValue !== null && previousValue){
      newValue=validCurrentValue ? previousValue + selectedValue?.label :previousValue.substring(0, lastSymbolIndex + 1) + selectedValue?.label
    }
   
    updateValue(
     previousValue === null || previousValue
        ? newValue
        : `${props.expressionDetails?.expressionFormula}${selectedValue?.label}`,
      props.index,
      EXPRESSIONFORMULA
    );
    setShowAutoSuggestion(false);
  };

  const hideSuggestions = () => {
    setShowAutoSuggestion(false);
  }

  return {
    updateDropDownValue,
    removeExpressionClickHandler,
    filteredDropDownOptions,
    showAutoSuggestion,
    handleAutoSuggestion,
    handlingSuggestionClick,
    suggestionList,
    hideSuggestions,
    setToggle,
    handleOnChange
  };
};

export default useFormulaExpression;