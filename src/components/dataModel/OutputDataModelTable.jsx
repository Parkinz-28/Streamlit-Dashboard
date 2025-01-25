import React, { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { MODEL_KEYS } from "@core/constants";
import OutputGroup from "./dataModelTable/OutputGroup";
import { HvLoading , HvEmptyState } from "@hitachivantara/uikit-react-core";
import {createFakeGroups} from '@core/utilities/fakeParamerterUtilities';
import ComputingInputOutputHeader from "../../pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/ComputingInputOutputHeader";
import metaDataService from "../../core/utilities/metaDataService";
import PropTypes from "prop-types";
import { applySearchOnGroups } from '@core/utilities/searchDataModelUtilities';
import { Info } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { css } from "@emotion/css";

function OutputDataModelTable(props) {
  const {outputSearchText} = props;
  const OutputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode.Output);
  const InputMetadata = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);

  const initOutputValue = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initOutputValue);
  const [filteredGroups, setFilteredGroups] = useState([]);
  const { t } = useTranslation();


  const styles = {
    loading : css({
      height : "calc(100% - 42px)",
    }),
    searchtext: css({
      alignItems:"flex-start",
      paddingTop:"10px"
    })
  }
  const classes = styles;
  // This coalasceParametersBy is used to create the fake groups to load the data in multiple columns
  const coalasceParametersBy = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration)?.coalasceParametersBy;

  // This outputHeaders is used to display the headers in output section
  const outputHeaders = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration)?.outputHeaders;

  // Resolve node aliases by using the input meta data and output groups
  const resolvedOutPutGroups = useMemo(() => {
    const { resolve } = metaDataService(InputMetadata);
    return resolve(OutputGroups);
  }, [OutputGroups, InputMetadata]);

  // Creating fake groups
  // In this we are changing the structure of outputgroups and loading the data in columns instead of rows
  // e.g In MMnT V2 we are showing 4 rows like C-min, C-max, C-min_tol, & C-max_tol but using fake groups we can display this 4 rows data into 4 columns.
  // Adding new object in initOutputValue and using as a outputValueDictonary to display the value in input box by using the property key.
  const { outputGropusToRender, outputValueDictonary } = useMemo(() => {
    if (resolvedOutPutGroups && coalasceParametersBy) {
      // return fake groups and fake init output value object
      return createFakeGroups(resolvedOutPutGroups,coalasceParametersBy,initOutputValue);
    } else {
      return { outputGropusToRender: resolvedOutPutGroups ,outputValueDictonary: initOutputValue };
    }
 }, [OutputGroups, initOutputValue]);

  useEffect(() => {
    if (outputGropusToRender && window.Worker) {
      const newWorker = new Worker(new URL('./worker/GroupWorker.js', import.meta.url));
      newWorker.postMessage({ type: MODEL_KEYS.Group, payload: applySearchOnGroups(outputGropusToRender,outputSearchText) });

      newWorker.onmessage = function (e) {
        setFilteredGroups(e.data);
      };

      return () => {
        newWorker.terminate();
      };
    }
  }, [OutputGroups,outputSearchText]);    


  const getAccordion = () => {
    return (
      <>
        {outputHeaders && (
          <ComputingInputOutputHeader
            inputOutputConfigData={outputHeaders}
          />
        )}
        {filteredGroups.map(([groupKey, group]) => {
          return (
            <OutputGroup
              key={groupKey}
              groupKey={groupKey}
              groupDetails={group}
              initOutputValue={outputValueDictonary}
            />
          );
        })}
      </>
    );
  };

  return (
    <>
      {filteredGroups?.length > 0 && getAccordion()}
      {filteredGroups?.length === 0 && OutputGroups && outputSearchText && <HvEmptyState className={classes.searchtext} message={t("ControlPanel.SearchEmptyMessage",{ searchText:outputSearchText })} icon={<Info />}/>}
      {filteredGroups?.length === 0 && !OutputGroups && <HvLoading className={classes.loading}  /> }
    </>
  );
}
OutputDataModelTable.propTypes = {
  outputSearchText: PropTypes.string,
};

export default React.memo(OutputDataModelTable);
