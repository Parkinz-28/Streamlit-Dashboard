import React from "react";
import {
  HvButton,
  HvDropdown,
  HvEmptyState,
  HvInput,
  HvLabel,
  HvOverflowTooltip,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { Close, Fail } from "@hitachivantara/uikit-react-icons";
import useFormulaExpression from "./useFormulaExpression";
import { AMPERSAND } from "@core/constants";
import { makeStyles, useTheme } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import { getFilteredParameters } from "@core/utilities/misc";
import { aggregatorPanelStatus } from "@core/enums";

function FormulaExpression(props) {
  const isLastParameter = props.index + 1 === props.expressionList.length;
  const isNew = props.tabelStatus !== aggregatorPanelStatus.Draft;

  const theme = useTheme();
  const useStyles = makeStyles((theme) => ({
    bindingButton: {
      minWidth: 45,
      padding: 0,
    },
    bindedBtnStyle: {
      textDecoration: "none",
      display: "flex",
      height: 32,
      color: theme.hv.palette.accent.acce1,
      background:
        props.expressionDetails?.expressionValue === null
          ? theme.hv.palette.atmosphere.atmo3
          : theme.hv.palette.semantic.sema7,
      flexWrap: "wrap",
      alignContent: "center",
      paddingLeft: 5,
      maxWidth: 30,
    },
    bindedTextStyle: {
      textDecoration: "none",
      fontSize: "small",
      textAlign: "right",
      background:
        props.expressionDetails?.expressionValue === null
          ? theme.hv.palette.atmosphere.atmo3
          : theme.hv.palette.semantic.sema7,
      padding: "8px 10px 0px 0px",
      width: 90,
      marginRight: 10,
    },
    parameterFormulaStyles: {
      border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
      width: 250,
      marginRight: 10,
    },
    variableValueSectionStyles: {
      border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
      width: 140,
      display: "flex",
      marginRight: 10,
    },
    variableValueStyles: {
      width: 90,
    },
    inputDefaultStyles: {
      height: 32,
      "& .HvBaseInput-inputBorderContainer": {
        display: "none",
        backgroundColor: "none",
      },
      "& .HvBaseInput-input": {
        height: "6px",
        marginLeft: 5,
        marginRight: 5,
      },
      "& .HvBaseInput-root": {
        "& .HvBaseInput-inputRoot": {
          height: 29,
          marginTop: 1,
        },
      },
      "& .HvBaseInput-readOnly": {
        "& .HvBaseInput-inputRootFocused": {
          boxShadow: "none",
          outline: "none",
        },
      },
    },
    overallSectionStyles: {
      display: "flex",
      padding: "4px 0px",
    },
    dropDownStyles: {
      maxWidth: 160,
      marginRight: 10,
      "& .HvDropdown-arrow": {
        display: isLastParameter ? "" : "none",
      },
    },
    hasErrorStyle: {
      height: "20px",
      justifyContent: "flex-start",
      "& .HvEmptyState-messageContainer": {
        color: theme.hv.palette.accent.acce3,
      }
    },
  }));
  const classes = useStyles();

  const {
    inputMetaDataDetails,
    gatorData,
    updateDropDownValue,
    removeExpressionClickHandler,
    updateParameterFormula,
    filteredDropDownOptions,
  } = useFormulaExpression(props);

  return (
    <>
      <div style={{ display: "flex", padding: "4px 0px" }}>
        <HvDropdown
          title={props.expressionDetails?.expressionName}
          values={
            !isLastParameter
              ? [
                  {
                    id: props.expressionDetails?.expressionName,
                    label: props.expressionDetails?.expressionName,
                    selected: true,
                  },
                ]
              : filteredDropDownOptions
          }
          showSearch
          hasTooltips={true}
          singleSelectionToggle={false}
          value={props.expressionDetails?.expressionName}
          onChange={updateDropDownValue}
          readOnly={!isLastParameter}
          className={classes.dropDownStyles}
          name={props.expressionDetails?.expressionName}
          id={props.expressionDetails?.expressionName}
        ></HvDropdown>
        <HvInput
          disableClear={true}
          inputProps={{ autoComplete: "off" }}
          className={`${classes.inputDefaultStyles} ${classes.parameterFormulaStyles}`}
          onInput={(event) => updateParameterFormula(event)}
          value={props.expressionDetails?.expressionFormula ?? ""}
          placeholder="Enter formula"
        ></HvInput>
        <>
          <HvTypography className={classes.bindedBtnStyle} variant="link">
            <img alt="" src={ICONS.FORMULAICON} />
          </HvTypography>
          <HvTooltip
          // title={
          //     boundedValue(gatorDataValues[cellData])?.toString()?.length >
          //         MIN_CHAR_INPUT_LIMIT_DMT ? (
          //         <HvTypography className={classes.tooltipStyle}>
          //             {boundedValue(gatorDataValues[cellData])}
          //         </HvTypography>
          //     ) : (
          //         ""
          //     )
          // }
          >
            <HvTypography
              variant="link"
              className={classes.bindedTextStyle}
              // className={`${(gatorDataValues[cellData]?.errors?.length) === true ? classes.inputLinkStyle : isPublished ? classes.bindingStyleWhenPublish : classes.bindingStyle}
              // ${getBoundedGatorValues(cellData)}`}
            >
              <HvOverflowTooltip
                data={props.expressionDetails?.expressionValue ?? "--"}
              />
            </HvTypography>
          </HvTooltip>
        </>
        {props.showValidationIcons ? (
          props.expressionDetails?.error === null ? (
            <img alt="greenColorIcon" src={ICONS.CORRECTICON} />
          ) : (
            <img alt="redColorIcon" src={ICONS.ERRORICON} />
          )
        ) : (
          <div style={{ width: 16 }}></div>
        )}
        <HvButton
          icon
          aria-label="removeExpression"
          onClick={removeExpressionClickHandler}
          style={{ marginLeft: 10 }}
        >
          <Close />
        </HvButton>
      </div>
      {isNew && props.expressionDetails?.error && (
        <HvEmptyState
          className={classes.hasErrorStyle}
          message={props.expressionDetails?.error}
          icon={<Fail color={theme.hv.palette.accent.acce3} />}
        />
      )}
    </>
  );
}

export default React.memo(FormulaExpression);
