import React from "react";
import { modelKeys } from "@core/constants";
import useOutputDataModel from "./useOutputDataModel";
import OutputGroup from "./dataModelTable/OutputGroup";

function OutputDataModelTable(props) {
  const {
    OutputGroups,
  } = useOutputDataModel(props);

  const getAccordion = () => {
    if (OutputGroups) {
      return Object.entries(OutputGroups)
      .filter(([itemKey, item]) => item.type === modelKeys.Group)
      .sort(([a,aitem], [b,bitem]) => aitem.order - bitem.order)
      .map(([groupKey, group]) => {
        return (
          <OutputGroup key={groupKey} groupKey={groupKey} groupDetails={group} />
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

export default React.memo(OutputDataModelTable);
