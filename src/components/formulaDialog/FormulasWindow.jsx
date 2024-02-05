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
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import EmptyComponent from "./components/EmptyComponent";
import { EXPRESSION, VARIABLE } from "@core/constants";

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
    openConfirmationDialog,
    setOpenConfirmationDialog,
    isFormulaWindowDirty,
    isProjectArchived,
    isPublished,
    removeTemporaryEdges,
    selectedIndex,
    setSelectedIndex,
    outdatedPopup,
    addClicked,
    setAddClicked
  } = useFormulasWindow(props);

  const isNew = !(props.tabelStatus === aggregatorPanelStatus.Draft || isProjectArchived || props.isViewerRole || isPublished || outdatedPopup);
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
    evaluateButtonStyles: {
      border: `1px solid ${theme.hv.palette.accent.acce2}`,
      color: theme.hv.palette.accent.acce2,
    },
    variableAndExpressionLabelStyles: {
      fontSize: "16px",
      fontWeight: "400px",
      margin: "5px 10px 5px 0px",
    },
    topMargin: {
      marginTop: 8,
      paddingTop: "0px !important"
    },
    rightMargin: {
      marginRight: 10,
    },
    variableSection: {
      borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
      minHeight: 242,
      minWidth: 350,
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
    variableAndExpressionHeight: {
      minHeight: 242,
    },
    variableWidth: {
      width: 383,
    },
    expressionWidth: {
      maxWidth: "610px",
      minWidth: 585,
    },
    parameterTextWidth: {
      minWidth: 154,
    },
    formulaTextWidth: {
      minWidth: isNew ? 215 : 254,
    },
    containerStyle: {
      marginTop:"0px !important",
      paddingTop: "0px !important"
    },
    itemRootStyle:{
      paddingLeft: "14px !important"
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
        id="formula-dialog"
      >
        <HvDialogTitle
          customIcon={<img alt="formulaIcon" src={ICONS.FORMULAICON} />}
          className={classes.titleStyle}
        >
          {t("Formulas")}
        </HvDialogTitle>
        <HvDialogContent className={classes.contentStyle}>
          <HvGrid container classes={{root: classes.containerStyle}}>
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
                      removeTemporaryEdges={removeTemporaryEdges}
                      tabelStatus={props.tabelStatus}
                    />
                  ))
                ) : (
                  <EmptyComponent variant={VARIABLE}/>
                )}
                {outdatedPopup || isNew && (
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
            <HvGrid
              item
              className={`${classes.topMargin} ${classes.variableAndExpressionHeight} ${classes.expressionWidth}`}
              classes={{root: classes.itemRootStyle}}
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
                <EmptyComponent variant={EXPRESSION}/>
              )}
              {outdatedPopup || isNew && expressionList.length < dropDownOptions.length && (
                <div
                  className={`${classes.flexDisplay} ${classes.parameterButtonPosition}`}
                >
                  <HvButton
                    variant="secondary"
                    startIcon={<Add />}
                    onClick={()=>{
                      addParameterClickHandler();
                      setAddClicked(true);
                      }}
                  >
                    {t("AddFormula")}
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
            >
              {t("EvaluateBtnLabel")}
            </HvButton>
            <HvButton
              onClick={insetValuesClickHandler}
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
          onConfirmation={removeTemporaryEdges}
          messageId={t("VectorGeneratoreDirtyWarningMsg")}
        />
      )}
    </>
  );
}

FormulasWindow.propTypes = {
  isViewerRole: PropTypes.bool,
  tabelStatus: PropTypes.string,
  formulaWindowDisplay: PropTypes.bool,
  updateFormulaWindowDisplay: PropTypes.func,
};

FormulasWindow.defaultProps = {
  isViewerRole: false,
  tabelStatus: "",
  formulaWindowDisplay: true,
  updateFormulaWindowDisplay: {},
};

export default React.memo(FormulasWindow);
