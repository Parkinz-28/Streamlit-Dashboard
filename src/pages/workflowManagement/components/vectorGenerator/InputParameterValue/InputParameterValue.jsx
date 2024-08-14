import React from "react";
import PropTypes from "prop-types";
import { makeStyles, useTheme } from "@mui/styles";
import {
  HvInput,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { Close } from "@hitachivantara/uikit-react-icons";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { MAX_CHAR_CTRL_PANAL_INPUT, BLUR, EMPTY_VAL, EMPTY_VALUE } from "@core/constants";
import Binding from "./Binding";

const useStyles = makeStyles((theme) => ({
  inputRemoveIconStyle: {
    cursor: "pointer",
    visibility: "hidden",
    "&:hover": {
      visibility: "visible",
      backgroundColor: theme.hv.palette.atmosphere.atmo3,
    },
  },
  parameterInputStyle: {
    width: 120,
    marginRight: "5px",
    marginBottom: "5px",
    display: "flex",
    height: "34px",
    border: `1px solid ${theme.hv.palette.atmosphere.atom4}`,
    borderRadius: "2px",
  },
  errorStyle: {
    borderColor:  theme.hv.palette.accent.acce3    
  },
  bindingStyle: {
    textDecoration: "none",
    backgroundColor: theme.hv.palette.semantic.sema7,
  },
  bindingIconStyles: {
    minWidth: 30,
    alignItems: "center",
    display: "flex",
    justifyContent: "center",
    backgroundColor: theme.hv.palette.semantic.sema7,
    textDecoration: "none",
    height: "34px",
  },
  bindingIconButtonStyles: {
    paddingLeft: 15,
    minWidth: 30,
  },
  modelInputStyle: {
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
        borderRight: `1px solid ${theme.hv.palette.atmosphere.atom4}`,
        borderLeft: 'none',
        borderRadius:"0px 2px 2px 0px",
        width: "50%",
        borderTop: "none",
        borderBottom:"none"
      },
    },
    "&:hover ": {
      "& $inputRemoveIconStyle": {
        visibility: "visible",
      },
    },
  },
  modelInputFontStyle: {
    fontStyle: "italic"
  },
  invalidBindingCss:{
    borderColor: theme.hv.palette.accent.acce3
  },
  vecReadOnly:{
    border: "none",
    "& .HvBaseInput-root .HvBaseInput-inputRoot":{
      borderRight: "none",
      backgroundColor:theme.hv.palette.accent.acce10,
      paddingRight: "32px",
    },
    backgroundColor:theme.hv.palette.accent.acce10,
    height:32,   
  }
}));

const InputParameterValue = (props) => {
  const theme = useTheme();
  const classes = useStyles();
  const appStyles = defaultAppStyles();

  const parameterValue = props.parameterValue;
  const displayValue = props.displayValue;
  const parameterValuseErrors = props.parameterValuseErrors;
  const index = props.index;
  const parameterName = props.parameterName;
  const isBinding = props.isBinding;
  const inputMetaData = props.inputMetaData;
  const nodes = props.nodes;
  const vectorGeneratorSource = props.vectorGeneratorSource;
  const setVectorGeneratorSource = props.setVectorGeneratorSource;
  const setInputMetaData = props.setInputMetaData;
  const validateInput = props.validateInput;
  const paramterType = props.paramterType;
  const onRemoveParameterInput = props.onRemoveParameterInput;
  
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
    )&& parameterName !==EMPTY_VAL  && !props.isFocus ? classes.errorStyle: EMPTY_VALUE} ${props.isPublished || props.isProjectArchived || props.executionStatusFlag || props.isViewerRole ? classes.vecReadOnly :""}` }
    >
      <Binding
        hasBinding={isBinding}
        parameterValue={parameterValue}
        inputMetaData={inputMetaData}
        parameterName={parameterName}
        index={index}
        nodes={nodes}
        workspaceId={props.workspaceId}
        vectorGeneratorSource={vectorGeneratorSource}
        setVectorGeneratorSource={setVectorGeneratorSource}
        setInputMetaData={setInputMetaData}
        validateInput={validateInput}
        modelInput={props.modelInput}
        modelData={props.modelData}
        deleteDataBinding={props.deleteDataBinding}
        handleShowHideVectorGenerator={props.handleShowHideVectorGenerator}
        setIsFormDirty={props.setIsFormDirty}
        isFormDirty={props.isFormDirty}
        updateAllInputsValidations={props.updateAllInputsValidations}
        paramterType={paramterType}
        taskLabel={props?.taskLabel}
        executionStatusFlag={props.executionStatusFlag}
        isProjectArchived= {props.isProjectArchived}
        parameterValuseErrors = {props.parameterValuseErrors} 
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
                background: `${isBinding ? theme.hv.palette.semantic.sema7 : "" 
                  }`,
              }}
              
              value={displayValue === null ? EMPTY_VAL  : displayValue}
              className={`${classes.modelInputStyle} ${displayValue === EMPTY_VAL && isBinding ? classes.modelInputFontStyle : ""}`}
              disableClear={true}
              readOnly={isBinding || props.isViewerRole || props.executionStatusFlag || props.isProjectArchived}
              endAdornment={!props.isViewerRole && !props.isProjectArchived && <div></div>}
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
                  ? theme.hv.palette.accent.acce3
                  : "",
                width: 90,
                background: `${isBinding ? theme.hv.palette.semantic.sema7 : ""
                  }`,
                borderLeftColor: parameterValuseErrors?.[parameterName]?.includes(
                  index
                ) && parameterName !==EMPTY_VAL  && !props.isFocus
                ? theme.hv.palette.accent.acce3
                : "",
              }}
              value={displayValue}
              inputProps={{ autoComplete: "off" }}
              className={`${appStyles.inputDefaultStyle} ${classes.modelInputStyle} ${displayValue === EMPTY_VAL && isBinding ? classes.modelInputFontStyle : ""}`}
              disableClear={true}
              readOnly={isBinding || props.isViewerRole || props.executionStatusFlag || props.isProjectArchived}
              onChange={(evt) =>
                props.onParameterInputValueChange(evt, parameterName, index)
              }
              onBlur={(evt) =>{
                props.onParameterInputValueChange(
                  evt,
                  parameterName,
                  index,
                  BLUR,
                );
                props.setIsFocus(false);
              }
              }
              endAdornment={(hasOnlyOneInput && !props.isViewerRole && !props.isProjectArchived)? <div></div>
                : !props.isViewerRole && !props.isProjectArchived && (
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
  isProjectArchived: PropTypes.bool,
  isViewerRole: PropTypes.bool,
  isFocus: PropTypes.isFocus,
  parameterValuseErrors: PropTypes.parameterValuseErrors,
};

InputParameterValue.defaultProps = {
  executionStatusFlag: false,
  isProjectArchived: false,
  isViewerRole: false,
};
export default React.memo(InputParameterValue);
