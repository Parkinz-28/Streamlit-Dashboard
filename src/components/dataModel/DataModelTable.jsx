
import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import Group from "./dataModelTable/Group";
import { MODEL_KEYS } from "@core/constants";
import { useSelector } from "react-redux";
import { HvLoading } from "@hitachivantara/uikit-react-core";
import ComputingInputOutputHeader from "../../pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/ComputingInputOutputHeader";
import metaDataService from "../../core/utilities/metaDataService";

function DataModelTable(props) {
  const { displayFormulaDialogWindow } = props;
  const InputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const InputMetadata = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);

  const [filteredGroups, setFilteredGroups] = useState([]);

  // This we are using to display the headers in input section
  const inputHeaders = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration)?.inputHeaders;

  // Resolve node aliases by using metadata and input groups
  const resolvedInputGroups = useMemo(() => {
    const { resolve } = metaDataService(InputMetadata);
    return resolve(InputGroups);
  }, [InputGroups, InputMetadata]);

  useEffect(() => {
    if (resolvedInputGroups && window.Worker) {
      const newWorker = new Worker(new URL('./worker/GroupWorker.js', import.meta.url));
      newWorker.postMessage({ type: MODEL_KEYS.Group, payload: resolvedInputGroups });

      newWorker.onmessage = function (e) {
        setFilteredGroups(e.data);
      };

      return () => {
        newWorker.terminate();
      };
    }
  }, [InputGroups]);


  const getAccordion = () => {
    return (
      <>
        {
          // Loading the input section headers
        inputHeaders && ( <ComputingInputOutputHeader inputOutputConfigData={inputHeaders} /> )
        }

        {filteredGroups.map(([groupKey, group]) => {
          return (
            <Group
              key={groupKey}
              groupKey={groupKey}
              groupDetails={group}
              displayFormulaDialogWindow={displayFormulaDialogWindow}
            />
          );
        })}
      </>
    );
  };

    return (
    <>
      {filteredGroups?.length > 0 ? getAccordion() : <HvLoading style={{height: "100%"}}/>}
    </>
  );
}

DataModelTable.propTypes = {
  displayFormulaDialogWindow: PropTypes.func
};

export default React.memo(DataModelTable);
