import React from "react";
import PropTypes from "prop-types";
import {
  HvButton,
  HvDropdown,
  HvEmptyState,
  HvInput,
  HvOverflowTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { Close, Fail } from "@hitachivantara/uikit-react-icons";
import useFormulaExpression from "./useFormulaExpression";
import { makeStyles, useTheme } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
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
      width: 32,
    },
    bindedTextStyle: {
      textDecoration: "none",
      fontSize: "small",
      textAlign: "right",
      background:
        props.expressionDetails?.expressionValue === null
          ? theme.hv.palette.atmosphere.atmo3
          : theme.hv.palette.semantic.sema7,
      minWidth: 66,
      fontStyle: props.expressionDetails?.expressionValue === "null" ? "italic" : "",
      display: "flex",
      justifyContent: "flex-end",
      flexWrap: "wrap",
      alignContent: "center"
    },
    bindedUnitStyle:{
      textDecoration: "none",
      fontSize: "small",
      textAlign: "center",
      background:
        props.expressionDetails?.expressionValue === null
          ? theme.hv.palette.atmosphere.atmo3
          : theme.hv.palette.semantic.sema7,
      minWidth: 26,
      fontStyle: props.expressionDetails?.expressionValue === "null" ? "italic" : "",
      display: "flex",
      justifyContent: "center",
      flexWrap: "wrap",
      alignContent: "center"
    },
    parameterFormulaStyles: {
      border: isNew ? `1px solid ${theme.hv.palette.atmosphere.atmo3}` : "",
      minWidth: 221,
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
    // suggestInput: {
    //   "& .HvSuggestions-popper": {
    //     position: "absolute !important",
    //     left: "1px !important",
    //   },
    //   "& .HvSuggestions-list": {
    //     maxHeight: "180px",
    //     overflowY: "auto",
    //     width: "97%",
    //     padding: "5px",
    //     marginTop: "5px",
    //   },
    //   "& li": {
    //     padding: "0 10px 0 5px",
    //   },
    // },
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
    rootDropdown: {
      "& .HvDropdownList-listContainer": {
        padding: 5
      },
      "& .HvListContainer-root":{
        maxHeight: 150,
        overflow: "auto"
      }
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
    updateDropDownValue,
    removeExpressionClickHandler,
    updateParameterFormula,
    filteredDropDownOptions,
    suggestionListForExpression
  } = useFormulaExpression(props);

  const iconsToDisplay = () => {
    if(props.expressionDetails?.error === null) return <img alt="greenColorIcon" src={ICONS.CORRECTICON} style={{margin: "0px 4px"}}/>
    else return <img alt="redColorIcon" src={ICONS.ERRORICON} style={{margin: "0px 4px"}}/>
  }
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
          readOnly={!isLastParameter || !isNew}
          className={classes.dropDownStyles}
          name={props.expressionDetails?.expressionName}
          id={props.expressionDetails?.expressionName}
          classes={{ rootList: classes.rootDropdown }}
        ></HvDropdown>
        <HvInput
          id="ExpressionFormula"
          disableClear={true}
          inputProps={{ autoComplete: "off" }}
          className={`${classes.inputDefaultStyles} ${classes.parameterFormulaStyles}`}
          onChange={(event) => updateParameterFormula(event)}
          value={props.expressionDetails?.expressionFormula ?? ""}
          placeholder="Enter formula"
          suggestionListCallback={(value) => {
            suggestionListForExpression(value);
          }}
          readOnly={!isNew}
        ></HvInput>
        <HvTypography className={classes.bindedBtnStyle} variant="link">
          <img alt="" src={ICONS.FORMULAICON} />
        </HvTypography>
        <HvTypography variant="link" className={classes.bindedTextStyle}>
          <HvOverflowTooltip
            data={props.expressionDetails?.expressionValue ?? "--"}
          />
        </HvTypography>
        <HvTypography variant="link" className={classes.bindedUnitStyle}>
          <HvOverflowTooltip
            data={props.showValidationIcons ? props.expressionDetails?.expressionUnit ?? "--" : "--"}
          />
        </HvTypography>
        {props.showValidationIcons ? (
          <>{iconsToDisplay()}</>
        ) : (
          <div style={{ minWidth: 32 }}></div>
        )}
        {isNew && (
          <HvButton
            icon
            aria-label="removeExpression"
            onClick={removeExpressionClickHandler}
            style={{ marginLeft: 5 }}
          >
            <Close />
          </HvButton>
        )}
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

FormulaExpression.propTypes = {
  index: PropTypes.number,
  expressionList: PropTypes.array,
  expressionDetails: PropTypes.object,
  tabelStatus: PropTypes.string,
  showValidationIcons: PropTypes.bool
};

FormulaExpression.defaultProps = {
  index: 0,
  expressionList: [],
  expressionDetails: {},
  tabelStatus: "",
  showValidationIcons: false
};

export default React.memo(FormulaExpression);
