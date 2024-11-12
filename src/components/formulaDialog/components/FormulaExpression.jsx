import React from "react";
import PropTypes from "prop-types";
import {
  HvButton,
  HvDropdown,
  HvEmptyState,
  HvGrid,
  HvInput,
  HvOverflowTooltip,
  HvSuggestions,
  HvTypography,
  theme
} from "@hitachivantara/uikit-react-core";
import { Close, Fail } from "@hitachivantara/uikit-react-icons";
import useFormulaExpression from "./useFormulaExpression";
import { css } from "@emotion/css";
import { ICONS } from "@assets/icons/icons";
import { DOUBLEDASH } from "@core/constants";

function FormulaExpression(props) {
  const {
    updateDropDownValue,
    removeExpressionClickHandler,
    updateParameterFormula,
    filteredDropDownOptions,
    suggestionListForExpression,
    showAutoSuggestion,
    handleAutoSuggestion,
    handlingSuggestionClick,
    suggestionList,
    hideSuggestions,
    setToggle
    } = useFormulaExpression(props);

  const isLastParameter = props.index + 1 === props.expressionList.length;
  const isNew = props.isNew;

  const styles ={
    bindedBtnStyle: css({
      textDecoration: "none",
      display: "flex",
      height: 32,
      color: theme.colors.secondary,
      flexWrap: "wrap",
      alignContent: "center",
      justifyContent: "center",
      width: 32,
    }),
    bindedTextStyle: css({
      textDecoration: "none",
      fontSize: "small",
      textAlign: "right",
      background:
        props.expressionDetails?.expressionValue === null
          ? theme.colors.atmo3
          : theme.colors.neutral_20,
      maxWidth:100,
      minWidth: 66,
      fontStyle:
        props.expressionDetails?.expressionValue === "null" ? "italic" : "",
      display: "flex",
      justifyContent: "flex-end",
      flexWrap: "wrap",
      alignContent: "center",
    }),
    bindedUnitStyle: css({
      textDecoration: "none",
      fontSize: "small",
      textAlign: "center",
      background:
        props.expressionDetails?.expressionValue === null
          ? theme.colors.atmo3
          : theme.colors.neutral_20,
      minWidth: 26,
      fontStyle:
        props.expressionDetails?.expressionValue === "null" ? "italic" : "",
      display: "flex",
      justifyContent: "center",
      flexWrap: "wrap",
      alignContent: "center",
    }),
    parameterFormulaStyles: css({
      border: isNew ? `1px solid ${theme.colors.atmo3}` : "",
      width: isNew ? 347 : 380,
      marginRight: 4,
    }),
    inputDefaultStyles: css({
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
    }),
    dropDownStyles: css({
      width: 545,
      marginRight: 4,
      "& .HvDropdown-arrow": {
        display: isLastParameter ? "" : "none",
      },
      "& .HvBaseDropdown-headerReadOnly": {
        background: theme.colors.atmo2
      },
      marginBottom: 4
    }),
    rootDropdown: css({
      "& .HvDropdownList-listContainer": {
        padding: 5,
      },
      "& .HvListContainer-root": {
        maxHeight: 150,
        overflow: "auto",
      },
    }),
    hasErrorStyle: css({
      minHeight: "20px",
      justifyContent: "flex-start",
      "& .HvEmptyState-messageContainer": {
        color: theme.colors.brand,
      },
    }),
    emptyIconStyles: css({
      width: 32,
    }),
    errorIconStyles: css({
      margin: "0px 4px",
    }),
    closeButtonStyle: css({
      marginLeft: 4,
    }),
    commonExpressionStyle: css({
      display: "flex",
      padding: "4px 0px",
    }),
    errorInputStyle: css({
      border: `1px solid ${theme.colors.brand}`,
      width: 347,
      marginRight: 4,
    }),
    gridContainer: css({
      minWidth: 595,
      backgroundColor: theme.colors.atmo2,
      padding: 4,
      borderRadius: 4,
      marginTop: '5px'
    }),
    inputContainer: css({
      display: 'flex'
    }),
    inputDisplay: css({
      display: "flex",
      background: props.expressionDetails?.expressionValue === null
                ? theme.colors.atmo3
                : theme.colors.neutral_20, 
      border: props.expressionDetails?.error !== null ? `1px solid ${theme.colors.brand}`: ''
    }),
    suggestInput: css({
      "& .HvSuggestions-popper": {
        position: "absolute !important",
        left: "1px !important",
      },
    }),
    suggestionListStyles: css({
      "& .HvSuggestions-list": {
        maxHeight: "180px",
        overflowY: "auto",
        width: "97%",
        padding: "5px",
        marginTop: "5px"
      },
      "& li": {
        padding: "0 10px 0 5px",
      },
    })
  };

  const classes = styles;
  const iconsToDisplay = () => {
    if (props.expressionDetails?.error === null)
      return (
        <img
          alt="greenColorIcon"
          src={ICONS.CORRECTICON}
          className={classes.errorIconStyles}
        />
      );
    else
      return (
        <img
          alt="redColorIcon"
          src={ICONS.ERRORICON}
          className={classes.errorIconStyles}
        />
      );
  };

  return (
    <HvGrid
     className={classes.gridContainer}
    >
      <HvGrid>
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
          singleSelectionToggle={false}
          value={props.expressionDetails?.expressionName}
          onChange={updateDropDownValue}
          readOnly={!isLastParameter || !isNew}
          className={classes.dropDownStyles}
          name={props.expressionDetails?.expressionName}
          id={"expression-dropdown-" + props.expressionDetails?.id}
          classes={{ rootList: classes.rootDropdown }}
          placeholder="Select parameter..."
          onToggle={(e, open) => setToggle(open)}
        ></HvDropdown>
        {isNew && (
          <HvButton
            icon
            id={"expression-close-" + props.expressionDetails?.id}
            aria-label="removeExpression"
            onClick={removeExpressionClickHandler}
            className={classes.closeButtonStyle}
          >
            <Close />
          </HvButton>
        )}
      </HvGrid>
      <HvGrid className={classes.inputContainer}>
        <div>
        <HvInput
          id={"expression-formula-" + props.expressionDetails?.id}
          disableClear={true}
          inputProps={{ autoComplete: "off" }}
          className={props.expressionDetails?.error === null ? `${classes.inputDefaultStyles} ${classes.parameterFormulaStyles} ${classes.suggestionListStyles}` : classes.errorInputStyle}
          onChange={(event) => updateParameterFormula(event)}
          value={props.expressionDetails?.expressionFormula ?? ""}
          placeholder="Enter formula"
          suggestionListCallback={suggestionListForExpression}
          readOnly={!isNew}
          onClick={(event) => handleAutoSuggestion(event)}
          autoFocus = {props.addClicked}
          onBlur={()=>props.setAddClicked(false)}
        ></HvInput>
        <HvSuggestions
          open={isNew && showAutoSuggestion && suggestionList?.length > 0 && props.selectedIndex === props.index}
          className={`${classes.suggestInput} ${classes.suggestionListStyles}`}
          suggestionValues={suggestionList}
          onSuggestionSelected={(evt, value) => handlingSuggestionClick(evt,value)}
          onClose={() => hideSuggestions()}
        ></HvSuggestions>
        </div>
        <HvGrid
         className={classes.inputDisplay}
         md={4}
        >
          <HvTypography className={classes.bindedBtnStyle} variant="link">
            <img alt="" src={ICONS.FORMULAICON} />
          </HvTypography>
          {props.showValidationIcons ? (
            <>{iconsToDisplay()}</>
          ) : (
            <div className={classes.emptyIconStyles}></div>
          )}
          <HvTypography variant="link" className={classes.bindedTextStyle} id={"expression-value-"+ props.expressionDetails?.id}>
            <HvOverflowTooltip
              data={props.expressionDetails?.expressionValue ?? DOUBLEDASH}
            />
          </HvTypography>
          <HvTypography variant="link" className={classes.bindedUnitStyle} id={"expression-unit-"+ props.expressionDetails?.id}>
            <HvOverflowTooltip
              data={
                props.expressionDetails?.expressionValue
                  ? props.expressionDetails?.expressionUnit ?? DOUBLEDASH
                  : DOUBLEDASH
              }
            />
          </HvTypography>
        </HvGrid>
      </HvGrid>
      <HvGrid>
        {isNew && props.expressionDetails?.error && (
          <HvEmptyState
            className={classes.hasErrorStyle}
            message={props.expressionDetails?.error}
            icon={<Fail color={theme.colors.brand} />}
          />
        )}
      </HvGrid>
    </HvGrid>
  );
}

FormulaExpression.propTypes = {
  index: PropTypes.number,
  expressionList: PropTypes.array,
  expressionDetails: PropTypes.object,
  isNew: PropTypes.bool,
  showValidationIcons: PropTypes.bool,
  selectedIndex: PropTypes.number,
  addClicked: PropTypes.bool,
  setAddClicked: PropTypes.func
};

FormulaExpression.defaultProps = {
  index: 0,
  expressionList: [],
  expressionDetails: {},
  isNew: false,
  showValidationIcons: false,
  selectedIndex: -1
};

export default React.memo(FormulaExpression);
