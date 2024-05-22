
import React from "react";
import PropTypes from "prop-types";
import Group from "./dataModelTable/Group";
import { MODEL_KEYS } from "@core/constants";
import { useSelector } from "react-redux";
function DataModelTable(props) {
  const InputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const { aggregatorPanel, displayFormulaDialogWindow, executionStatus } = props;
  const getAccordion = () => {
    if (InputGroups) {
      return Object.entries(JSON.parse(JSON.stringify(InputGroups)))
        .filter(([itemKey, item]) => item.type === MODEL_KEYS.Group)
        .sort(([a,aitem], [b,bitem]) => aitem.order - bitem.order)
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
    }
  };

    return (
    <>
      {getAccordion()}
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

export default DataModelTable;
