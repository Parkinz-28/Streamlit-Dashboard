import { PARAMETER } from "@core/constants";

// check if given string includes the given search text
// case insensitive search
const checkMatch = (str, searchText) => {
  return str.toLowerCase().includes(searchText.toLowerCase());
}

// filter out the parameters within a given group that match the given search text
// return a new group object that contains only the filtered parameters (leaving other properties of the group untouched)
// search is performed on each parameter's displayName and description properties
const applySearchOnSingleGroup = (group, searchText) => {
  return Object.keys(group).reduce((filteredGroup, key) => {
    // handle the properties of group like group name etc (search should not affect these props)
    if (group[key].type !== PARAMETER) {
      filteredGroup[key] = group[key];
      return filteredGroup;
    }

    // check if the parameter does not match the given search text
    // (search is on parameter display name and description properties)
    if (!checkMatch(group[key].description, searchText) && !checkMatch(group[key].displayName, searchText)) { 
      // the parameter did not match the search, so don't add it to the final group object
      return filteredGroup; 
    }

    // parameter matched search, so add it to the final group object
    filteredGroup[key] = group[key]; 
    return filteredGroup;
  }, {});
}

// after filtering the each groups, the returned group object, might not have any parameters that match the search
// this method returns a boolean on whether the group contains any parameters or not
const doesGroupHaveAnyParams = (group) => {
  return Object.keys(group).filter(key => group[key].type === PARAMETER).length > 0;
}

// the main function that is used to apply search on a data model
// the groups object argument can either be an array of groups or it could be an object with various group keys, each which point to a group object
// search is performed on each group, to filter out paramters from the group based on search text
export const applySearchOnGroups = (groups, searchText) => {
  if (!searchText) { return groups; }
  if (Array.isArray(groups)) {
    return groups.map(group => applySearchOnSingleGroup(group, searchText.trim())).filter(doesGroupHaveAnyParams);
  }
}

