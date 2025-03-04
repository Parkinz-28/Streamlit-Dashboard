
import React, { useMemo, useDeferredValue } from "react";
import PropTypes from "prop-types";
import Group from "./dataModelTable/Group";
import { MODEL_KEYS } from "@core/constants";
import { useSelector } from "react-redux";
import { HvLoading, HvEmptyState } from "@hitachivantara/uikit-react-core";
import { applySearchOnGroups } from "@core/utilities/searchDataModelUtilities";
import { Info } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { css } from "@emotion/css";
import ComputingInputOutputHeader from "../../pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/ComputingInputOutputHeader";
import metaDataService from "../../core/utilities/metaDataService";

const classes = {
  loading : css({
    height : "calc(100% - 42px)",
  }),
  noResultsMessage: css({
    alignItems:"flex-start",
    paddingTop:"10px"
  })
}
function DataModelTable({ displayFormulaDialogWindow, searchText, containerRef }) {
  const { t } = useTranslation();

  const InputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const InputMetadata = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);

  // This we are using to display the headers in input section
  const inputHeaders = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration)?.inputHeaders;

  // Resolve node aliases by using metadata and input groups
  const resolvedInputGroups = useMemo(() => {
    const { resolve } = metaDataService(InputMetadata);
    return resolve(InputGroups);
  }, [InputGroups, InputMetadata]);

  const filteredGroups = useDeferredValue(useMemo(() => {
    return resolvedInputGroups && Object.entries(applySearchOnGroups(resolvedInputGroups, searchText))
      .filter(([itemKey, item]) => item.type === MODEL_KEYS.Group)
      .sort(([a, aitem], [b, bitem]) => aitem.order - bitem.order)
  }, [resolvedInputGroups, searchText]));

  const getAccordion = () => {
    return (
      <>
        {inputHeaders && <ComputingInputOutputHeader inputOutputConfigData={inputHeaders} />}
        {filteredGroups.map(([groupKey, group]) => {
          return (
            group.groupType !== 'FileList'
              ? <Group
                  key={groupKey}
                  groupKey={groupKey}
                  groupDetails={group}
                  displayFormulaDialogWindow={displayFormulaDialogWindow}
                  containerRef={containerRef}
              />
              : null
          );
        })}
      </>
    );
  };

  return (
    <>
      {filteredGroups?.length > 0 && getAccordion()}
      {filteredGroups?.length === 0 && InputGroups && searchText && (<HvEmptyState className={classes.noResultsMessage} message={t("ControlPanel.SearchEmptyMessage", { searchText: searchText })} icon={<Info />} />)}
      {filteredGroups?.length === 0 && (!InputGroups || !searchText) && (<HvLoading className={classes.loading} />)}
    </>
  );
}

DataModelTable.propTypes = {
  displayFormulaDialogWindow: PropTypes.func,
  searchText: PropTypes.string,
  containerRef: PropTypes.object
};

export default React.memo(DataModelTable);
