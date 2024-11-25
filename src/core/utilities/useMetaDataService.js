import { EMPTY_VAL, ALIAS_END, ALIAS_START, aliasPrefixMap, OBJECT, STRING } from "@core/constants";
import { useSelector } from "react-redux";
import { aliasPrefix } from "@core/enums";
import { AliasPatternRegex } from "./regex";
const aliasPrefixDefaultValue = 1;

const useMetaDataService = () => {

  const inputMetaData = useSelector((store) => store.workspaceStore.canvas.selectedNode.InputMetadata);

  const getNewAliasKey = (inputMetaDataDetails, _aliasPrefix) => {
    let nextValue = aliasPrefixDefaultValue;
    const aliasNameKey = aliasPrefixMap[_aliasPrefix]
    const aliasObject = inputMetaDataDetails[aliasNameKey] || {};

    if (Object.keys(aliasObject || {})?.length > 0) {
      const highValue = parseInt(Object.keys(aliasObject)?.pop()?.replace(_aliasPrefix, ""))
      nextValue = highValue + 1;
    }
    return `${_aliasPrefix}${nextValue}`;
  };

  const getNewBindingAlias = () => {
    return getNewAliasKey(inputMetaData, aliasPrefix.V)
  }

  const getNewNodeAlias = () => {
    return getNewAliasKey(inputMetaData, aliasPrefix.N)
  }

  const getResolvedValue = (placeholder, addNullIfNoValue) => {
    const key = placeholder.slice(ALIAS_START.length, -ALIAS_END.length); // Removing the [[ ]]
    const aliasObj = inputMetaData.aliases[key] || inputMetaData.nodeAliases[key];
    const placeholderValue = aliasObj ? aliasObj.sourceValue : placeholder;
    if ((placeholderValue === '' || placeholderValue === null || placeholderValue === EMPTY_VAL) && addNullIfNoValue) return EMPTY_VAL;
    return placeholderValue === '' ? EMPTY_VAL : placeholderValue
  }

  const resolveValue = (value, addNullIfNoValue = false) => {
    if (typeof value === STRING) {
      return value.replace(AliasPatternRegex, match => getResolvedValue(match, addNullIfNoValue));
    } else if (Array.isArray(value)) {
      return value.map(item => resolveValue(item, addNullIfNoValue));
    } else if (typeof value === OBJECT && value !== null) {
      return Object.fromEntries(
        Object.entries(value).map(([key, val]) => [key, resolveValue(val, addNullIfNoValue)])
      );
    }
    return value;
  }

  return {
    resolveValue,
    getNewBindingAlias,
    getNewNodeAlias
  }
};

export default useMetaDataService;
