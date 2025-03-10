import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Accordion, AccordionDetails } from "@mui/material";
import useAutoBindSources from './useAutoBindSources';
import MappingsHeader from './MappingsHeader';
import MappingsList from './MappingsList';
import styles from "./styles";

const AutoBindParameterMappings = (props) => {
  const classes = styles;
  const [expanded, setExpanded] = useState(false);
  
  const { selectedSourceNodes } = useSelector(
    (state) => {
      const store = state.autoBindStore;
      return {
        selectedSourceNodes: store.selectedSourceNodes || [],
      }
    }
  );
  
  const {
    parametersLoading,
    subMapsLoading
  } = useAutoBindSources(props);

  const handleExpandChange = () => {
    setExpanded(!expanded);
  }
  const handleDropdownSelection = (selection) => {
    if (selection?.key) {
      setExpanded(true); 
    } 
  };

  const selectedSources = selectedSourceNodes.filter((s) => s.sourceInstance !== null);
  const hasSources = selectedSources.length > 0;

  return (
    <>
      {hasSources && (
        <Accordion expanded={expanded} className={classes.accordionHeader} classes={{ root: classes.accordionRoot }}>
          <MappingsHeader
            handleExpandChange={handleExpandChange}
            handleDropdownSelection={handleDropdownSelection}
            selectedSources={selectedSources}
            subMapsLoading={subMapsLoading}
          />
          {!subMapsLoading && <AccordionDetails className={classes.dataAccordionTable}>
            <MappingsList 
              parametersLoading={parametersLoading}
            />
          </AccordionDetails>}
        </Accordion>
      )}
    </>
  );
};

export default React.memo(AutoBindParameterMappings);