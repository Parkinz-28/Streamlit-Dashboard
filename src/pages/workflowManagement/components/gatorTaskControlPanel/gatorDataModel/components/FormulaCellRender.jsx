import React, { useState } from "react";
import {
  HvTypography,
  HvTooltip,
  HvLabel,
  HvOverflowTooltip,
} from "@hitachivantara/uikit-react-core";
import { useSelector } from 'react-redux';
import { ICONS } from "@assets/icons/icons";
import FormulasWindow from "@components/formulaDialog/FormulasWindow";
import { taskNodeTypes } from "@core/enums";
import {
  MIN_CHAR_INPUT_LIMIT_DMT,
  EMPTY_VAL,
  CONTROL_PANEL_ID
} from "@core/constants";
import { css } from '@emotion/css';
import PropTypes from "prop-types";

const styles = {
  tooltipStyle: css({
    maxHeight: 220,
    overflow: "auto !important",
    maxWidth: 450,
  }),
  overflowTool: css({
    width: 100,
    marginRight: 5,
    marginLeft: 5,
    lineHeight: "16px",
    fontWeight: "bolder",
  }),
  bindingParam: css({
    alignItems: "center",
    fontWeight: 400,
    display: "flex",
    fontStyle: "normal",
    width: "max-content",
    minWidth: 57,
    marginRight: "5px",
    /*
    The below number is calculated by assuming 0.6em as average character width * 4 characters.
    4 characters is a good number to make most of the gui units to display in a nice way.
    */
    maxWidth: "2.4em",
    justifyContent: "left",
    overflow: "hidden",
    textOverflow: "ellipsis",
    boxSizing: "border-box",
    whiteSpace: "nowrap",
    flex: "auto",
    alignSelf: "stretch",
  }),

}

function FormulaCellRender({
  nodeType,
  param,
  readOnly,
  cellKey,
  getBindingButtonStyle,
  getBindingButtonTooltipTitle,
  getBindingStyle,
  getEmptyBoundedValueStyle
}) {

  const classes = styles;

  const [openFormulaDialog, setOpenFormulaDialog] = useState(false);

  const boundFormulaValue = useSelector((state) => 
    state.gatorStore?.InputMetadata?.formulas?.parameters?.find((parameter) => parameter?.expressionPath === cellKey)?.expressionValue
  );
  const inputMetaDataDetails = useSelector((state) => state.gatorStore.InputMetadata);

  return (
    <>
      <HvTooltip
        className={getBindingButtonStyle()}
        title={getBindingButtonTooltipTitle()}
        containerId={CONTROL_PANEL_ID}
      >
        <HvTypography
          variant="link"
          onClick={() => {
            if (nodeType !== taskNodeTypes.integrator) {
              setOpenFormulaDialog(true);
            }
          }}
        >
          {nodeType === taskNodeTypes.integrator ? "" : (
            <img
              alt="FormulaIconExecuted" 
              src={ICONS.FORMULAICONEXECUTED} 
            />
          )}
        </HvTypography>
      </HvTooltip>
      <HvTooltip
        title={
          boundFormulaValue?.toString().length >
            MIN_CHAR_INPUT_LIMIT_DMT ? (
            <HvTypography className={classes.tooltipStyle}>
              {boundFormulaValue}
            </HvTypography>
          ) : ""
        }
        containerId={CONTROL_PANEL_ID}
      >
        <HvTypography className={`${getBindingStyle()} ${getEmptyBoundedValueStyle(boundFormulaValue)}`}>
          <HvOverflowTooltip
            open={false}
            className={classes.overflowTool}
            data={boundFormulaValue === null ? EMPTY_VAL : boundFormulaValue}
            tooltipsProps={{containerId:`${CONTROL_PANEL_ID}`}}
          />
          <HvLabel
            className={classes.bindingParam}
            label={
              <HvOverflowTooltip data={param.guiunit} placement="top" tooltipsProps={{containerId:`${CONTROL_PANEL_ID}`}} />
            }
          />
        </HvTypography>
      </HvTooltip>
      {openFormulaDialog && (
        <FormulasWindow
          formulaWindowDisplay={openFormulaDialog}
          updateFormulaWindowDisplay={setOpenFormulaDialog}
          metaData={inputMetaDataDetails}
          readOnly={readOnly}
        ></FormulasWindow>
      )}
    </>
  )
}

export default React.memo(FormulaCellRender);

FormulaCellRender.propTypes = {
  param: PropTypes.object,
  cellKey: PropTypes.string,
  nodeType: PropTypes.string,
  readOnly: PropTypes.bool,
  getBindingButtonStyle: PropTypes.func,
  getBindingButtonTooltipTitle: PropTypes.func,
  getBindingStyle: PropTypes.func,
  getEmptyBoundedValueStyle: PropTypes.func
};