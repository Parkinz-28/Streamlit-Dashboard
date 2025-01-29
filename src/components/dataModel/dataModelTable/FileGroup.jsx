import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import metaDataService from '@core/utilities/metaDataService';
import InputTaskFileGroup from '@pages/workflowManagement/components/fileControlPanel/components/InputTaskFileGroup';
import NoSourcesSection from '@pages/workflowManagement/components/fileControlPanel/components/NoSourcesSection';

// TO-DO use this component to display the file selection for in_files parameter
// benefit of using this approach is we continue to re-use our existing code flow through data model table only
// the component that will be removed when using this component will be the "FileInputSection"
// Now that data model is final, we should re-visit the whole flow of fileProcessor and review it, thinking holistically
// We should try and utilize the small components created during this feature for the noromal control panel as well so that our code improves
function FileGroup() {
  const inputMetadata = useSelector((store) => store.workspaceStore.canvas.selectedNode?.InputMetadata);

  const sources = useMemo(() => {
    const { resolve } = metaDataService(inputMetadata);
    return [...resolve(inputMetadata?.sources)];
  }, [inputMetadata]);

  return (
    <>
      { 
        sources?.length
          ? sources.map(source => (
            <InputTaskFileGroup source={source} key={source.node_id} />
          ))
          : <NoSourcesSection />
      }
    </>
  )

}

export default React.memo(FileGroup);