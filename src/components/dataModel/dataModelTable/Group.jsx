import React, { useEffect, useState } from "react";
import { HvGrid, HvTypography } from "@hitachivantara/uikit-react-core";
import { Down } from "@hitachivantara/uikit-react-icons";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import Parameter from "./Parameter";
import styles from "./styles";
import { MODEL_KEYS, DELETED_SOURCE } from "@core/constants";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";

function Group(props) {
  const { groupKey, groupDetails } = props;
  const [filteredParameter, setFilteredParameter] = useState([]);
  const { t } = useTranslation();
  
  useEffect(() => {
    if (groupDetails && window.Worker) {
      const newWorker = new Worker(new URL('../worker/ParameterWorker.js', import.meta.url));
      newWorker.postMessage({ type: MODEL_KEYS.Parameter, payload: groupDetails });

      newWorker.onmessage = function (e) {
        setFilteredParameter(e.data);
      };

      return () => {
        newWorker.terminate();
      };
    }
  }, [groupDetails]); 

  const styling = styles;
  const isSourceDeleted = groupDetails?.displayName === DELETED_SOURCE;
  const displayName = isSourceDeleted ? t("ControlPanel.DeletedSource") : groupDetails?.displayName;

  const displayParametersByGroup = () => {
    return filteredParameter?.map(([parameterKey, parameter]) => {
      return (
        <Parameter
          key={parameterKey}
          groupKey={groupKey}
          parameterKey={parameterKey}
          parameterDetails={parameter}
          parentPaddingLeft={0}
          displayFormulaDialogWindow={props.displayFormulaDialogWindow}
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
        className={`${styling.accordionContainer} ${
          isSourceDeleted ? styling.accordionError : ""
        }`}
      >
        <HvGrid container spacing={0}>
          <HvGrid item md={12} lg={12} xl={12}>
            <HvTypography>{isSourceDeleted ? <i>{displayName}</i> : displayName}</HvTypography>
          </HvGrid>
        </HvGrid>
      </AccordionSummary>
      <AccordionDetails className={styling.dataAccordionTable}>
        {filteredParameter && displayParametersByGroup()}
      </AccordionDetails>
    </Accordion>
  );
}

Group.propTypes = {
  groupKey: PropTypes.string,
  groupDetails: PropTypes.object
};

export default React.memo(Group);
