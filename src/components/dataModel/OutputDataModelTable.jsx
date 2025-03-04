import React, { useMemo, useDeferredValue } from "react";
import { useSelector } from "react-redux";
import { MODEL_KEYS } from "@core/constants";
import { HvLoading , HvEmptyState } from "@hitachivantara/uikit-react-core";
import {createFakeGroups} from '@core/utilities/fakeParamerterUtilities';
import ComputingInputOutputHeader from "../../pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/ComputingInputOutputHeader";
import metaDataService from "../../core/utilities/metaDataService";
import PropTypes from "prop-types";
import { applySearchOnGroups } from '@core/utilities/searchDataModelUtilities';
import { Info } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { css } from "@emotion/css";
import Group from "./dataModelTable/Group";

const classes = {
  loading : css({
    height : "calc(100% - 42px)",
  }),
  noResultsMessage: css({
    alignItems:"flex-start",
    paddingTop:"10px"
  })
}
function OutputDataModelTable({ searchText, containerRef }) {
  const OutputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode.Output);
  const InputMetadata = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);

  const initOutputValue = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initOutputValue);
  const { t } = useTranslation();

  // This coalasceParametersBy is used to create the fake groups to load the data in multiple columns
  const coalasceParametersBy = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration)?.coalasceParametersBy;

  // This outputHeaders is used to display the headers in output section
  const outputHeaders = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration)?.outputHeaders;

  // Resolve node aliases by using the input meta data and output groups
  const resolvedOutputGroups = useMemo(() => {
    const { resolve } = metaDataService(InputMetadata);
    return resolve(OutputGroups);
  }, [OutputGroups, InputMetadata]);

  // Creating fake groups
  // In this we are changing the structure of outputgroups and loading the data in columns instead of rows
  // e.g In MMnT V2 we are showing 4 rows like C-min, C-max, C-min_tol, & C-max_tol but using fake groups we can display this 4 rows data into 4 columns.
  // Adding new object in initOutputValue and using as a outputValueDictonary to display the value in input box by using the property key.
  const { outputGropusToRender, outputValueDictonary } = useMemo(() => {
    if (resolvedOutputGroups && coalasceParametersBy) {
      // return fake groups and fake init output value object
      return createFakeGroups(resolvedOutputGroups, coalasceParametersBy, initOutputValue);
    } else {
      return { outputGropusToRender: resolvedOutputGroups, outputValueDictonary: initOutputValue };
    }
  }, [OutputGroups, initOutputValue]);

  const filteredGroups = useDeferredValue(useMemo(() => {
    return outputGropusToRender && Object.entries(applySearchOnGroups(outputGropusToRender, searchText))
      .filter(([itemKey, item]) => item.type === MODEL_KEYS.Group)
      .sort(([a, aitem], [b, bitem]) => aitem.order - bitem.order)
  }, [outputGropusToRender, searchText]));

  const getAccordion = () => {
    return (
      <>
        {outputHeaders && (
          <ComputingInputOutputHeader
            inputOutputConfigData={outputHeaders}
          />
        )}
        {
          filteredGroups.map(([groupKey, group]) => 
            <Group
              isOutputGroup={true}
              key={groupKey}
              groupKey={groupKey}
              groupDetails={group}
              initOutputValue={outputValueDictonary}
              containerRef={containerRef}
            />
          )}
      </>
    );
  };

  return (
    <>
      {filteredGroups?.length > 0 && getAccordion()}
      {filteredGroups?.length === 0 && OutputGroups && searchText && <HvEmptyState className={classes.noResultsMessage} message={t("ControlPanel.SearchEmptyMessage", { searchText: searchText })} icon={<Info />}/>}
      {filteredGroups?.length === 0 && (!OutputGroups || !searchText) && <HvLoading className={classes.loading}  /> }
    </>
  );
}
OutputDataModelTable.propTypes = {
  searchText: PropTypes.string,
  containerRef: PropTypes.object
};

export default React.memo(OutputDataModelTable);
