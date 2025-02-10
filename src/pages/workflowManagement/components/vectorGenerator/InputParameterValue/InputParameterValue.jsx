import React from "react";
import PropTypes from "prop-types";
import {
  HvInput,
  HvTooltip,
  HvTypography,
  theme,
} from "@hitachivantara/uikit-react-core";
import { Close } from "@hitachivantara/uikit-react-icons";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { MAX_CHAR_CTRL_PANAL_INPUT, BLUR, EMPTY_VAL, EMPTY_VALUE } from "@core/constants";
import Binding from "./Binding";
import { css } from "@emotion/css";

const styles = {
  inputRemoveIconStyle: css({
    cursor: "pointer",
    opacity: 0,
    "&:hover": {
      opacity: 1,
      backgroundColor: theme.colors.atmo3,
    },
  }),
  parameterInputStyle: css({
    width: 120,
    marginRight: "8px",
    marginBottom: "5px",
    display: "flex",
    height: "34px",
    borderRadius: "2px",
  }),
  errorStyle: css({
    borderColor:  theme.colors.brand    
  }),
  bindingStyle: css({
    textDecoration: "none",
    backgroundColor: theme.colors.neutral_20,
  }),
  bindingIconStyles: css({
    minWidth: 30,
    alignItems: "center",
    display: "flex",
    justifyContent: "center",
    backgroundColor: theme.colors.neutral_20,
    textDecoration: "none",
    height: "34px",
  }),
  bindingIconButtonStyles: css({
    paddingLeft: 15,
    minWidth: 30,
  }),
  modelInputStyle: css({
    marginLeft: 0,
    paddingBottom: 3,
    height: 34,
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      height: "5px",
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 32,
        marginTop: 0,
        width: "50%",
      },
    },
    "&:hover ": {
      "& .HvInput-icon": {
        opacity: 1,
      },
    },
  }),
  modelInputFontStyle: css({
    fontStyle: "italic"
  }),
  invalidBindingCss:css({
    borderColor: theme.colors.brand
  }),
  vecReadOnly:css({
    border: "none",
    "& .HvBaseInput-root .HvBaseInput-inputRoot":{
      borderRight: "none",
      backgroundColor:theme.colors.atmo2,
      paddingRight: "32px",
    },
    backgroundColor:theme.colors.atmo2,
    height:32,   
  })
};

const InputParameterValue = (props) => {
  const classes = styles;
  const appStyles = defaultAppStyles;

  const parameterValue = props.parameterValue;
  const displayValue = props.displayValue;
  const parameterValuseErrors = props.parameterValuseErrors;
  const index = props.index;
  const parameterName = props.parameterName;
  const isBinding = props.isBinding;
  const inputMetaData = props.inputMetaData;
  const vectorGeneratorSource = props.vectorGeneratorSource;
  const setVectorGeneratorSource = props.setVectorGeneratorSource;
  const setInputMetaData = props.setInputMetaData;
  const paramterType = props.paramterType;
  
  let isLastInput =
    props.vectorGeneratorSource[props.parameterName]?.values?.length - 1 ===
    index;
  let hasOnlyOneInput =
    props.vectorGeneratorSource[props.parameterName]?.values?.length === 1;
  const hasValue = displayValue?.toString()?.length > 0;
  return (
    
    <div className={`${classes.parameterInputStyle} ${isBinding && parameterName!==EMPTY_VAL && parameterValuseErrors?.[parameterName]?.includes(
      index
    ) ? classes.invalidBindingCss : parameterValuseErrors?.[parameterName]?.includes(
      index
    )&& parameterName !==EMPTY_VAL  && !props.isFocus ? classes.errorStyle: EMPTY_VALUE} ${ props.isCanvasLocked  || props.executionStatusFlag ? classes.vecReadOnly :""}` }
    >
      <Binding
        hasBinding={isBinding}
        parameterValue={parameterValue}
        inputMetaData={inputMetaData}
        parameterName={parameterName}
        index={index}
        vectorGeneratorSource={vectorGeneratorSource}
        setVectorGeneratorSource={setVectorGeneratorSource}
        setInputMetaData={setInputMetaData}
        modelInput={props.modelInput}
        deleteDataBinding={props.deleteDataBinding}
        handleShowHideVectorGenerator={props.handleShowHideVectorGenerator}
        setIsFormDirty={props.setIsFormDirty}
        isFormDirty={props.isFormDirty}
        updateAllInputsValidations={props.updateAllInputsValidations}
        paramterType={paramterType}
        executionStatusFlag={props.executionStatusFlag}
        isCanvasLocked= {props.isCanvasLocked}
      />
      <HvTooltip
        title={
          displayValue?.toString()?.length > MAX_CHAR_CTRL_PANAL_INPUT ? (
            <HvTypography>{displayValue}</HvTypography>
          ) : (
            ""
          )
        }
      >
        <div>
          {isBinding ? (
            <HvInput
              id="binded-input"
              autoFocus={isLastInput && !hasValue}
              style={{
                height: 32,
                marginTop: 0,
                width: 90,
                background: `${isBinding ? theme.colors.neutral_20 : "" 
                  }`,
              }}
              
              value={displayValue === null ? EMPTY_VAL  : displayValue}
              className={`${classes.modelInputStyle} ${displayValue === EMPTY_VAL && isBinding ? classes.modelInputFontStyle : ""}`}
              disableClear={true}
              readOnly={isBinding || props.executionStatusFlag || props.isCanvasLocked}
              endAdornment={!props.isCanvasLocked && <div></div>}
              inputProps={{ autoComplete: "off" }}
            ></HvInput>
          ) : (
            <HvInput
              id="vector-input"
              onFocus={()=> props.setIsFocus(true)}
        
              autoFocus={isLastInput && !hasValue && parameterName !==EMPTY_VAL  }
              style={{
                borderColor: parameterValuseErrors?.[parameterName]?.includes(
                  index
                )&& parameterName !==EMPTY_VAL  && !props.isFocus
                  ? theme.colors.brand
                  : "",
                width: 90,
                background: `${isBinding ? theme.colors.neutral_20 : ""
                  }`,
                borderLeftColor: parameterValuseErrors?.[parameterName]?.includes(
                  index
                ) && parameterName !==EMPTY_VAL  && !props.isFocus
                ? theme.colors.brand
                : "",
              }}
              value={displayValue}
              inputProps={{ autoComplete: "off" }}
              className={`${appStyles.inputDefaultStyle} ${classes.modelInputStyle} ${displayValue === EMPTY_VAL && isBinding ? classes.modelInputFontStyle : ""}`}
              disableClear={true}
              readOnly={isBinding || props.executionStatusFlag || props.isCanvasLocked}
              onChange={(evt) =>{
                  if(displayValue.toString() !== evt.target.value.toString()){
                    props.onParameterInputValueChange(evt, parameterName, index)
                  }
                }
              }
              onBlur={(evt) =>{
                  evt.preventDefault();
                  if(displayValue.toString() !== evt.target.value.toString()){
                    props.onParameterInputValueChange(
                      evt,
                      parameterName,
                      index,
                      BLUR,
                    );
                  } ;
                  props.validateForm();
                  props.setIsFocus(false);
                }
              }
              endAdornment={(hasOnlyOneInput && !props.isCanvasLocked)? <div></div>
                : !props.isCanvasLocked && !props.executionStatusFlag && (
                  <Close
                    id = {"input-parametor-close"}
                    className={`${classes.inputRemoveIconStyle}`}
                    onClick={() => {
                      props.onRemoveParameterInput(parameterName, index);
                    }}
                  />
                )
              }
            ></HvInput>
          )}
        </div>
      </HvTooltip>
    </div>
  );
};
InputParameterValue.propTypes = {
  executionStatusFlag: PropTypes.bool,
  isCanvasLocked: PropTypes.bool,
  isFocus: PropTypes.isFocus,
  parameterValuseErrors: PropTypes.parameterValuseErrors,
  validateForm: PropTypes.func
};

export default React.memo(InputParameterValue);
