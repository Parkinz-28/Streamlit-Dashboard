import React from "react";
import PropTypes from "prop-types";
import {
  HvButton,
  HvEmptyState,
  HvInput,
  HvOverflowTooltip,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { Close, Fail } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { makeStyles, useTheme } from "@mui/styles";
import useFormulaVariable from "./useFormulaVariable";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import { FLOAT, AMPERSAND, MIN_CHAR_INPUT_LIMIT_DMT, EMPTY_VAL, DRAFT_PUBLISH } from "@core/constants";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import { useTranslation } from "react-i18next";

function FormulaVariable(props) {
  const {
    openDataBindingDialog,
    setOpenDataBindingDialog,
    unitValue,
    setUnitValue,
    bindingItemData,
    setBindingItemData,
    sourceNodeName,
    setSourceNodeName,
    bindingPopupVisibility,
    selectedTaskNodeDetails,
    availableNodesForBinding,
    workSpaceId,
    boundDataCallBack,
    removeVariableCLickHandler,
    updateVariableName,
    updateVariableValue,
    handleBindingRightClick,
    anchorEl,
    setAnchorEl,
    onEditBindingHandler,
    onDeleteBindingHandler,
    bindedValue,
    bindedPathValue,
    displayEdit,
    handleBindNavigation,
    openNavigationConfirmation,
    setOpenNavigationConfirmation,
    isFormulaBinding,
    setIsFormulaBinding,
    closingFormulaPopup,
    isPublished,
  } = useFormulaVariable(props);
  const isNew = props.isNew;
  
  const { t } = useTranslation();
  const theme = useTheme();
  const useStyles = makeStyles((theme) => ({
    bindingButton: {
      minWidth: 45,
      padding: 0,
      backgroundColor: !isNew ? `unset !important`: '',
    },
    hasErrorStyle: {
      height: "20px",
      justifyContent: "flex-start",
      "& .HvEmptyState-messageContainer": {
        color: theme.hv.palette.accent.acce3,
      },
    },
    bindedBtnStyle: {
      textDecoration: "none",
      display: "flex",
      height: 32,
      color: theme.hv.palette.accent.acce1,
      background: theme.hv.palette.semantic.sema7,
      flexWrap: "wrap",
      alignContent: "center",
      paddingLeft: 13,
      minWidth: 45,
    },
    bindedTextStyle: {
      textDecoration: "none",
      fontSize: "small",
      textAlign: "right",
      background: theme.hv.palette.semantic.sema7,
      padding: "8px 10px 0px 0px",
      minWidth: 95,
      marginRight: 10,
      fontStyle:
        bindedValue(props.variableDetails?.variableValue) === "null" ||
        bindedValue(props.variableDetails?.variableValue) === null
          ? "italic"
          : "",
    },
    variableNameStyles: {
      minWidth: 160,
      marginRight: 2,
    },
    variableValueSectionStyles: {
      border: isNew ? `1px solid ${theme.hv.palette.atmosphere.atmo3}` : "",
      minWidth: 140,
      display: "flex",
      marginRight: 2,
      "& .HvBaseInput-input": {
        textAlign: "right",
      },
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
        height: 6,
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
      paddingRight: 8
    },
    borderStyles: {
      border: `1px solid ${
        props.variableDetails?.error
          ? theme.hv.palette.accent.acce3
          : theme.hv.palette.atmosphere.atmo3
      }`,
    },
  }));
  const classes = useStyles();
  const isReadOnly = props.tabelStatus === DRAFT_PUBLISH || isPublished;

  return (
    <>
      <div className={classes.overallSectionStyles}>
        <HvInput
          disableClear={true}
          inputProps={{ autoComplete: "off" }}
          className={`${classes.inputDefaultStyles} ${classes.variableNameStyles} ${isNew ? classes.borderStyles : ""}`}
          onInput={(event) => updateVariableName(event)}
          onBlur={isNew ? "" : props.validateAllVariables}
          value={props.variableDetails?.variableName ?? ""}
          readOnly={!isNew}
        ></HvInput>
        {props.variableDetails?.isBinding ? (
          <>
            <HvTooltip
              className={classes.bindedBtnStyle}
              title={
                <HvTypography>
                  {bindedPathValue(props.variableDetails?.variableValue)}
                </HvTypography>
              }
            >
              <HvTypography
                variant="link"
                onClick={(e) => {
                    handleBindNavigation();
                }}
                onContextMenu={(event) => {
                  if (isNew) {
                    handleBindingRightClick(event);
                  }
                }}
              >
                {AMPERSAND}
              </HvTypography>
            </HvTooltip>
            <HvTooltip
              title={
                bindedValue(props.variableDetails?.variableValue)?.toString()?.length >
                MIN_CHAR_INPUT_LIMIT_DMT ? (
                  <HvTypography className={classes.tooltipStyle}>
                    {bindedValue(props.variableDetails?.variableValue)}
                  </HvTypography>
                ) : (
                  ""
                )
              }
            >
              <HvTypography variant="link" className={classes.bindedTextStyle}>
                <HvOverflowTooltip
                  data={bindedValue(props.variableDetails?.variableValue) ?? EMPTY_VAL}
                />
              </HvTypography>
            </HvTooltip>
          </>
        ) : (
          <div className={classes.variableValueSectionStyles}>
            <HvButton
              className={classes.bindingButton}
              category="ghost"
              startIcon={<img alt="bindingIcon" src={ICONS.BIND} />}
              onClick={() => { 
                if(!isReadOnly && isNew)
                {bindingPopupVisibility(true)}
              }}
              tabIndex={-1}
            ></HvButton>
            <HvInput
              disableClear={true}
              inputProps={{ autoComplete: "off" }}
              className={`${classes.inputDefaultStyles} ${classes.variableValueStyles}`}
              value={props.variableDetails?.variableValue ?? ""}
              onInput={(event) => updateVariableValue(event)}
              readOnly={!isNew}
            />
          </div>
        )}
        {isNew && (
          <HvButton
            icon
            aria-label="removeVariable"
            onClick={removeVariableCLickHandler}
            id="removeVariable"
          >
            <Close />
          </HvButton>
        )}
      </div>
      {isNew && props.variableDetails?.error && (
        <HvEmptyState
          className={classes.hasErrorStyle}
          message={props.variableDetails?.error}
          icon={<Fail color={theme.hv.palette.accent.acce3} />}
        />
      )}
      {openDataBindingDialog && (
        <DataBindingView
          openDataBindingDialog={openDataBindingDialog}
          setOpenDataBindingDialog={setOpenDataBindingDialog}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          nodes={availableNodesForBinding}
          workspaceId={workSpaceId}
          dataBindingNodes={availableNodesForBinding}
          isMMT={false}
          taskLabel={selectedTaskNodeDetails?.data?.label}
          targetTaskId={selectedTaskNodeDetails?.data?.tableId}
          boundDataCallBack={boundDataCallBack}
          title={props.variableDetails?.variableName ?? ""}
          valueType={FLOAT}
          aliasesData={props.aliasesList}
          formulaBinding={isFormulaBinding}
          setIsFormulaBinding={setIsFormulaBinding}
        ></DataBindingView>
      )}
      <EditDataBindingPopup
        displayEdit={displayEdit}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        id="popper"
        bindingItemData={bindingItemData}
        setOpenDataBindingDialog={setOpenDataBindingDialog}
        setUnitValue={setUnitValue}
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
        targetTaskId={selectedTaskNodeDetails?.data?.taskId}
      />
      {openNavigationConfirmation && (
        <ConfirmationDialogView
          confirmationMsg={openNavigationConfirmation}
          setConfirmationMsg={setOpenNavigationConfirmation}
          onConfirmation={closingFormulaPopup}
          messageId={t("FormulaDialogClosingMessage")}
        />
      )}
    </>
  );
}

FormulaVariable.propTypes = {
  validateAllVariables: PropTypes.func,
  variableDetails: PropTypes.object,
  isNew: PropTypes.bool,
  aliasesList: PropTypes.object
};

FormulaVariable.defaultProps = {
  validateAllVariables: {},
  variableDetails: {},
  isNew: false,
  aliasesList: {}
};

export default React.memo(FormulaVariable);
