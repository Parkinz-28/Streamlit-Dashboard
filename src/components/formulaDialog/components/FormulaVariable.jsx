import React from "react";
import PropTypes from "prop-types";
import {
  HvEmptyState,
  HvOverflowTooltip,
  HvTooltip,
  HvTypography,
  theme
} from "@hitachivantara/uikit-react-core";
import { Close, Fail } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { css } from "@emotion/css";
import useFormulaVariable from "./useFormulaVariable";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import { FLOAT, MIN_CHAR_INPUT_LIMIT_DMT, EMPTY_VAL } from "@core/constants";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import { HvInputWrapper, HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";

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
    label,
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
    isFormulaBinding,
    setIsFormulaBinding,
    setSourceNodeId,
    sourceNodeId,
  } = useFormulaVariable(props);

  const isNew = props.isNew;
  const styles ={
    bindingButton: css({
      minWidth: 32,
      padding: 0,
      backgroundColor: !isNew ? `unset !important`: '',
    }),
    hasErrorStyle: css({
      height: "20px",
      justifyContent: "flex-start",
      "& .HvEmptyState-messageContainer": {
        color: theme.colors.brand,
      },
    }),
    bindedBtnStyle: css({
      textDecoration: "none",
      display: "flex",
      height: 32,
      color: theme.colors.secondary,
      background: theme.colors.neutral_20,
      flexWrap: "wrap",
      alignContent: "center",
      paddingLeft: 13,
      minWidth: 45,
      fontSize: "large",
    }),
    bindedTextStyle: css({
      height: "32px",
      textDecoration: "none",
      fontSize: "small",
      textAlign: "right",
      background: theme.colors.neutral_20,
      padding: "8px 10px 0px 0px",
      minWidth: 100,
      marginRight: 2,
      fontStyle:
        bindedValue(props.variableDetails?.value) === EMPTY_VAL ||
        bindedValue(props.variableDetails?.value) === null
          ? "italic"
          : "",
    }),
    variableNameStyles: css({
      minWidth: 160,
      marginRight: 4,
    }),
    variableValueSectionStyles: css({
      minWidth: 140,
      display: "flex",
      marginRight: 2,
      "& .HvBaseInput-input": {
        textAlign: "right",
      },
    }),
    variableValueStyles: css({
      width: "calc(100% - 32px)",
    }),
    inputDefaultStyles: css({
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
          height: 32,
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
    overallSectionStyles: css({
      display: "flex",
      padding: "4px 0px",
      paddingRight: 8
    }),
    borderStyles: css({
      "& .HvBaseInput-root": {
        "& .HvBaseInput-inputRoot": {
          border: `1px solid ${
            props.variableDetails?.errors
              ? theme.colors.brand
              : ""
          }`,
        },
      },
      
    }),
  };
  const classes = styles;

  return (
    <>
      <div className={classes.overallSectionStyles}>
        <HvInputWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.readOnly} andAccess={!isNew}
          id={"variable-input-name-"+ props.variableDetails.order}
          disableClear={true}
          inputProps={{ autoComplete: "off" }}
          className={`${classes.inputDefaultStyles} ${classes.variableNameStyles} ${isNew ? classes.borderStyles : ""}`}
          onInput={(event) => updateVariableName(event)}
          onBlur={props.validateAllVariables}
          value={props.variableDetails?.name ?? ""}
        ></HvInputWrapper>
        {props.variableDetails?.isBinding ? (
          <div style={{display:"flex"}}>
            <HvTooltip
              className={classes.bindedBtnStyle}
              title={
                <HvTypography>
                  {bindedPathValue(props.variableDetails?.value)}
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
                <img alt="binded-value" src={ICONS.AMPERSAND} />
              </HvTypography>
            </HvTooltip>
            <HvTooltip
              title={
                bindedValue(props.variableDetails?.value)?.toString()?.length >
                MIN_CHAR_INPUT_LIMIT_DMT ? (
                  <HvTypography className={classes.tooltipStyle}>
                    {bindedValue(props.variableDetails?.value)}
                  </HvTypography>
                ) : (
                  ""
                )
              }
            >
              <HvTypography variant="link" className={classes.bindedTextStyle}>
                <HvOverflowTooltip
                  data={bindedValue(props.variableDetails?.value) ?? EMPTY_VAL}
                />
              </HvTypography>
            </HvTooltip>
          </div>
        ) : (
          <div className={classes.variableValueSectionStyles}>
            <HvButtonWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.enablement}
              id={"variable-bind-"+ props.variableDetails.order}
              className={classes.bindingButton}
              variant="secondaryGhost"
              icon
              startIcon={<img alt="bindingIcon" src={ICONS.BIND} />}
              onClick={() => { 
                if(isNew)
                {bindingPopupVisibility(true)}
              }}
              tabIndex={-1}
            ></HvButtonWrapper>
            <HvInputWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.readOnly} andAccess={!isNew}
              id={"variable-input-value-"+ props.variableDetails.order}
              disableClear={true}
              inputProps={{ autoComplete: "off" }}
              className={`${classes.inputDefaultStyles} ${classes.variableValueStyles}`}
              value={props.variableDetails?.value ?? ""}
              onInput={(event) => updateVariableValue(event)}
            />
          </div>
        )}
        {isNew && (
          <HvButtonWrapper {...AccessData.formaulaBindingAccess} accessType={AccessType.enablement}
            icon
            aria-label="removeVariable"
            onClick={removeVariableCLickHandler}
            id={"variable-remove-"+props.variableDetails.order}
          >
            <Close />
          </HvButtonWrapper>
        )}
      </div>
      {isNew && props.variableDetails?.errors && (
        <HvEmptyState
          className={classes.hasErrorStyle}
          message={props.variableDetails?.errors}
          icon={<Fail color={theme.colors.brand} />}
        />
      )}
      {openDataBindingDialog && (
        <DataBindingView
          setSourceNodeId={setSourceNodeId}
          sourceNodeId={sourceNodeId}
          openDataBindingDialog={openDataBindingDialog}
          setOpenDataBindingDialog={setOpenDataBindingDialog}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          taskLabel={label}
          boundDataCallBack={boundDataCallBack}
          title={props.variableDetails?.name ?? ""}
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
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
      />
    </>
  );
}

FormulaVariable.propTypes = {
  validateAllVariables: PropTypes.func,
  variableDetails: PropTypes.object,
  isNew: PropTypes.bool,
  aliasesList: PropTypes.object
};

export default React.memo(FormulaVariable);
