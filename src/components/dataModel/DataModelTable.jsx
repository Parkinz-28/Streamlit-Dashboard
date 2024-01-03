
import React from "react";
import PropTypes from "prop-types";
import useDataModel from "./useDataModel";
import Group from "./dataModelTable/Group";
import { modelKeys } from "@core/constants";

function DataModelTable(props) {
  const {
    InputGroups,
  } = useDataModel(props);

  const getAccordion = () => {
    if (InputGroups) {
      return Object.entries(JSON.parse(JSON.stringify(InputGroups)))
        .filter(([itemKey, item]) => item.type === modelKeys.Group)
        .sort(([a,aitem], [b,bitem]) => aitem.order - bitem.order)
        .map(([groupKey, group]) => {
          return (
            <Group
              key={groupKey} 
              groupKey={groupKey} 
              groupDetails={group} 
              aggregatorPanel={props.aggregatorPanel} 
              displayFormulaDialogWindow={props.displayFormulaDialogWindow} 
              executionStatus={props.executionStatus}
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

export default React.memo(DataModelTable);
