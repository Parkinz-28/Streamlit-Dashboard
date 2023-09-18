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
  const groupDetails = useSelector(
    (state) =>
      state.workspaceStore?.canvas?.selectedNode?.Input?.Input_jsonb[
        props.groupKey
      ]
  );
  const selectedTaskNodeDetails = useSelector(
    (state) =>
      state.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.taskType
  );

  const styling = useStyles();

  const parameterDisplay = (groupDetails) => {
    const InputParameters = objectFilteringAndSorting(
      JSON.parse(JSON.stringify(groupDetails))
    );
    return Object.keys(InputParameters)?.map((parameterKey) => {
      return (
        <div
          key={props?.groupKey + parameterKey}
          id={props?.groupKey + parameterKey}
        >
          <Parameter groupKey={props?.groupKey} parameterKey={parameterKey} />
        </div>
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
        {parameterDisplay(groupDetails)}
      </AccordionDetails>
    </Accordion>
  );
}

export default React.memo(Group);
