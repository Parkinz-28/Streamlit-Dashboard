import React, { useMemo } from "react";
import { HvGrid, HvTypography } from "@hitachivantara/uikit-react-core";
import { Down } from "@hitachivantara/uikit-react-icons";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import ParameterOutputDisplay from "./ParameterOutputDisplay";
import useStyles from "./styles";
import { MODEL_KEYS } from "@core/constants";
import PropTypes from "prop-types";

function OutputGroup(props) {
  const { groupKey, groupDetails } = props;

  const parameters = useMemo(() => {
    return groupDetails && Object.entries(groupDetails)
    .filter(([itemKey, item]) => item.type === MODEL_KEYS.Parameter)
    .sort(([a, aitem], [b, bitem]) => aitem.order - bitem.order);
  }, [groupDetails]);

  const styling = useStyles();

  const displayParametersByGroup = () => {
    return parameters?.map(([parameterKey, parameter]) => {
      return (
        <ParameterOutputDisplay
          key={parameterKey}
          groupKey={groupKey}
          parameterKey={parameterKey}
          parameterDetails={parameter}
          initOutputValue={props.initOutputValue}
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
        {parameters && displayParametersByGroup()}
      </AccordionDetails>
    </Accordion>
  );
}

OutputGroup.propTypes = {
  groupDetails: PropTypes.object,
  initOutputValue: PropTypes.object,
};
export default React.memo(OutputGroup);
