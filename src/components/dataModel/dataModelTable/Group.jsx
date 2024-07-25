import React, {useMemo, useEffect, useState} from "react";
import { HvGrid, HvTypography } from "@hitachivantara/uikit-react-core";
import { Down } from "@hitachivantara/uikit-react-icons";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import Parameter from "./Parameter";
import useStyles from "./styles";
import { MODEL_KEYS } from "@core/constants";

function Group(props) {
  const { groupKey, groupDetails } = props;
  const [filteredParameter, setFilteredParameter] = useState([]);
  // const parameters = useMemo(() => {
  //   return Object.entries(groupDetails)
  //     .filter(([itemKey, item]) => item.type === MODEL_KEYS.Parameter)
  //     .sort(([a, aitem], [b, bitem]) => aitem.order - bitem.order);
  // }, [groupDetails]);


  useEffect(() => {
    if (groupDetails && window.Worker) {
      const newWorker = new Worker(new URL('./ParameterWorker.js', import.meta.url));
      newWorker.postMessage({ type: MODEL_KEYS.Parameter, payload: groupDetails });

      newWorker.onmessage = function (e) {
        setFilteredParameter(e.data);
      };

      return () => {
        newWorker.terminate();
      };
    }
  }, [groupDetails]); 

  const styling = useStyles();

  const displayParametersByGroup = () => {
    return filteredParameter?.map(([parameterKey, parameter]) => {
      return (
        <Parameter
          key={parameterKey}
          groupKey={groupKey}
          parameterKey={parameterKey}
          parameterDetails={parameter}
          parentPaddingLeft={0}
          aggregatorPanel={props.aggregatorPanel}
          displayFormulaDialogWindow={props.displayFormulaDialogWindow}
          executionStatus={props.executionStatus}
        />
      );
    });
  };

  return (
    <Accordion
      className={styling.accordionHeader}
      classes={{ root: styling.accordionRoot }}
      defaultExpanded
    >
      <AccordionSummary
        expandIcon={<Down />}
        tabIndex={-1}
        className={styling.accordionContainer}
      >
        <HvGrid container spacing={0}>
          <HvGrid item md={12} lg={12} xl={12}>
            <HvTypography>{groupDetails?.displayName}</HvTypography>
          </HvGrid>
        </HvGrid>
      </AccordionSummary>
      <AccordionDetails className={styling.dataAccordionTable}>
        {filteredParameter && displayParametersByGroup()}
      </AccordionDetails>
    </Accordion>
  );
}

export default React.memo(Group);
