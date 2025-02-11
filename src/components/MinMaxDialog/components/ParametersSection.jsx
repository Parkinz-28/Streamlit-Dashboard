import React, { useState, useMemo, useCallback } from 'react';
import { useQuery } from '@apollo/client';
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { applySearchOnGroups } from '@core/utilities/searchDataModelUtilities';
import { GET_TASK_DETAILS_OUTPUT } from "@core/services/dataService/workSpace/queries";
import { PARAMETER,COMPLEX, STRING } from "@core/constants";
import {
  HvWarningText,
  HvLoading,
  HvEmptyState,
} from "@hitachivantara/uikit-react-core";
import { css } from '@emotion/css';
import GroupAccordion from './GroupAccordion';
import ParametersActionRow from './ParametersActionRow';
import { Info } from "@hitachivantara/uikit-react-icons";
import PropTypes from 'prop-types';
import { Origin_ReplaceRegex } from '@core/utilities/regex';

const styling = {
  emptySearchResult: css({
    justifyContent: 'center',
    alignItems: 'center',
    width: 'inherit',
    margin: '0px 16px'
  }),
  parameterErroMessageClass: css({
    padding: '0px 16px'
  }),
  loader: css({
    margin: '40px 0'
  })
};

function ParametersSection({ taskInstances, defaultParamsList, updateSelectedParameterData, error, initallySelectedParameters, markFormDirty, selectedTaskTypeLabel }) {
  const { t } = useTranslation();

  const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);

  // this flag we are using to decide whether to display input parameters (in addition to output parameters) or not
  const showInputParameters = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration?.isDisplayInputParameter);;
  // this flag we are using to remove the complex and string value type parameters
  const onlyNumberParametersAllowed = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration?.onlyNumberParametersAllowed);
  // this flag we are using to disable all parameter checkboxes
  const preventParameterSelection = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration?.preventParameterSelection);
  // this flag is used to disable the default parameter checkboxes
  const preventDefaultParameterDeselection = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration?.preventDefaultParameterDeselection);

  const [parameterGroups, setParameterGroups] = useState([]);
  const [selectedParamsMap, setSelectedParamsMap] = useState({});
  // maintaining a state variable for this as server returned default params is defined for all versions of given task type
  // but it's more useful to directly have a map of default params that are valid for the selected task version.
  const [defaultParamsMap, setDefaultParamsMap] = useState({});

  // some parameters could have the same key (if you remove the origin from it), or the same display name
  // we call these parameter doppelgangers and they cannot be selected together
  // here we create a convenient data structure to help find selected doppelgangers so we can show error
  const doppelgangerParametersMap = useMemo(() => {
    const allParameters = parameterGroups.flatMap(grp => Object.values(grp)).filter(obj => obj.type === PARAMETER);
    const paramsByOriginalKeyMap = {};
    const paramsByDisplayNameMap = {};
    // create two maps grouping the parameters, one by original key, and one by display name
    allParameters.forEach(paramObj => {
      const paramKeyWithoutOrigin = paramObj.key.replace(Origin_ReplaceRegex, '');
      paramsByOriginalKeyMap[paramKeyWithoutOrigin] = [...(paramsByOriginalKeyMap[paramKeyWithoutOrigin] || []), paramObj.key];
      paramsByDisplayNameMap[paramObj.displayName] = [...(paramsByDisplayNameMap[paramObj.displayName] || []), paramObj.key];
    });

    // now loop through all the parameters, and add to the doppelgangersmap,
    // any parameters that lie same group as the given paramter
    const doppelgangersMap = {};
    allParameters.forEach(paramObj => {
      const paramKeyWithoutOrigin = paramObj.key.replace(Origin_ReplaceRegex, '');
      doppelgangersMap[paramObj.key] = [
        ...paramsByOriginalKeyMap[paramKeyWithoutOrigin],
        ...paramsByDisplayNameMap[paramObj.displayName]
      ].filter(key => key !== paramObj.key);
    });

    return doppelgangersMap;
  }, [parameterGroups]);

  // a map of all parameters that need to show error
  // currently it's a bit non-generalized, only one type of error (non-uniqueness error is taken into account)
  // but since we don't expect more kinds of errors to come, intentionally just left this a map of keys with booleans.
  // and the parameter checkbox comopnent will display a hardcoded non-uniqueness error in case of error: true
  const paramErrorsMap = useMemo(() => {
    const paramsWithError = Object.keys(doppelgangerParametersMap)
      .filter(key => selectedParamsMap[key])
      .filter(key => doppelgangerParametersMap[key].some(dopple => selectedParamsMap[dopple]));

    return Object.fromEntries(paramsWithError.map(key => [key, true]));
  }, [selectedParamsMap, doppelgangerParametersMap]);

  // search and filtered parameters
  const [searchText, setSearchText] = useState('');
  const filteredGroups = useMemo(() => applySearchOnGroups(parameterGroups, searchText), [parameterGroups, searchText]);

  // every time the selected params map changes, we need to also update the react hook form state in parent.
  // TO-DO: this feels awkward, ideally we should only be using either react-hook form or react state, not both. Explore.
  const updateFormData = useCallback((newSelectionMap, allParameterGroups, shouldValidate = true) => {
    // get the list of selected param objects from the group list
    const selectedParamObjects = allParameterGroups.flatMap(group =>
      Object.values(group).filter(val => val.type === PARAMETER).filter(param => newSelectionMap[param.key])
    );
    updateSelectedParameterData(selectedParamObjects, shouldValidate);
  }, [updateSelectedParameterData])

  // we keep a wrapper to the normal state setter, this is reserved for user changes to selection only
  // this is to mark form as dirty basically
  // initial programmatic selection of default params / initially selected params, will not use this fn
  const userSetSelectedParamsMap = useCallback((newSelectionMap) => {
    markFormDirty();
    setSelectedParamsMap(newSelectionMap);
    updateFormData(newSelectionMap, parameterGroups);
  }, [updateFormData, parameterGroups]);

  // Query to get parameter list
  const { loading } = useQuery(
    GET_TASK_DETAILS_OUTPUT,
    {
      fetchPolicy: "no-cache",
      variables: {
        objects: {
          workspace_id: currentWorkSpaceId,
          task_id: taskInstances[0].mainTaskId,
          task_instance_id: taskInstances[0].taskInstanceId,
        }
      },
      onCompleted: (res) => {
        extractParameterData(res);
      }
    }
  );

  /**
   * Get parameter list
   * @res - API response data
   */
  const extractParameterData = (res) => {
    if (!res?.get_task_instance_data?.length) { return; }
    const processedGroups = [
      ...(showInputParameters ? processDataModel(res?.get_task_instance_data[0]?.in_data_model, 'input', 1) : []),
      ...processDataModel(res?.get_task_instance_data[0]?.out_data_model, 'output', 2)
    ];

    // return selected prameters list
    const getValidParamsMapFromList = (paramList) => {
      const allParameterKeys = processedGroups.flatMap(grp => Object.keys(grp).filter(key => grp[key].type === PARAMETER));

      // we can't just rely on the default params defined in the config, as those defaults are for all versions of task type
      // some specific version selected by the user might not have all the parameters defined in the default param list
      const validParamsList = paramList?.filter(paramKey => allParameterKeys.includes(paramKey)) || [];

      const validParamsMap = {};
      validParamsList.forEach(key => validParamsMap[key] = true);
      return validParamsMap;
    };

    // to set the default parameters that are selected,
    const validDefaultParamsMap = getValidParamsMapFromList(defaultParamsList);
    setDefaultParamsMap(validDefaultParamsMap);

    // to set initially selected parameters
    const validInitiallySelectedParamMap = getValidParamsMapFromList(initallySelectedParameters);

    // either we set it to initially selectd params or we set it to default params
    const newSelectionMap = initallySelectedParameters ? validInitiallySelectedParamMap : validDefaultParamsMap;
    setSelectedParamsMap(newSelectionMap);
    // when updating the form data for selected params map here, we ask it not to validate the form
    // (so that minimum 1 param selected error doesn't come up from the beginning)
    updateFormData(newSelectionMap, processedGroups, false);

    setParameterGroups(processedGroups);
  };

  /**
   * Process the data model returned by server into a usable structure for parameter selection
   */
  const processDataModel = (dataModel, origin, inputOutputGroupOrder) => {
    if (!dataModel) { return null; }

    // helper fn to basically add some properties inside each parameter object of the group
    // and also filter out parameters that aren't numbers (if this needs to be flexible in futuer the filtering rule should be a prop to this comopnent)
    const processGroup = (group, groupKey) => {
      return {
        key: `${origin}.${groupKey}`,
        origin, // this will be to display in UI group header whether it's input or output
        ...Object.keys(group).reduce((processingGroup, key) => {
          // if key is an attribute of group like display name etc, pass it through as is
          if (group[key]?.type !== PARAMETER) {
            processingGroup[key] = group[key];

          // if key is a parameter key, we want to pass through a modified version of parameter object
          } else if (!onlyNumberParametersAllowed || (group[key]?.value?.value_type !== COMPLEX && group[key]?.value?.value_type !== STRING)) {
            processingGroup[`${origin}-${key}`] = {
              key: `${origin}-${key}`,
              finalPath: `${origin}.${groupKey}.${key}`,
              origin,
              groupOrder: group.order,
              inputOutputGroupOrder: inputOutputGroupOrder,
              ...group[key],
            };
          }
          return processingGroup;
        }, {})
      };
    }

    if( preventParameterSelection ) {
      dataModel = getDefaultParameterGroupList(dataModel, origin);
    }

    // return the sorted processed groups
    return Object.keys(dataModel)
      .map(groupKey => processGroup(dataModel[groupKey], groupKey))
      .sort((a, b) => a.order - b.order);
  }


  /* return only default parameter groups */
  const getDefaultParameterGroupList = (dataModel, origin) => {
    const proccesedGroup = {};
    for ( const key in dataModel) {
        const parentObject = dataModel[key];
        const filteredObject = {}
        const filteredKeys = Object.keys(parentObject).filter(key => defaultParamsList.indexOf(origin+'-'+key) > -1);
        filteredKeys.forEach(filteredKey => filteredObject[filteredKey] = parentObject[filteredKey]);

        for (const dataKey in parentObject) {
          if(typeof parentObject[dataKey] !== "object") {
            filteredObject[dataKey] = parentObject[dataKey]
          }
        }
       if (filteredKeys.length) {
        proccesedGroup[key] = filteredObject;
       }
    }
    return proccesedGroup;
  }

  /**
   * To handle parameter checkBox change
   * @event - clicked parameter checkbox data
   */
  const parameterCheckboxChange = useCallback((parameterObject) => {
    markFormDirty();
    setSelectedParamsMap((previousState) => {
      const currentSelectionMap = { ...previousState };

      // check if parameter is already selected, if yes, then we need to toggle selection and remove from map
      if (currentSelectionMap[parameterObject.key]) {
        delete currentSelectionMap[parameterObject.key];
      } else {
        // else we need to add this param key to the selection map
        currentSelectionMap[parameterObject.key] = true;
      }

      // update the form data as well for validations
      updateFormData(currentSelectionMap, parameterGroups);

      return currentSelectionMap;
    });
  }, [updateFormData, parameterGroups]);

  return (
    <>
      { loading && (<HvLoading className={styling.loader}/>)}
      {
        !loading && !!parameterGroups?.length &&
        <>
          <ParametersActionRow
            parameterGroups={parameterGroups}
            selectedParamsMap={selectedParamsMap}
            defaultParamsMap={defaultParamsMap}
            setSelectedParamsMap={userSetSelectedParamsMap}
            searchText={searchText}
            setSearchText={setSearchText}
            preventDefaultParameterDeselection={preventDefaultParameterDeselection}
            preventParameterSelection={preventParameterSelection}
          />
          {/* error message */}
          {
            error &&
            <HvWarningText className={`${styling.parameterErroMessageClass}`} isVisible={true}>
              {error}
            </HvWarningText>
          }
          {/* Search result not found message */}
          {
            !filteredGroups?.length && searchText &&
            <HvEmptyState
              message={t("ControlPanel.SearchEmptyMessage", { searchText })}
              icon={<Info />}
            />
          }
          {
            filteredGroups.map(group => (
              <GroupAccordion
                key={group.key}
                group={group}
                overallSelectedParamsMap={selectedParamsMap}
                defaultParamsMap={defaultParamsMap}
                overallParamErrorsMap={paramErrorsMap}
                preventDefaultParameterDeselection={preventDefaultParameterDeselection}
                parameterCheckboxChange={parameterCheckboxChange}
                selectedTaskTypeLabel={selectedTaskTypeLabel}
                preventParameterSelection={preventParameterSelection}
              />
            ))
          }
        </>
      }
    </>

  )
}

export default React.memo(ParametersSection);

ParametersSection.propTypes = {
  taskInstances: PropTypes.array,
  defaultParamsList: PropTypes.array,
  initallySelectedParameters: PropTypes.array,
  updateSelectedParameterData: PropTypes.func,
  error: PropTypes.string,
  markFormDirty: PropTypes.func,
  selectedTaskTypeLabel: PropTypes.string
};