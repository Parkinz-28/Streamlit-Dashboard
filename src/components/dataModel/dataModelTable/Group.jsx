import React from "react";
import { useSelector } from "react-redux";
import { makeStyles } from "@mui/styles";
import { HvGrid, HvTypography } from "@hitachivantara/uikit-react-core";
import { Down } from "@hitachivantara/uikit-react-icons";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import { AGGREGATOR } from "core/constants";
import Parameter from "./Parameter";
import { objectFilteringAndSorting } from "core/utilities/dataModelUtilities";
import useStyles from "./styles";

function Group(props) {
  const { groupKey, groupDetails } = props;
  const parameters = Object.entries(groupDetails)
  .filter(([itemKey,item])=>item.type==="Parameter")
  .sort(([a,aitem], [b,bitem]) => aitem.order - bitem.order)

  const styling = useStyles();

  const displayParametersByGroup = (parameters) => {
    return parameters?.map(([parameterKey,parameter]) => {
      return (
          <Parameter 
          key={parameterKey} 
          groupKey={groupKey} 
          parameterKey={parameterKey} 
          parameterDetails={parameter} 
          taskLabel={props?.taskLabel}
          setboundValue={props.setboundValue}
          groupId={props?.groupId}
          boundValue={props.boundValue} />
      );
    });
  }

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
            <HvTypography>{groupDetails.displayName}</HvTypography>
          </HvGrid>
        </HvGrid>
      </AccordionSummary>
      <AccordionDetails
        className={styling.dataAccordionTable}
      >
        {displayParametersByGroup(parameters)}
      </AccordionDetails>
    </Accordion>
  );
}

export default React.memo(Group);
