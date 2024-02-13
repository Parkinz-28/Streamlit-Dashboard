import React from "react";
import { MODEL_KEYS } from "@core/constants";
import useOutputDataModel from "./useOutputDataModel";
import OutputGroup from "./dataModelTable/OutputGroup";

function OutputDataModelTable(props) {
  const {
    OutputGroups,
    initOutputValue
  } = useOutputDataModel(props);

  const getAccordion = () => {
    if (OutputGroups) {
      return Object.entries(OutputGroups)
      .filter(([itemKey, item]) => item.type === MODEL_KEYS.Group)
      .sort(([a,aitem], [b,bitem]) => aitem.order - bitem.order)
      .map(([groupKey, group]) => {
        return (
          <OutputGroup key={groupKey} groupKey={groupKey} groupDetails={group} initOutputValue={initOutputValue}  />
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
