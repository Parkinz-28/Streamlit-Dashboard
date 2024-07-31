import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { MODEL_KEYS } from "@core/constants";
import OutputGroup from "./dataModelTable/OutputGroup";

function OutputDataModelTable(props) {
  const OutputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode.Output);
  const initOutputValue = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initOutputValue);
  const [filteredGroups, setFilteredGroups] = useState([]);

  useEffect(() => {
    if (OutputGroups && window.Worker) {
      const newWorker = new Worker(new URL('./worker/GroupWorker.js', import.meta.url));
      newWorker.postMessage({ type: MODEL_KEYS.Group, payload: OutputGroups });

      newWorker.onmessage = function (e) {
        setFilteredGroups(e.data);
      };

      return () => {
        newWorker.terminate();
      };
    }
  }, [OutputGroups]);    


  const getAccordion = () => {
      return filteredGroups.map(([groupKey, group]) => {
        return (
          <OutputGroup key={groupKey} groupKey={groupKey} groupDetails={group} initOutputValue={initOutputValue}  />
        );
      });
  };

  return (
    <>
      {filteredGroups && getAccordion()}
    </>
  );
}

export default React.memo(OutputDataModelTable);
