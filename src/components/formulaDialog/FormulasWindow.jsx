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
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import useFormulasWindow from "./useFormulasWindow";
import FormulaVariable from "./components/FormulaVariable";
import FormulaExpression from "./components/FormulaExpression";
import { Add } from "@hitachivantara/uikit-react-icons";
import { aggregatorPanelStatus } from "@core/enums";
import EmptyVariable from "./components/EmptyVariable";
import EmptyExpression from "./components/EmptyExpression";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";


function FormulasWindow(props) {
  const { t } = useTranslation();
  const isNew = props.tabelStatus !== aggregatorPanelStatus.Draft;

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
    openConfirmationDialog,
    setOpenConfirmationDialog,
    closeFormulaDialog,
    isFormulaWindowDirty
  } = useFormulasWindow(props);

  const useStyles = makeStyles((theme) => ({
    dialogStyle: {
      "& .MuiPaper-root": {
        minWidth: 1000,
      },
      "& .HvDialog-closeButton": {
        minWidth: 30,
      },
    },
    titleStyle: {
      height: 64,
      borderBottom: `2px solid ${theme.hv.palette.accent.acce9}`,
    },
    contentStyle: {
      minHeight: 272,
      padding: 16,
      "& .MuiDialogContent-root": {
        paddingTop: 8,
      },
    },
    actionStyle: {
      height: 64,
      "& .HvDialogActions-root": {
        borderTop: "none",
      },
    },
    variableExpressionSplliter: {
      borderRight: `2px solid ${theme.hv.palette.accent.acce9}`,
    },
    expressionInputStyles: {
      display: "flex",
      alignItems: "center",
      padding: "5px 0px",
    },
    btnDisplayNone: {
      display: "none",
    },
    hasErrorStyle: {
      height: "20px",
      justifyContent: "flex-start",
      "& .HvEmptyState-messageContainer": {
        color: theme.hv.palette.accent.acce3,
      },
      "& .HvEmptyState-containerMessageOnly": {
        paddingTop: 5,
      },
    },
    hasExpressionErrorStyle: {
      height: "calc(100-10)",
      justifyContent: "flex-start",
      "& .HvEmptyState-messageContainer": {
        color: theme.hv.palette.accent.acce3,
      },
      "& .HvEmptyState-containerMessageOnly": {
        paddingTop: 5,
      },
    },
    bindingBtnStyle: {
      textDecoration: "none",
      height: 34,
      display: "flex",
      alignContent: "center",
      justifyContent: "center",
      flexWrap: "wrap",
      fontSize: "small",
      flex: "auto",
      background: theme.hv.palette.semantic.sema7,
    },
    iconStyles: {
      padding: "8px 0px 0px 3px",
    },
    expressionNameStyles: {
      height: "34px",
      textDecoration: "none",
      fontSize: "12px",
      textAlign: "left",
      paddingTop: "8px",
      paddingRight: "12px",
      fontWeight: "normal",
      color: theme.hv.palette.accent.acce1,
    },
    variableInputStyles: {
      display: "flex",
      padding: "5px 0px",
    },
    bindingIconStyles: {
      display: "flex",
      justifyContent: "center",
      height: "34px",
    },
    bindingTextStyles: {
      background: theme.hv.palette.semantic.sema7,
      height: "34px",
      textDecoration: "none",
      fontSize: "small",
      textAlign: "right",
      paddingTop: "8px",
      paddingRight: "12px",
    },
    bindingFontStyle: {
      fontStyle: "italic",
      paddingLeft: 20,
      textAlign: "center",
    },

    expressionTextBoxStyles: {
      height: "34px",
      textDecoration: "none",
      fontSize: "small",
      textAlign: "center",
      paddingTop: "8px",
      paddingRight: "3px",
      backgroundColor: theme.hv.palette.accent.acce7,
    },
    variableSectionStyles: {
      height: "230px",
      overflowX: "hidden",
    },
    actionBarStyles: {
      display: "flex",
      justifyContent: "flex-end",
    },
    buttonTextStyles: {
      color: theme.hv.palette.accent.acce8,
    },
    variableInputBoxStyles: {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
      },
      "& .HvSuggestions-list": {
        padding: "0px",
        maxHeight: "200px",
        overflow: "auto",
      },
      "& .HvBaseInput-input": {
        textAlign: "left",
      },
      paddingRight: "5px",
    },
    variableValueBoxStyles: {
      "& .HvBaseInput-inputRoot": {
        borderLeft: "transparent",
        borderTopLeftRadius: "0%",
        borderBottomLeftRadius: "0%",
      },
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
      },
      "& .HvSuggestions-list": {
        padding: "0px",
        maxHeight: "200px",
        overflow: "auto",
      },
      "& .HvBaseInput-input": {
        textAlign: "right",
      },
    },
    variableAndExpressionLabelStyles: {
      fontSize: "16px",
      fontWeight: "400px",
    },
    bindingButtonShadowStyles: {
      boxShadow: "none",
    },
    buttonStyles: {
      border: `1px solid ${theme.hv.palette.accent.acce6}`,
      borderRadius: "2px",
    },
    loaderStyles: {
      height: 300,
      display: "flex",
      justifyContent: "center",
    },
    suggestInput: {
      "& .HvSuggestions-popper": {
        position: "absolute !important",
        left: "1px !important",
      },
      "& .HvSuggestions-list": {
        maxHeight: "180px",
        overflowY: "auto",
        width: "97%",
        padding: "5px",
        marginTop: "5px",
      },
      "& li": {
        padding: "0 10px 0 5px",
      },
    },
    bindingButtonStyle: {
      borderRadius: "2px",
      borderBottomRightRadius: "0%",
      borderTopRightRadius: "0%",
      border: `1px solid ${theme.hv.palette.atmosphere.atom4}`,
      borderRight: "transparent",
      marginBottom: "-1px",
    },
    evaluateButtonStyles: {
      border: `1px solid ${theme.hv.palette.accent.acce2}`,
      color: theme.hv.palette.accent.acce2,
    },
    flexDisplay: {
      display: "flex",
    },
    variableButtonPosition: {
      justifyContent: variablesList?.length ? "flex-start" : "center",
    },
    parameterButtonPosition: {
      justifyContent: expressionList?.length ? "flex-start" : "center",
    },
    variableSection: { 
      borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
      minHeight: 240
    }
  }));
  const classes = useStyles();

  return (
    <>
      <HvDialog
        open={props.formulaWindowDisplay}
        className={classes.dialogStyle}
        onClose={cancelClickHandler}
        disableBackdropClick
        id="cross-btn-formula"
      >
        <HvDialogTitle
          customIcon={<img alt="formulaIcon" src={ICONS.FORMULAICON} />}
          className={classes.titleStyle}
        >
          {t("Formulas")}
        </HvDialogTitle>
        <HvDialogContent className={classes.contentStyle}>
          <HvGrid container>
            <HvGrid item xs={5} style={{ marginTop: 8 }}>
              <div className={classes.variableSection}>
                <HvTypography
                  className={classes.variableAndExpressionLabelStyles}
                >
                  {t("Variables")}
                </HvTypography>
                {console.log(variablesList)}
                {variablesList?.length ? (
                  variablesList.map((variable, index) => (
                    <FormulaVariable
                      key={variable?.id}
                      index={index}
                      variablesList={variablesList}
                      setVariablesList={setVariablesList}
                      variableDetails={variable}
                      resetIconDisplay={resetIconDisplay}
                      resetParameterValues={resetParameterValues}
                      aliasesList={aliasesList}
                      setAliasesList={setAliasesList}
                      tabelStatus={props.tabelStatus}
                      validateAllVariables={validateAllVariables}
                      isFormulaWindowDirty={isFormulaWindowDirty}
                      updateFormulaWindowDisplay={props.updateFormulaWindowDisplay}
                    />
                  ))
                ) : (
                  <EmptyVariable />
                )}
                {isNew && (
                  <div
                    className={`${classes.flexDisplay} ${classes.variableButtonPosition}`}
                  >
                    <HvButton
                      id="add-variable-btn"
                      variant="secondary"
                      startIcon={<Add />}
                      onClick={addVariableClickHandler}
                    >
                      {t("AddVariable")}
                    </HvButton>
                  </div>
                )}
              </div>
            </HvGrid>
            <HvGrid item xs={7} style={{ marginTop: 8 }}>
              <div style={{ display: "flex" }}>
                <HvTypography
                  className={classes.variableAndExpressionLabelStyles}
                >
                  {t("Parameter")}
                </HvTypography>
                <HvTypography
                  className={classes.variableAndExpressionLabelStyles}
                  style={{ paddingLeft: 90 }}
                >
                  {t("Formula")}
                </HvTypography>
                <HvTypography
                  className={classes.variableAndExpressionLabelStyles}
                  style={{ paddingLeft: 155 }}
                >
                  {t("Value")}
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
                    tabelStatus={props.tabelStatus}
                    variablesList={variablesList}
                  />
                ))
              ) : (
                <EmptyExpression />
              )}
              {isNew && expressionList.length < dropDownOptions.length && (
                <div
                  className={`${classes.flexDisplay} ${classes.parameterButtonPosition}`}
                >
                  <HvButton
                    variant="secondary"
                    startIcon={<Add />}
                    onClick={addParameterClickHandler}
                  >
                    {t("AddParameter")}
                  </HvButton>
                </div>
              )}
            </HvGrid>
          </HvGrid>
        </HvDialogContent>
        {isNew && (
          <HvDialogActions className={classes.actionStyle}>
            <HvButton onClick={cancelClickHandler} variant="secondary">
              {t("CancelBtnLabel")}
            </HvButton>
            <HvButton
              onClick={evaluateClickHandler}
              className={classes.evaluateButtonStyles}
              variant="outlined"
              disabled={!expressionList?.length}
            >
              {t("EvaluateBtnLabel")}
            </HvButton>
            <HvButton
              onClick={insetValuesClickHandler}
              disabled={!expressionList?.length}
            >
              {t("InsertValuesBtnLabel")}
            </HvButton>
          </HvDialogActions>
        )}
      </HvDialog>
      {openConfirmationDialog && (
        <ConfirmationDialogView
          confirmationMsg={openConfirmationDialog}
          setConfirmationMsg={setOpenConfirmationDialog}
          onConfirmation={closeFormulaDialog}
          messageId={t("VectorGeneratoreDirtyWarningMsg")}
        />
      )}
    </>
  );
}

FormulasWindow.propTypes = {
  tabelStatus: PropTypes.string,
  formulaWindowDisplay: PropTypes.bool,
  updateFormulaWindowDisplay: PropTypes.func
};

FormulasWindow.defaultProps = {
  tabelStatus: "",
  formulaWindowDisplay: true,
  updateFormulaWindowDisplay: {}
};

export default React.memo(FormulasWindow);
