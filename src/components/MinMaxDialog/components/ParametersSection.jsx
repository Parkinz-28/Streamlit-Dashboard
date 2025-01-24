import React, { useState, useMemo, useCallback, useEffect } from 'react';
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

function ParametersSection({ taskInstances, defaultParamsList, preventDefaultParameterDeselection, updateSelectedParameterData, error, initallySelectedParameters, markFormDirty }) {
  const { t } = useTranslation();

  const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
  const [parameterGroups, setParameterGroups] = useState([]);
  const [selectedParamsMap, setSelectedParamsMap] = useState({});
  // maintaining a state variable for this as server returned default params is defined for all versions of given task type
  // but it's more useful to directly have a map of default params that are valid for the selected task version.
  const [defaultParamsMap, setDefaultParamsMap] = useState({});

  const [searchText, setSearchText] = useState('');
  const filteredGroups = useMemo(() => applySearchOnGroups(parameterGroups, searchText), [parameterGroups, searchText]);

  // we keep a wrapper to the normal state setter, this is reserved for user changes to selection only
  // this is to mark form as dirty basically
  // initial programmatic selection of default params / initially selected params, will not use this fn 
  const userSetSelectedParamsMap = useCallback((args) => {
    markFormDirty();
    setSelectedParamsMap(args);
  }, []);

  // Query to get parameter list
  const { loading } = useQuery(
    GET_TASK_DETAILS_OUTPUT,
    {
      fetchPolicy: "no-cache",
      variables: {
        objects: {
          workspace_id: currentWorkSpaceId,
          task_id: taskInstances[0].mainTaskId,
          task_instance_id: taskInstances[0].taskid,
        }
      },
      onCompleted: (res) => {
        extractParameterData(res);
      }
    }
  );

  // every time the selected params map changes, we need to also update the react hook form state in parent.
  // TO-DO: this feels awkward, ideally we should only be using either react-hook form or react state, not both. Explore.
  useEffect(() => {
    // get the list of selected param objects from the group list
    const selectedParamObjects = parameterGroups.flatMap(group =>
      Object.values(group).filter(val => val.type === PARAMETER).filter(param => selectedParamsMap[param.key])
    );
    updateSelectedParameterData(selectedParamObjects, false);

    // clean up function, when the paremeter component is un-mounted (when some task instance changes),
    // then we reset the selected parameter data to empty in the form
    return () => {
      updateSelectedParameterData([], false);
    }
  }, [selectedParamsMap]);

  /**
   * Get parameter list
   * @res - API response data
   */
  const extractParameterData = (res) => {
    if (!res?.get_task_instance_data?.length) { return; }
    const processedGroups = processDataModel(res?.get_task_instance_data[0]?.out_data_model);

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
    setSelectedParamsMap(initallySelectedParameters ? validInitiallySelectedParamMap : validDefaultParamsMap);

    setParameterGroups(processedGroups);
  };

  /**
   * Process the data model returned by server into a usable structure for parameter selection
   */
  const processDataModel = (dataModel) => {
    if (!dataModel) { return null; }

    // helper fn to basically add some properties inside each parameter object of the group
    // and also filter out parameters that aren't numbers (if this needs to be flexible in futuer the filtering rule should be a prop to this comopnent)
    const processGroup = (group, groupKey) => {
      return {
        key: groupKey,
        ...Object.keys(group).reduce((processingGroup, key) => {
          // if key is an attribute of group like display name etc, pass it through as is
          if (group[key]?.type !== PARAMETER) {
            processingGroup[key] = group[key];

          // if key is a parameter key, we want to pass through a modified version of parameter object
          } else if (group[key]?.value?.value_type !== COMPLEX && group[key]?.value?.value_type !== STRING) {
            processingGroup[key] = { key, finalPath: `${groupKey}.${key}`, ...group[key] };
          }
          return processingGroup;
        }, {})
      };
    }

    // return the sorted processed groups
    return Object.keys(dataModel)
      .map(groupKey => processGroup(dataModel[groupKey], groupKey))
      .sort((a, b) => a.order - b.order);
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

      return currentSelectionMap;
    });
  }, []);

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
          />
          {/* error message */}
          {
            !Object.keys(selectedParamsMap).length && error &&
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
                preventDefaultParameterDeselection={preventDefaultParameterDeselection}
                parameterCheckboxChange={parameterCheckboxChange}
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
  preventDefaultParameterDeselection: PropTypes.bool,
  updateSelectedParameterData: PropTypes.func,
  error: PropTypes.string,
  markFormDirty: PropTypes.func
};