
import React, { useEffect, useMemo, useState } from "react";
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

function DataModelTable(props) {
  const { displayFormulaDialogWindow ,inputSearchText} = props;
  const InputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const InputMetadata = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);

  const [filteredGroups, setFilteredGroups] = useState([]);
  const { t } = useTranslation();


  const styles = {
    loading : css({
      height : "100%",
    }),
    searchtext: css({
      alignItems:"flex-start",
      paddingTop:"10px"
    })
  }
  const classes = styles;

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
      newWorker.postMessage({ type: MODEL_KEYS.Group, payload: applySearchOnGroups(resolvedInputGroups,inputSearchText) });

      newWorker.onmessage = function (e) {
        setFilteredGroups(e.data);
      };

      return () => {
        newWorker.terminate();
      };
    }
  }, [InputGroups,inputSearchText]); 


  const getAccordion = () => {
    return (
      <>
        {
          // Loading the input section headers
        inputHeaders && ( <ComputingInputOutputHeader inputOutputConfigData={inputHeaders} /> )
        }

        {filteredGroups.map(([groupKey, group]) => {
          return (
            group.groupType !== 'FileList'
              ? <Group
                  key={groupKey}
                  groupKey={groupKey}
                  groupDetails={group}
                  displayFormulaDialogWindow={displayFormulaDialogWindow}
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
      {filteredGroups?.length === 0 && InputGroups && inputSearchText && (<HvEmptyState className={classes.searchtext} message={t("ControlPanel.SearchEmptyMessage",{searchText :inputSearchText })} icon={<Info />} />)}
      {filteredGroups?.length === 0 && !InputGroups && (<HvLoading className={classes.loading} />)}
    </>
  );
}

DataModelTable.propTypes = {
  displayFormulaDialogWindow: PropTypes.func,
  inputSearchText: PropTypes.string,
};

export default React.memo(DataModelTable);
