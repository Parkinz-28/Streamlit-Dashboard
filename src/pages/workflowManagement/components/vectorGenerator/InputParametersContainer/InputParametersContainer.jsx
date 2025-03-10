import React, { useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { Add, CloseXS, Fail } from "@hitachivantara/uikit-react-icons";
import {
  HvButton,
  HvEmptyState,
  HvTypography,
  theme,
} from "@hitachivantara/uikit-react-core";

import InputParameterDropDown from "../InputParameterDropDown/InputParameterDropDown";
import InputParameterValue from "../InputParameterValue/InputParameterValue";
import {  FLOAT } from "@core/constants";
import { ICONS } from "@assets/icons/icons";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData } from "@core/controlAccessIds";
import { css } from "@emotion/css";
import { hasBinding } from "@core/utilities/metaDataUtilities";
import metaDataService from "@core/utilities/metaDataService";

const styles = {
  parameterMainContainer: css({
    display: "flex",
    marginTop: "10px",
  }),
  parameterHolder: css({
    width: "100",
    minWidth: "190px",
    marginRight: "10px",
    alignItems: "flex-start",
  }),
  parameterValuesContainer: css({
    width: "90%",
    display: "flex",
    flexWrap: "wrap",
  }),
  addParameterBtn: css({
    alignSelf: "auto",
    minWidth: "auto",
  }),
  parameterClose: css({
    display: "flex",
    alignItems: "flex-start",
    marginBottom: "5px",
  }),
  hasErrorContainer: css({
    display: "flex",
    width: "fit-content",
  }),
  hasErrorStyle: css({
    "& .HvEmptyState-messageContainer": {
      color: theme.colors.brand,
      marginLeft: "5px",
      maxWidth: "160px",
    },
  }),
  parameterTitle: css({
    minWidth: "200px",
  }),
  parameterSettings: css({
    marginBottom: "10px",
  }),
  addBtnCss: css({
    marginLeft: "8px",
  }),
  content: css({
    minHeight: "55vh",
    overflow: "hidden",
    backgroundColor: theme.colors.atmo1,
    marginLeft: "45%",
    paddingBottom: "8px",
    paddingTop: "120px",
  }),
  textPadding: css({
    padding: "10px",
    marginTop:"20px"
  }),
  imagePadding: css({
    padding: "35px",
  }),
};

const InputParametersContainer = (props) => {
  const { t } = useTranslation();
  const classes = styles;

  const vectorGeneratorSource = props.vectorGeneratorSource;
  const formErrors = props.formErrors;
  const lastParameterValues = props.lastParameterValues;
  const parameterValuseErrors = props.parameterValuseErrors;
  const inputMetaData = props.inputMetaData;
  const setVectorGeneratorSource = props.setVectorGeneratorSource;
  const setInputMetaData = props.setInputMetaData;
  const onRemoveParameterInput = props.onRemoveParameterInput;
  const sourceParameterNames = Object.entries(vectorGeneratorSource).sort(([key1,value1],[key2,value2])=>value1?.order - value2?.order);
  const proptsInputParameterWithType = props.proptsInputParameterWithType;

  const [inFoucusParam, setInFoucusParam] = useState({}); 
  const { resolve } = metaDataService(inputMetaData);


  const Parameters = sourceParameterNames.map(([parameterName,value], index) => {
    const isLastParameterIndex = sourceParameterNames.length - 1;
    const hasError = Object.keys(formErrors).length > 0 ;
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
          const isBinding = hasBinding(parameterValue);
          let paramterType = FLOAT;
          let parameterTypeObj = proptsInputParameterWithType.filter((item) => {
            return item.name === parameterName;
          });
          if (parameterTypeObj.length) {
            paramterType = parameterTypeObj[0].type;
          }
          const displayValue = isBinding
            ? resolve(parameterValue)
            : parameterValue;
          return (
            <>
              <InputParameterValue
                key={parameterName + index}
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
                deleteDataBinding={props.deleteDataBinding}
                modelInput={props.modelInput}
                modelData={props.modelData}
                handleShowHideVectorGenerator={props.handleShowHideVectorGenerator}
                onRemoveParameterInput={onRemoveParameterInput}
                isFormDirty={props.isFormDirty}
                updateAllInputsValidations={props.updateAllInputsValidations}
                paramterType={paramterType}
                setIsFormDirty={props.setIsFormDirty}
                executionStatusFlag={props.executionStatusFlag}
                isCanvasLocked= {props.isCanvasLocked}
                inFoucusParam = {inFoucusParam}
                setInFoucusParam = {setInFoucusParam}
                validateForm={props.validateForm}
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

    // Count the number of current parameter errors, excluding the one in focus
    const paramErrorCountExcludingFocus = Object.values(parameterValuseErrors?.[parameterName] ?? {}).filter(i => i !== inFoucusParam?.index).length;
    // Check if the parameter name is not in focus
    const isParameterOutOfFocus = parameterName !== inFoucusParam?.parameterName;
    // Determine if the error should be displayed
    const shouldDisplayError = isParameterOutOfFocus  || paramErrorCountExcludingFocus !== 0;

    return (
        <div key ={ parameterName + "parameterMainContainer" } className={classes.parameterMainContainer}>
          <div className={classes.parameterHolder}>
            <InputParameterDropDown
              parameterName={parameterName}
              values={values}
              isLastParameter={isLastParameter}
              onChange={props.onLastParameterChange}
              executionStatusFlag={props.executionStatusFlag}
              isCanvasLocked= {props.isCanvasLocked}
            />
            <div className={classes.hasErrorContainer}>
              {shouldDisplayError && formErrors[parameterName]?.length > 0 && (
                <HvEmptyState
                  className={classes.hasErrorStyle}
                  message={formErrors[parameterName]}
                  icon={<Fail color={theme.colors.brand} />}
                />
              )}
            </div>
          </div>
          <div className={classes.parameterValuesContainer}>
            {getParameterValues(parameterName)}
            {!props.isCanvasLocked && !props.executionStatusFlag &&
            <HvButton
              id={"addbtn" + parameterName}
              variant="secondaryGhost"
              startIcon={<Add className={classes.addBtnCss} />}
              className={classes.addParameterBtn}
              onClick={(evt) => props.onAddParameterInput(parameterName)}
            ></HvButton>}
          </div>
          <div className={classes.parameterClose}>
            {!props.isCanvasLocked && !props.executionStatusFlag &&
            <HvButtonWrapper {...AccessData.removeVecParam}
              id = "remove-vec-parameter"
              variant="secondaryGhost"
              icon
              onClick={() => {
                props.onRemoveParameter(parameterName);
              }}
            >
              <CloseXS size="S"></CloseXS>
            </HvButtonWrapper>
           }
          </div>
        </div>
    );
  });
  if(Parameters.length===0)
  {
   
    props.setParamError(true);
  }

  return (
    <>
      <div>
        <HvTypography
          variant="label"
          className={classes.parameterTitle}
        >
          {(props.executionStatusFlag || props.isCanvasLocked) && sourceParameterNames.length === 0 ?
          <div className={classes.content}>
            <img
              className={classes.imagePadding}
              src={ICONS.NOPARAMETERS}
              alt={`${t("ControlPanel.NoParametres")}`}
            />
            <HvTypography
              className={classes.textPadding}
              variant="disabledText"
            >
              {t("ControlPanel.NoParametres")}
            </HvTypography>
          </div> : !props.showNoParameters && t("ControlPanel.Parameter")}
        </HvTypography>
      </div>
      <div className={classes.parameterSettings}>{Parameters}</div>
    </>
  );
};
InputParametersContainer.propTypes = {
  executionStatusFlag: PropTypes.bool,
  isCanvasLocked: PropTypes.bool,
  showNoParameters: PropTypes.bool,
  setParamError: PropTypes.func,
  formErrors: PropTypes.object,
  validateForm: PropTypes.func
};

export default React.memo(InputParametersContainer);
