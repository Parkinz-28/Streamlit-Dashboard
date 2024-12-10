import { EMPTY_VAL, ALIAS_END, ALIAS_START, aliasPrefixMap, OBJECT, STRING, SOURCEVALUE } from "@core/constants";
import { aliasPrefix } from "@core/enums";
import { AliasPatternRegex } from "./regex";
const aliasPrefixDefaultValue = 1;

const metaDataService = (inputMetaData) => {
  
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

  const getResolvedValue = (placeholder, addNullIfNoValue = false, resolveKey = SOURCEVALUE) => {
    const key = placeholder.slice(ALIAS_START.length, -ALIAS_END.length); // Removing the [[ ]]
    const aliasObj = inputMetaData?.aliases?.[key] || inputMetaData?.nodeAliases?.[key];
    const placeholderValue = aliasObj ? aliasObj?.[resolveKey] : placeholder;
    if ((placeholderValue === '' || placeholderValue === null || placeholderValue === EMPTY_VAL) && addNullIfNoValue) return EMPTY_VAL;
    return placeholderValue === '' ? EMPTY_VAL : placeholderValue
  }

  const resolve = (value, args = {}) => {
    const { addNullIfNoValue, resolveKey } = { addNullIfNoValue : false, resolveKey : SOURCEVALUE, ...args }
    if (typeof value === STRING) {
      const count = value.match(AliasPatternRegex)?.length || 0;
      if(count === 1)
      return getResolvedValue(value, addNullIfNoValue, resolveKey);
      return value.replace(AliasPatternRegex, match => getResolvedValue(match, addNullIfNoValue, resolveKey));
    } else if (Array.isArray(value)) {
      return value.map(item => resolve(item, {addNullIfNoValue, resolveKey}));
    } else if (typeof value === OBJECT && value !== null) {
      return Object.fromEntries(
        Object.entries(value).map(([key, val]) => [key, resolve(val, {addNullIfNoValue, resolveKey})])
      );
    }
    return value;
  }

  return {
    resolve,
    getNewBindingAlias,
    getNewNodeAlias
  }
};

export default metaDataService;
