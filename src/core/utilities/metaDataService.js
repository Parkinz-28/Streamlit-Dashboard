import { EMPTY_VAL, ALIAS_END, ALIAS_START, aliasPrefixMap, OBJECT, STRING, SOURCEVALUE, DELETED_SOURCE, BOOLEAN } from "@core/constants";
import { aliasPrefix } from "@core/enums";
import { AliasPatternRegex } from "./regex";
import { extractAliasName } from "@core/utilities/metaDataUtilities";
import { convertToBoolean } from "./misc";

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

  const getAliasObj = (placeholder) => {
    const key = placeholder.slice(ALIAS_START.length, -ALIAS_END.length); // Removing the [[ ]]
    return inputMetaData?.aliases?.[key] || inputMetaData?.nodeAliases?.[key];
  }

  const isSourceNodeDeleted = (placeholder) => {
    const aliasObj = getAliasObj(placeholder);
    return !aliasObj || aliasObj.isSourceNodeDeleted;
  }

  const isSourceParamDeleted = (placeholder) => {
    const aliasObj = getAliasObj(placeholder);
    return !aliasObj || aliasObj.isSourceParamDeleted;
  }

  const getResolvedValue = (placeholder, addNullIfNoValue = false, resolveKey = SOURCEVALUE) => {
    const aliasObj = getAliasObj(placeholder);
    const placeholderValue = aliasObj ? aliasObj?.[resolveKey] : DELETED_SOURCE; // temporary solution for deleted sources until we find a better flow to show same message
    if ((placeholderValue === '' || placeholderValue === null || placeholderValue === EMPTY_VAL) && addNullIfNoValue) return EMPTY_VAL;
    return placeholderValue === '' ? EMPTY_VAL : placeholderValue
  }

  const resolve = (value, args = {}) => {
    const { addNullIfNoValue, resolveKey } = { addNullIfNoValue : false, resolveKey : SOURCEVALUE, ...args }
    if (typeof value === STRING) {
      const count = value.match(AliasPatternRegex)?.length || 0;
      if (count === 1) { return getResolvedValue(value, addNullIfNoValue, resolveKey); }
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

  const setupNodeBindingData = ({ sourceParamValue, sourceParamUnitValue, sourceNodeId, sourceParamterOrigin,
    sourceParameterPath, sourceParameterName, inputMetaDataDetails, bindingItemValue,
    targetParameterDetails }) => {
  
    const allBindingKeys = inputMetaDataDetails?.aliases ? Object.keys(inputMetaDataDetails.aliases) : [];
    const editBindingKey =  extractAliasName(bindingItemValue)
  
    // creating new metadata key (ex: v1)
    let metaDataKey = getNewBindingAlias();
  
    // checking whether current binding key already exists in aliases data ( edit flow )
    if (allBindingKeys?.includes(editBindingKey)) {
      metaDataKey = editBindingKey;
    }

    sourceParamValue = targetParameterDetails?.value?.value_type === BOOLEAN ? convertToBoolean(sourceParamValue) : sourceParamValue;
    const validatedParamValue =
    typeof sourceParamValue === "boolean" ||
    isNaN(sourceParamValue) ||
    sourceParamValue?.includes(",") ||
    sourceParamValue?.includes(";")
      ? sourceParamValue 
      : parseFloat(sourceParamValue);



    const sourceValue =
      sourceParamValue === EMPTY_VAL || sourceParamValue === null
        ? null
        : validatedParamValue

    // creating aliases data for input
    const aliasesData = {
      sourceNodeId: parseInt(sourceNodeId),
      path: sourceParameterPath,
      sourceValue,
      origin: sourceParamterOrigin,
      sourceUnit: sourceParamUnitValue,
      valueType: targetParameterDetails?.value?.value_type,
      name: sourceParameterName
    };
  
    // metaDataKey---> alias key ex: [[v1]]
    // aliasesData-- > complete info regarding node and alias
    return { metaDataKey, aliasesData };
  };

  return {
    resolve,
    getNewBindingAlias,
    getNewNodeAlias,
    setupNodeBindingData,
    isSourceNodeDeleted,
    isSourceParamDeleted
  }
};

export default metaDataService;
