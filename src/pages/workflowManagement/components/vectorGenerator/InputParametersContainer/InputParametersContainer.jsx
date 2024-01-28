import React, { useState } from "react";
import PropTypes from "prop-types";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { Add, CloseXS, Fail } from "@hitachivantara/uikit-react-icons";
import {
  HvButton,
  HvEmptyState,
  HvTypography,
} from "@hitachivantara/uikit-react-core";

import InputParameterDropDown from "../InputParameterDropDown/InputParameterDropDown";
import InputParameterValue from "../InputParameterValue/InputParameterValue";
import { resolveAlias } from "../vectorGeneratorUtil";
import { SOURCEVALUE, FLOAT } from "@core/constants";
import { ICONS } from "@assets/icons/icons";

const useStyles = makeStyles((theme) => ({
  parameterMainContainer: {
    display: "flex",
    marginTop: "10px",
  },
  parameterHolder: {
    width: "100",
    minWidth: "190px",
    marginRight: "10px",
    alignItems: "flex-start",
  },
  parameterValuesContainer: {
    width: "90%",
    display: "flex",
    flexWrap: "wrap",
  },
  addParameterBtn: {
    alignSelf: "auto",
    minWidth: "auto",
  },
  parameterClose: {
    display: "flex",
    alignItems: "end",
    marginBottom: "5px",
  },
  hasErrorContainer: {
    display: "flex",
    width: "fit-content",
    height: "13px",
  },
  hasErrorStyle: {
    marginTop: "3px",
    "& .HvEmptyState-messageContainer": {
      color: theme.hv.palette.accent.acce3,
      marginLeft: "5px",
    },
  },
  parameterTitle: {
    minWidth: "200px",
  },
  parameterSettings: {
    marginBottom: "10px",
  },
  addBtnCss: {
    marginLeft: "8px",
  },
  content: {
    minHeight: "55vh",
    overflow: "hidden",
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    marginLeft: "45%",
    paddingBottom: "8px",
    paddingTop: "120px",
  },
  textPadding: {
    padding: "10px",
    marginTop:"20px"
  },
  imagePadding: {
    padding: "35px",
  },
}));

const InputParametersContainer = (props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const classes = useStyles();

  const vectorGeneratorSource = props.vectorGeneratorSource;
  const formErrors = props.formErrors;
  const lastParameterValues = props.lastParameterValues;
  const parameterValuseErrors = props.parameterValuseErrors;
  const inputMetaData = props.inputMetaData;
  const setVectorGeneratorSource = props.setVectorGeneratorSource;
  const setInputMetaData = props.setInputMetaData;
  const validateInput = props.validateInput;
  const onRemoveParameterInput = props.onRemoveParameterInput;
  const sourceParameterNames = Object.entries(vectorGeneratorSource).sort(([key1,value1],[key2,value2])=>value1?.order - value2?.order);
  const proptsInputParameterWithType = props.proptsInputParameterWithType;
  const [isFocus , setIsFocus] = useState(false);
  const [showNoParameters , setShowNoParameters] = useState(false)
  const Parameters = sourceParameterNames.map(([parameterName,value], index) => {
    if(parameterName === "null" ){
      props.setIsParam(true);
    }else{
      props.setIsParam(false);
    }
    const isLastParameterIndex = sourceParameterNames.length - 1;
    const hasError = formErrors?.[parameterName]?.length > 0;
    (hasError)? props.setParamError(true) : props.setParamError(false);

    const isLastParameter = index === isLastParameterIndex;
    const values =
      index === isLastParameterIndex
        ? lastParameterValues
        : [{ id: parameterName, label: parameterName, selected: true }];

    const getParameterValues = (parameterName) => {
      let parameterValues = vectorGeneratorSource[parameterName]?.["values"]
        ? vectorGeneratorSource[parameterName]?.["values"]
        : [];
      const displayInputValues = parameterValues?.map(
        (parameterValue, index) => {
          const isBinding = parameterValue?.toString()?.includes("[[");
          let paramterType = FLOAT;
          let parameterTypeObj = proptsInputParameterWithType.filter((item) => {
            return item.name === parameterName;
          });
          if (parameterTypeObj.length) {
            paramterType = parameterTypeObj[0].type;
          }
          const displayValue = isBinding
            ? resolveAlias(parameterValue, inputMetaData.aliases)
            : parameterValue;
          return (
            <>
              <InputParameterValue
                key={parameterName + index}
                nodes={props.nodes}
                workspaceId={props.workspaceId}
                parameterValue={parameterValue}
                displayValue={displayValue}
                parameterValuseErrors={parameterValuseErrors}
                index={index}
                parameterName={parameterName}
                isBinding={isBinding}
                inputMetaData={inputMetaData}
                onParameterInputValueChange={props.onParameterInputValueChange}
                vectorGeneratorSource={vectorGeneratorSource}
                setVectorGeneratorSource={setVectorGeneratorSource}
                setInputMetaData={setInputMetaData}
                validateInput={validateInput}
                deleteDataBinding={props.deleteDataBinding}
                modelInput={props.modelInput}
                modelData={props.modelData}
                taskLabel={props?.taskLabel}
                setSearchParams={props.setSearchParams}
                handleShowHideVectorGenerator={
                  props.handleShowHideVectorGenerator
                }
                onRemoveParameterInput={onRemoveParameterInput}
                isFormDirty={props.isFormDirty}
                updateAllInputsValidations={props.updateAllInputsValidations}
                paramterType={paramterType}
                setIsFormDirty={props.setIsFormDirty}
                isViewerRole={props.isViewerRole}
                executionStatusFlag={props.executionStatusFlag}
                isProjectArchived= {props.isProjectArchived}
                isFocus = {isFocus}
                setIsFocus = {setIsFocus}
                
              />
            </>
          );
        }
      );
      return (
        <>
          {displayInputValues}
        </>
      );
    };

    return (
      <>
        <div className={classes.parameterMainContainer}>
          <div className={classes.parameterHolder}>
            <InputParameterDropDown
              parameterName={parameterName}
              values={values}
              isLastParameter={isLastParameter}
              onChange={props.onLastParameterChange}
              isViewerRole={props.isViewerRole}
              executionStatusFlag={props.executionStatusFlag}
              isProjectArchived= {props.isProjectArchived}
            />
          </div>
          <div className={classes.parameterValuesContainer}>
            {getParameterValues(parameterName)}
            {!props.isProjectArchived && !props.isViewerRole && !props.executionStatusFlag &&
            <HvButton
              id={"addbtn" + parameterName}
              category="ghost"
              startIcon={<Add className={classes.addBtnCss} />}
              className={classes.addParameterBtn}
              onClick={(evt) => props.onAddParameterInput(parameterName)}
            ></HvButton>}
          </div>
          <div className={classes.parameterClose}>
            {!props.isProjectArchived && !props.isViewerRole && !props.executionStatusFlag &&
            <HvButton
              category="ghost"
              icon
              onClick={() => {
                props.onRemoveParameter(parameterName);
              }}
            >
              <CloseXS iconSize="S"></CloseXS>
            </HvButton>
           }
          </div>
        </div>
        {hasError && parameterName !== "null" && !isFocus&& (
  <div className={classes.hasErrorContainer}>
    <HvEmptyState
      className={classes.hasErrorStyle}
      message={formErrors[parameterName]}
      icon={<Fail color={theme.hv.palette.accent.acce3} />}
    />
  </div>
)}{!hasError && parameterName === "null" && !isFocus && (
  <div className={classes.hasErrorContainer}>
    <HvEmptyState
      className={classes.hasErrorStyle}
      message= {`${t("Select Parameter")}`}
      icon={<Fail color={theme.hv.palette.accent.acce3} />}
    />
  </div>
)}
      </>
    );
  });
  if(Parameters.length===0)
  {
   // props.setShowNoParameters(true);
    props.setParamError(true);
  }

  return (
    <>
      <div>
        <HvTypography
          variant="highlightText"
          className={classes.parameterTitle}
        >
          {(props.executionStatusFlag || props.isProjectArchived || props.isViewerRole  ) && sourceParameterNames.length === 0 ?
          <div className={classes.content}>
            <img
              className={classes.imagePadding}
              src={ICONS.NOPARAMETERS}
              alt={`${t("NoParametres")}`}
            />
            <HvTypography
              className={classes.textPadding}
              variant="disabledText"
            >
              {t("NoParametres")}
            </HvTypography>
          </div> : !props.showNoParameters && t("Parameter")}
        </HvTypography>
      </div>
      <div className={classes.parameterSettings}>{Parameters}</div>
    </>
  );
};
InputParametersContainer.propTypes = {
  executionStatusFlag: PropTypes.bool,
  isProjectArchived: PropTypes.bool,
  isViewerRole: PropTypes.bool,
  showNoParameters: PropTypes.bool,
  setParamError: PropTypes.func,
};

InputParametersContainer.defaultProps = {
  executionStatusFlag: false,
  isProjectArchived: false,
  isViewerRole: false,
};
export default React.memo(InputParametersContainer);
