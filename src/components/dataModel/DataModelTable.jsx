
import React, { useMemo} from "react";
import PropTypes from "prop-types";
import Group from "./dataModelTable/Group";
import { MODEL_KEYS } from "@core/constants";
import { useSelector } from "react-redux";
function DataModelTable(props) {
  const { aggregatorPanel, displayFormulaDialogWindow, executionStatus } = props;
  const InputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);

  const inputFilteredGroups = useMemo(() => {
    return InputGroups && Object.entries(InputGroups)
      .filter(([itemKey, item]) => item.type === MODEL_KEYS.Group)
      .sort(([a, aitem], [b, bitem]) => aitem.order - bitem.order);
  }, [InputGroups]);


  const getAccordion = () => {
      return inputFilteredGroups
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
      {inputFilteredGroups?.length > 0 && getAccordion()}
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
