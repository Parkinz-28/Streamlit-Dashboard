import React, { useMemo, useState } from 'react';
import {
  HvTypography,
  HvGrid,
  theme,
} from "@hitachivantara/uikit-react-core";
import { css } from '@emotion/css';
import { PARAMETER } from '@core/constants';
import ParameterCheckbox from './ParameterCheckbox';
import PropTypes from 'prop-types';
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import { Down } from "@hitachivantara/uikit-react-icons";

const styling = {
  accordionHeader: css({
    margin: "0 !important",
    boxShadow: "none",
    '&:before':{
      height: '0px'
    }
  }),
  accordionRoot: css({
    borderLeft: 0,
  }),
  accordionContainer: css({
    width: "100%",
    maxHeight: "32px",
    minHeight: "32px !important",
    margin: "0",
    backgroundColor: theme.colors.atmo2,
    flexDirection: "row-reverse",
    border: `1px solid ${theme.colors.atmo4}`,
    "&:hover": {
      "& $rightBase": {
        visibility: "visible",
      },
    },
    "& .MuiAccordionSummary-expandIconWrapper.Mui-expanded": {
      transform: "rotate(180deg)",
    },
    "& .MuiAccordionSummary-content": {
      marginLeft: theme.spacing(1),
      display: "flow-root",
    },
  }),
  dataAccordionTable: css({
    padding: "0",
    borderLeft: `1px solid ${theme.colors.atmo4}`,
    borderRight: `1px solid ${theme.colors.atmo4}`,
  }),
};

const GroupAccordionInner = React.memo(({
  group,
  selectedParamsMap,
  defaultParamsMap,
  preventDefaultParameterDeselection,
  parameterCheckboxChange,
  selectedTaskTypeLabel,
  preventParameterSelection,
  paramErrorsMap,
  showGroupOriginInformation
}) => {

  // get the list of parameters of the group (to be rendered as checkboxes)
  const parameters = useMemo(() => {
    return Object.values(group)
      .filter(obj => obj.type === PARAMETER)
      .sort((a, b) => a.order - b.order)
  }, [group]);

  return (
    <Accordion
      key={group.pathName}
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
            <HvTypography variant="label">
              {" "}
              { `${group.displayName}` } { showGroupOriginInformation && `(from ${selectedTaskTypeLabel} ${group.origin})`}
            </HvTypography>
          </HvGrid>
        </HvGrid>
      </AccordionSummary>
      <AccordionDetails key={group.displayName} className={styling.dataAccordionTable}>
        {parameters.map((parameter) => (
          <ParameterCheckbox
            key={parameter.key}
            parameter={parameter}
            selected={selectedParamsMap[parameter.key]}
            disabled={preventParameterSelection || (preventDefaultParameterDeselection && defaultParamsMap[parameter.key])}
            parameterCheckboxChange={parameterCheckboxChange}
            error={paramErrorsMap[parameter.key]}
            preventParameterSelection={preventParameterSelection}
          />
        ))}
      </AccordionDetails>
    </Accordion>
  );
});

GroupAccordionInner.propTypes = {
  group: PropTypes.object,
  selectedParamsMap: PropTypes.object,
  defaultParamsMap: PropTypes.object,
  preventDefaultParameterDeselection: PropTypes.bool,
  parameterCheckboxChange: PropTypes.func,
  selectedTaskTypeLabel: PropTypes.string,
  preventParameterSelection: PropTypes.bool,
  paramErrorsMap: PropTypes.object,
  showGroupOriginInformation: PropTypes.bool
};

// this component really just acts as a wrappper to the inner component
// the reason we do this, as the parent gives us the overall selection map (paramters selected from all groups)
// but when any param from a different group is selected / unselected, we really don't want to render everything again in every accordion
// so, we limit the unnecessary re-renders to just the wrapper component, and have this wrapper intelligently pass props to the inner component
function GroupAccordion({
  group,
  overallSelectedParamsMap,
  defaultParamsMap,
  preventDefaultParameterDeselection,
  parameterCheckboxChange,
  selectedTaskTypeLabel,
  preventParameterSelection,
  overallParamErrorsMap,
  showGroupOriginInformation
}) {
  // keep own state of selected params map --> this represents ONLY the parameters that are specific to this group
  const [selectedParamsMap, setSelectedParamsMap] = useState({});
  const [paramErrorsMap, setParamErrorsMap] = useState({});

  // every time this component is rendered, we check what is the latest params map for this group
  const latestSelectedParamsMap = Object.fromEntries(
    Object.keys(group)
      .filter(key => group[key].type === PARAMETER)
      .filter(key => overallSelectedParamsMap[key])
      .map(key => [key, true])
  );

  // only if we actually need to update state, do we update state,
  // otherwise, we don't touch the state which will passed as prop, thus avoiding re-renders of the child
  if (Object.keys(latestSelectedParamsMap).length !== Object.keys(selectedParamsMap).length
      || !Object.keys(latestSelectedParamsMap).every(key => selectedParamsMap[key])) {
    setSelectedParamsMap(latestSelectedParamsMap);
  }

  // find the latest set of parameter errors
  const latestErrorsMap = Object.fromEntries(
    Object.keys(group)
      .filter(key => group[key].type === PARAMETER)
      .filter(key => overallParamErrorsMap[key])
      .map(key => [key, true])
  );
  // only if we actually need to update the parameter errors state do we actually do so.
  if (Object.keys(latestErrorsMap).length !== Object.keys(paramErrorsMap).length
      || !Object.keys(latestErrorsMap).every(key => paramErrorsMap[key])) {
    setParamErrorsMap(latestErrorsMap);
  }

  return (
    <GroupAccordionInner
      group={group}
      selectedParamsMap={selectedParamsMap}
      defaultParamsMap={defaultParamsMap}
      preventDefaultParameterDeselection={preventDefaultParameterDeselection}
      parameterCheckboxChange={parameterCheckboxChange}
      selectedTaskTypeLabel={selectedTaskTypeLabel}
      preventParameterSelection={preventParameterSelection}
      paramErrorsMap={paramErrorsMap}
      showGroupOriginInformation={showGroupOriginInformation}
    />
  )
}

export default React.memo(GroupAccordion);

GroupAccordion.propTypes = {
  group: PropTypes.object,
  overallSelectedParamsMap: PropTypes.object,
  defaultParamsMap: PropTypes.object,
  preventDefaultParameterDeselection: PropTypes.bool,
  parameterCheckboxChange: PropTypes.func,
  selectedTaskTypeLabel: PropTypes.string,
  preventParameterSelection: PropTypes.bool,
  overallParamErrorsMap: PropTypes.object,
  showGroupOriginInformation: PropTypes.bool
};