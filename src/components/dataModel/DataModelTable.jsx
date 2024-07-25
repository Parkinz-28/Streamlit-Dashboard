
import React, { useMemo, useEffect, useState} from "react";
import PropTypes from "prop-types";
import Group from "./dataModelTable/Group";
import { MODEL_KEYS } from "@core/constants";
import { useSelector } from "react-redux";
function DataModelTable(props) {
  const { aggregatorPanel, displayFormulaDialogWindow, executionStatus } = props;
  const InputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const [filteredGroups, setFilteredGroups] = useState([]);

  useEffect(() => {
    if (InputGroups && window.Worker) {
      const newWorker = new Worker(new URL('./GroupWorker.js', import.meta.url));
      newWorker.postMessage({ type: MODEL_KEYS.Group, payload: InputGroups });

      newWorker.onmessage = function (e) {
        setFilteredGroups(e.data);
      };

      return () => {
        newWorker.terminate();
      };
    }
  }, [InputGroups]); 


  const getAccordion = () => {
      return filteredGroups
        .map(([groupKey, group]) => {
          return (
            <Group
              key={groupKey} 
              groupKey={groupKey} 
              groupDetails={group} 
              aggregatorPanel={aggregatorPanel} 
              displayFormulaDialogWindow={displayFormulaDialogWindow} 
              executionStatus={executionStatus}
            />
          );
        });
  };

    return (
    <>
      {filteredGroups?.length > 0 && getAccordion()}
    </>
  );
}

DataModelTable.propTypes = {
  aggregatorPanel: PropTypes.bool,
  displayFormulaDialogWindow: PropTypes.bool,
  executionStatus: PropTypes.string
};
DataModelTable.defaultProps = {
  aggregatorPanel: false,
};

export default React.memo(DataModelTable);
