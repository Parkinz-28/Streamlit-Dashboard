import { PARAMETER } from "@core/constants";

/* check suffix is matching in string or not and return matching suffix */
const matchingSuffixInString = (str, suffixes) => {
  return suffixes.find((suffix) => str.endsWith(suffix));
};

/* create empty fake parameter object */
const createEmptyFakeParameter = (originalParameter, coalasceParametersBy) => {
  return {
    type: PARAMETER,
    // display name of the fake parameter should also not have the suffix (as it's now a shared display name for multiple real params)
    displayName: removeSuffixesFromString(
      originalParameter.displayName,
      coalasceParametersBy
    ),
    order: originalParameter?.order,
    description: originalParameter?.description
  };
};

const removeSuffixesFromString = (str, suffixes) => {
  // we must not blindly replace all matching substrings from the string
  // only a matching substring that is also a suffix must be removed
  // e.g. if input string is "some_swedish_param_key" and the suffixes is ["swedish", "brazilian"],
  // the output must be "some_swedish_param_key"
  const suffixToRemove = matchingSuffixInString(str, suffixes);
  return suffixToRemove
    ? str.replace(new RegExp(suffixToRemove + "$"), "")
    : str;
};

const createFakePropertyFromParameterValue = (
  originalParameter,
  coalasceParametersBy,
  fakePropertyKey
) => {
  // INFO: if more modifications aren't required, we don't need this function really
  // add order property against the suffix matching and use index
  return {
    ...originalParameter.value,
    order: coalasceParametersBy.indexOf(fakePropertyKey),
  };
};

/* update value data structure of init output value data */
const updateValueDictionary = (
  valueDict,
  originalParamKey,
  fakeParamKey,
  fakePropertyKey
) => {
  valueDict[fakeParamKey] = valueDict[fakeParamKey] || {};
  valueDict[fakeParamKey][fakePropertyKey] = valueDict[originalParamKey]?.value;
};

/* create fake groups data*/
const createFakeGroup = (group, coalasceParametersBy, valueDictionary) => {
  let fakeGroup = {};

  // iterate through all the props of the group and process each item to be put into the new fake group
  Object.keys(group).forEach((key) => {
    // properties of group like group display name etc should be passed as is in the fake group
    // we're only interested in modifying the parameters
    if (group[key].type !== PARAMETER) {
      fakeGroup[key] = group[key];
      return group[key];
    }

    // if the parameter key does not have any of the given suffixes, that means this paramter must be passed as is
    // i.e. no fake parameter created for this
    if (!matchingSuffixInString(key, coalasceParametersBy)) {
      fakeGroup[key] = group[key];
      return group[key];
    }

    // when there is a match of any of the suffixes in the parameter key,
    // this param should now be part of a coalasced fake parameter
    let fakeParamKey = `fake_${removeSuffixesFromString(key, coalasceParametersBy)}`;

    // if the fake parameter hasn't been already aded to the group, we create one
    fakeGroup[fakeParamKey] =
      fakeGroup[fakeParamKey] ||
      createEmptyFakeParameter(group[key], coalasceParametersBy);

    // add the original paramater as a "property" of this coalasced fake parameter
    const fakePropertyKey = matchingSuffixInString(key, coalasceParametersBy);
    fakeGroup[fakeParamKey][fakePropertyKey] =
      createFakePropertyFromParameterValue(
        group[key],
        coalasceParametersBy,
        fakePropertyKey
      );

    // we also have to udpate the value dictionary, so that the values of these fake properties can be accessed later by component
    updateValueDictionary(valueDictionary, key, fakeParamKey, fakePropertyKey);
  });
  return fakeGroup;
};

/* create fake groups and return final object */
export const createFakeGroups = (
  groups,
  coalasceParametersBy,
  valueDictionary
) => {
  const fakeGroups = {};
  const fakeValueDictionary = { ...valueDictionary };
  Object.keys(groups).forEach(
    (groupKey) =>
      (fakeGroups[groupKey] = createFakeGroup(
        groups[groupKey],
        coalasceParametersBy,
        fakeValueDictionary
      ))
  );
  return {
    outputGropusToRender: fakeGroups,
    outputValueDictonary: fakeValueDictionary,
  };
};
