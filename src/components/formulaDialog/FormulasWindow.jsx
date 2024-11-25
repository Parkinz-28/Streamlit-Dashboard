import React from "react";
import PropTypes from "prop-types";
import {
  HvButton,
  HvDialog,
  HvDialogActions,
  HvDialogContent,
  HvDialogTitle,
  HvGrid,
  HvTypography,
  theme
} from "@hitachivantara/uikit-react-core";
import { css } from "@emotion/css";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import useFormulasWindow from "./useFormulasWindow";
import FormulaVariable from "./components/FormulaVariable";
import FormulaExpression from "./components/FormulaExpression";
import { Add } from "@hitachivantara/uikit-react-icons";
import EmptyComponent from "./components/EmptyComponent";
import { EXPRESSION, VARIABLE } from "@core/constants";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";

function FormulasWindow(props) {
  const { t } = useTranslation();
  const {
    cancelClickHandler,
    variablesList,
    setVariablesList,
    addVariableClickHandler,
    expressionList,
    setExpressionList,
    addParameterClickHandler,
    evaluateClickHandler,
    insetValuesClickHandler,
    dropDownOptions,
    setDropDownOptions,
    showValidationIcons,
    resetIconDisplay,
    resetParameterValues,
    aliasesList,
    setAliasesList,
    validateAllVariables,
    isFormulaWindowDirty,
    selectedIndex,
    setSelectedIndex,
    addClicked,
    setAddClicked
  } = useFormulasWindow(props);

  const isNew = !props.readOnly;
    const styles = {
    dialogStyle: css({
      "& .MuiPaper-root": {
        minWidth: 1000,
      },
      "& .HvDialog-closeButton": {
        minWidth: 30,
      },
    }),
    titleStyle: css({
      height: 64,
      borderBottom: `2px solid ${theme.colors.atmo2}`,
    }),
    contentStyle: css({
      marginLeft: 0,
      minHeight: 272,
      padding: 16,
      "& .MuiDialogContent-root": {
        paddingTop: 8,
      },
    }),
    actionStyle: css({
      height: 64,
      "& .HvDialogActions-root": {
        borderTop: "none",
      },
    }),
    evaluateButtonStyles: css({
      border: `1px solid ${theme.colors.primary}`,
      color: theme.colors.primary,
    }),
    variableAndExpressionLabelStyles: css({
      fontSize: "16px",
      fontWeight: "400px",
      margin: "5px 10px 5px 0px",
    }),
    topMargin: css({
      marginTop: 8,
      paddingTop: "0px !important"
    }),
    rightMargin: css({
      marginRight: 10,
    }),
    variableSection: css({
      borderRight: `1px solid ${theme.colors.atmo3}`,
      minHeight: 242,
      minWidth: 350,
    }),
    flexDisplay: css({
      display: "flex",
    }),
    variableButtonPosition: css({
      justifyContent: variablesList?.length ? "flex-start" : "center",
    }),
    parameterButtonPosition: css({
      justifyContent: expressionList?.length ? "flex-start" : "center",
    }),
    variableAndExpressionHeight: css({
      minHeight: 242,
    }),
    variableWidth: css({
      width: 383,
    }),
    expressionWidth: css({
      maxWidth: "610px",
      minWidth: 585,
    }),
    parameterTextWidth: css({
      minWidth: 154,
    }),
    formulaTextWidth: css({
      minWidth: isNew ? 215 : 254,
    }),
    containerStyle: css({
      marginTop:"0px !important",
      paddingTop: "0px !important"
    }),
    itemRootStyle:css({
      paddingLeft: "14px !important"
    })
  };
  const classes = styles;

  return (
    <HvDialog
      open={props.formulaWindowDisplay}
      className={classes.dialogStyle}
      onClose={cancelClickHandler}
      disableBackdropClick
      id="formula-dialog"
    >
      <HvDialogTitle
        customIcon={<img alt="formulaIcon" src={ICONS.FORMULAICON} />}
        className={classes.titleStyle}
      >
        {t("Formulas")}
      </HvDialogTitle>
      <HvDialogContent indentContent className={classes.contentStyle}>
        <HvGrid container classes={{ root: classes.containerStyle }}>
          <HvGrid
            item
            className={`${classes.topMargin} ${classes.variableAndExpressionHeight} ${classes.variableWidth} ${classes.variableSection}`}
          >
            <div>
              <HvTypography
                className={classes.variableAndExpressionLabelStyles}
              >
                {t("Variables")}
              </HvTypography>
              {variablesList?.length ? (
                variablesList.map((variable, index) => (
                  <FormulaVariable
                    key={variable?.order}
                    index={index}
                    variablesList={variablesList}
                    setVariablesList={setVariablesList}
                    variableDetails={variable}
                    resetIconDisplay={resetIconDisplay}
                    resetParameterValues={resetParameterValues}
                    aliasesList={aliasesList}
                    setAliasesList={setAliasesList}
                    isNew={isNew}
                    validateAllVariables={validateAllVariables}
                    isFormulaWindowDirty={isFormulaWindowDirty}
                    updateFormulaWindowDisplay={
                      props.updateFormulaWindowDisplay
                    }
                  />
                ))
              ) : (
                <EmptyComponent variant={VARIABLE} />
              )}
              {isNew && (
                <div
                  className={`${classes.flexDisplay} ${classes.variableButtonPosition}`}
                >
                  <HvButtonWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.enablement}
                    id="add-variable-btn"
                    variant="secondaryGhost"
                    startIcon={<Add />}
                    onClick={addVariableClickHandler}
                  >
                    {t("AddVariable")}
                  </HvButtonWrapper>
                </div>
              )}
            </div>
          </HvGrid>
          <HvGrid
            item
            className={`${classes.topMargin} ${classes.variableAndExpressionHeight} ${classes.expressionWidth}`}
            classes={{ root: classes.itemRootStyle }}
          >
            <div className={classes.flexDisplay}>
              <HvTypography
                className={`${classes.variableAndExpressionLabelStyles}`}
              >
                {t("Formulas")}
              </HvTypography>
            </div>
            {expressionList?.length ? (
              expressionList.map((expression, index) => (
                <FormulaExpression
                  key={expression?.id}
                  index={index}
                  expressionList={expressionList}
                  setExpressionList={setExpressionList}
                  expressionDetails={expression}
                  dropDownOptions={dropDownOptions}
                  setDropDownOptions={setDropDownOptions}
                  showValidationIcons={showValidationIcons}
                  resetIconDisplay={resetIconDisplay}
                  isNew={isNew}
                  variablesList={variablesList}
                  selectedIndex={selectedIndex}
                  setSelectedIndex={setSelectedIndex}
                  addClicked={addClicked}
                  setAddClicked={setAddClicked}
                />
              ))
            ) : (
              <EmptyComponent variant={EXPRESSION} />
            )}
            {isNew && expressionList.length < dropDownOptions.length && (
              <div
                className={`${classes.flexDisplay} ${classes.parameterButtonPosition}`}
              >
                <HvButtonWrapper {...AccessData.inputPanelAccess}
                  id="add-formula-btn"
                  variant="secondaryGhost"
                  startIcon={<Add />}
                  onClick={() => {
                    addParameterClickHandler();
                    setAddClicked(true);
                  }}
                >
                  {t("AddFormula")}
                </HvButtonWrapper>
              </div>
            )}
          </HvGrid>
        </HvGrid>
      </HvDialogContent>
      {isNew && (
        <HvDialogActions className={classes.actionStyle}>
          <HvButton
          id="formula-dialog-cancel"
            onClick={cancelClickHandler} variant="secondaryGhost">
            {t("CancelBtnLabel")}
          </HvButton>
          <HvButtonWrapper {...AccessData.inputPanelAccess}
            id="formula-dialog-evaluate"
            onClick={evaluateClickHandler}
            className={classes.evaluateButtonStyles}
            variant="outlined"
          >
            {t("EvaluateBtnLabel")}
          </HvButtonWrapper>
          <HvButtonWrapper {...AccessData.inputPanelAccess}
            id="formula-dialog-insert"
            onClick={insetValuesClickHandler}
          >
            {t("InsertValuesBtnLabel")}
          </HvButtonWrapper>
        </HvDialogActions>
      )}
    </HvDialog>
  );
}

FormulasWindow.propTypes = {
  readOnly: PropTypes.bool,
  formulaWindowDisplay: PropTypes.bool,
  updateFormulaWindowDisplay: PropTypes.func,
};

FormulasWindow.defaultProps = {
  formulaWindowDisplay: true,
  updateFormulaWindowDisplay: {},
};

export default React.memo(FormulasWindow);
