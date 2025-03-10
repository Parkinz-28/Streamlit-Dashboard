import { PARAMETER, GROUP, OBJECT  } from "@core/constants";
import { taskNodeTypes } from "@core/enums";

// different node types have different keys for display name, description etc
// also integrators are special, they use target display name if that is provided, else they use source display name (which should always be provided)
// hence the preferred and fallback flow for integrators
const nodeTypePropertiesMap = {
  [taskNodeTypes.integrator]: { preferred: ['targetDisplayName', 'targetDescription'], fallback: ['sourceDisplayName', 'sourceDescription'] },
  [taskNodeTypes.aggregator]: { preferred: ['sourceDisplayName', 'sourceDescription'] },
  [taskNodeTypes.task]: { preferred: ['displayName', 'description'] }
};

// check if given string includes the given search text
// case insensitive search
const checkMatch = (str, searchText) => {
  return str?.toLowerCase().includes(searchText.toLowerCase());
}

// check if the parameter does not match the given search text
// (search is on parameter display name and description properties)
const doesParameterMatchSearch = (parameter, searchText, nodeType = taskNodeTypes.task) => {
  // List of properties to check for a match
  // get the preferred and fallback options for properties to apply search on
  const propertyOptions = nodeTypePropertiesMap[nodeType];
  // if preferred properties exist and are defined in parameter, use them to apply search, else use the fallback properties
  const propertiesToCheck = propertyOptions.preferred.some(prop => !!parameter[prop]) ? propertyOptions.preferred : propertyOptions.fallback;

  return propertiesToCheck.some((property) => checkMatch(parameter[property], searchText));
};

// filter out the parameters within a given group that match the given search text
// return a new group object that contains only the filtered parameters (leaving other properties of the group untouched)
// search is performed on each parameter's displayName and description properties
const applySearchOnSingleGroup = (group, searchText, nodeType) => {
  return Object.keys(group).reduce((filteredGroup, key) => {
    if (group[key].type === GROUP) {
      // if the current item is a sub-group, recursively apply search on the sub-group
      filteredGroup[key] = applySearchOnSingleGroup(group[key], searchText, nodeType);
      return filteredGroup;
    }

    // handle the properties of group like group name etc (search should not affect these props)
    if (group[key].type !== PARAMETER) {
      filteredGroup[key] = group[key];
      return filteredGroup;
    }

    // If the parameter does not match the search text, return
    if (!doesParameterMatchSearch(group[key], searchText, nodeType)) {
      return filteredGroup;
    }

    // parameter matched search, so add it to the final group object
    filteredGroup[key] = group[key]; 
    return filteredGroup;
  }, {});
}

// after filtering the each groups, the returned group object, might not have any parameters that match the search
// this method returns a boolean on whether the group contains any parameters or not

const getParameterCountOfGroup = (group) => {
  let paramCount = 0;
  Object.keys(group).forEach((key) => {
    if (group[key].type === PARAMETER) {
      (paramCount += 1);
    }
    if (group[key].type === GROUP) {
      (paramCount += getParameterCountOfGroup(group[key]));
      return paramCount;
    }
  });
  return paramCount;
};

// Check if a group contains any parameters (used to decide whether to keep the group in the filtered results)
const doesGroupHaveAnyParams = (group) => {
  return getParameterCountOfGroup(group) > 0;
};


// the main function that is used to apply search on a data model
// the groups object argument can either be an array of groups or it could be an object with various group keys, each which point to a group object
// search is performed on each group, to filter out paramters from the group based on search text
export const applySearchOnGroups = (groups, searchText, nodeType = taskNodeTypes.task) => {
  if (!searchText) { return groups; }
  if (Array.isArray(groups)) {
    return groups.map(group => applySearchOnSingleGroup(group, searchText.trim()), nodeType).filter(doesGroupHaveAnyParams);
  }

  if (typeof groups === OBJECT) {
    return Object.keys(groups).reduce((filteredGroups, groupKey) => {
      // Apply search on the current group
      filteredGroups[groupKey] = applySearchOnSingleGroup(groups[groupKey], searchText.trim(), nodeType);
      // Remove the group if it has no parameters matching the search text
      if (!doesGroupHaveAnyParams(filteredGroups[groupKey])) {
        delete filteredGroups[groupKey];
      }
      return filteredGroups;
    }, {});
  }
}

// Function to apply search on a list of parameters
// Returns a list of parameters that match the search text (filtered by displayName and description)
export const applySearchOnParametersList = (params, searchText, nodeType = taskNodeTypes.task) => {
  if (!searchText) {
    return params;
  }
  // Filter the list of parameters by checking if they match the search text
  if (Array.isArray(params)) {
    return params.filter((param) =>
      doesParameterMatchSearch(param, searchText, nodeType)
    );
  }
};