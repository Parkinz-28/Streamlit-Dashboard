import React, { useMemo } from "react";
import { HvGrid, HvOverflowTooltip } from "@hitachivantara/uikit-react-core";
import { Down } from "@hitachivantara/uikit-react-icons";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import Parameter from "./Parameter";
import styles from "./styles";
import { MODEL_KEYS, DELETED_SOURCE, CONTROL_PANEL_INPUT_CONTENT_ID, CONTROL_PANEL_OUTPUT_CONTENT_ID } from "@core/constants";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import OnScreenRenderer from "@components/onScreenRenderer/OnScreenRenderer";
import ParameterOutputDisplay from "./ParameterOutputDisplay";

// with on screen rendering, not all parameters are rendered. The parameters are put into sets of 10 (for eg)
// and then if that set is close to being visible in screen, then the whole set is rendered else not rendered.
const NUMBER_OF_PARAMS_PER_RENDER_SET = 10;
function Group({ isOutputGroup, groupKey, groupDetails, displayFormulaDialogWindow, initOutputValue }) {

  const { t } = useTranslation();
  const styling = styles;

  const parameters = useMemo(() => {
    return Object.entries(groupDetails)
      .filter(([itemKey, item]) => item.type === MODEL_KEYS.Parameter)
      .sort(([a, aitem], [b, bitem]) => aitem.order - bitem.order);
  }, [groupDetails]);

  const isSourceDeleted = groupDetails?.displayName === DELETED_SOURCE;
  const displayName = isSourceDeleted ? t("ControlPanel.SourceNotFound") : groupDetails?.displayName;

  // split the group's parameters into sets of 10 (or any number)
  // these sets will be rendered together, or skipped from rendering, based on how close the set is to the visible screen.
  const parameterRenderSets = useMemo(() => parameters?.reduce((sets, parameter) => {
    if (sets[sets.length - 1].length >= NUMBER_OF_PARAMS_PER_RENDER_SET) { sets.push([]); }
    const lastSet = sets[sets.length - 1];
    lastSet.push(parameter);
    return sets;
  }, [[]]), [parameters]);


  const displayParameters = () => {
    return parameterRenderSets?.map(set => (
      <OnScreenRenderer
        itemHeight={32}
        itemCount={set.length}
        rootElementId={isOutputGroup ? CONTROL_PANEL_OUTPUT_CONTENT_ID : CONTROL_PANEL_INPUT_CONTENT_ID}
        buffer={150}
        key={`rendering-set-${set[0][0]}`}
        identifiers={set.map(([key]) => key).join(',')} // list of all param keys that belong to this set (so that we can find the placeholder for any given param)
      >
        {
          set.map(([parameterKey, parameter]) => (
            <>
              {
                isOutputGroup && (
                  <ParameterOutputDisplay
                    key={parameterKey}
                    groupKey={groupKey}
                    parameterKey={parameterKey}
                    parameterDetails={parameter}
                    initOutputValue={initOutputValue}
                  />
                )
              }
              {
                !isOutputGroup && (
                  <Parameter
                    key={parameterKey}
                    groupKey={groupKey}
                    parameterKey={parameterKey}
                    parameterDetails={parameter}
                    parentPaddingLeft={0}
                    displayFormulaDialogWindow={displayFormulaDialogWindow}
                  />
                )
              }
            </>
          ))
        }
      </OnScreenRenderer>
    ));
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
            <HvOverflowTooltip
              data={isSourceDeleted ? <i>{displayName}</i> : displayName} 
            />
          </HvGrid>
        </HvGrid>
      </AccordionSummary>
      <AccordionDetails className={styling.dataAccordionTable}>
        {parameters && displayParameters()}
      </AccordionDetails>
    </Accordion>
  );
}

Group.propTypes = {
  isOutputGroup: PropTypes.bool,
  groupKey: PropTypes.string,
  groupDetails: PropTypes.object,
  displayFormulaDialogWindow: PropTypes.func,
  initOutputValue: PropTypes.object
};

export default React.memo(Group);
