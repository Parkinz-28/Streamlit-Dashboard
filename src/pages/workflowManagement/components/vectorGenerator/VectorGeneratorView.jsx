import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { Add } from "@hitachivantara/uikit-react-icons";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvGrid,
  HvTypography,
  HvWarningText,
  theme,
} from "@hitachivantara/uikit-react-core";

import { ICONS } from "@assets/icons/icons";
import { EMPTY_VECTOR_VALUES , ADDPARAMSEC } from "@core/constants";
import { replaceNulltoItalic } from "@core/utilities/dataModelUtilities";
import useVectorGenerator from "./useVectorGenerator";
import { getFilteredParameters, checkEnabledOptions } from "./vectorGeneratorUtil";
import InputParametersContainer from "./InputParametersContainer/InputParametersContainer";
import VectorGeneratorActions from "./VectorGeneratorActions/VectorGeneratorActions";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessType, AccessData } from "@core/controlAccessIds";
import { css } from "@emotion/css";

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
  parameterPreviewValuesContainer: css({
    width: "90%",
    flexWrap: "wrap",
    wordWrap: "break-word",
    maxWidth: "650px",
  }),
  addParameterBtn: css({
    alignSelf: "auto",
    minWidth: "auto",
  }),
  addParameterButtonCentered: css({
    top: "30px",
    bottom: "5px",
    marginTop: "20px",
  }),
  titlesContainer: css({
    display: "flex",
  }),
  parameterTitle: css({
    minWidth: "200px",
  }),
  dialogStyle: css({
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "100%",
      minWidth: "70%",
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto",
    },
  }),
  parentGridStyle: css({
    display: "flex",
  }),
  noParam: css({
    marginTop: "20px"
  }),
  titleStyle: css({
    borderBottom: `1px solid${theme.colors.atmo4}`,
    padding: 16,
  }),
  contentStyle: css({
    minHeight: 272,
    maxHeight: 300,
    padding: "0px 16px 0px 16px",
    marginTop: 16,
  }),
  contentStyleNoParam: css({
    padding: "0px 16px 0px 16px",
    marginTop: 16,
  }),
  actionStyle: css({
    padding: 16,
    borderTop: `1px solid${theme.colors.atmo4}`,
  }),
  titleInfo: css({
    fontSize: "13px",
  }),
  pTextStyle:css( {
    width: "100%",
    margin: "0px",
  }),
  warningStyle: css({
    "& .HvWarningText-topBorder": {
      borderTop: "0px",
      marginTop: "5px",
    },
  }),
  parameterButtonContainer: css({
    padding: "0px 16px 16px 16px"
  }),
  parameterButtonCenteredContainer: css({
    textAlign: "center",
    marginTop: "50px",
    marginBottom: "70px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center"
  }),
  contentStylePreview: css({
    marginTop: "16px",
    padding: 16
  }),
};

const VectorGeneratorView = (props) => {
  const { t } = useTranslation();
  const classes = styles;
  const [, setParamError] = useState(false)
  
  const {
    onOKClick,
    onCloseVectorGenerator,
    onLastParameterChange,
    onAddParameter,
    onAddParameterInput,
    onRemoveParameterInput,
    onParameterInputValueChange,
    onRemoveParameter,
    onPreviewClick,
    onEditClick,
    vectorGeneratorSource,
    proptsInputParameters,
    isPreviewMode,
    vectorValues,
    formErrors,
    parameterValuseErrors,
    setVectorGeneratorSource,
    validateInput,
    hasAnyNulls,
    deleteDataBinding,
    isFormDirty,
    setIsFormDirty,
    updateAllInputsValidations,
    proptsInputParameterWithType,
    modelInput,
    isViewerRole,
    executionStatusFlag,
    executionStatusFailed,
    isPublished,
    isArchivedOrPublished
  } = useVectorGenerator(props);

  const hasAnyParameters = Object.entries(vectorGeneratorSource).length > 0;
  const lastParameterValues = getFilteredParameters(
    proptsInputParameters,
    vectorGeneratorSource
  );
  const isParam = Object.keys(vectorGeneratorSource).includes("null");
  const shouldRenderHvDialogActions = (
    !isPublished &&
    !isViewerRole &&
    !executionStatusFailed &&
    !executionStatusFlag &&
    !isArchivedOrPublished
  );
  const isAccessable = isViewerRole || !executionStatusFlag || isArchivedOrPublished;

  useEffect(() => {
    const id = ADDPARAMSEC;
    const element = document.getElementById(id);
    element?.scrollIntoView();
  }, [lastParameterValues]);
  
  let vectorDetails = (
    <div>
      <i className={classes.titleInfo}>{t("noPrameterSelected")}</i>
      <br></br>
      <br></br>
      <i className={classes.titleInfo}>{t("clickEdit")}</i>
    </div>
  );

  if (vectorValues.length > 0) {
    vectorDetails = vectorValues?.map((item) => {
      return (
        <>
          <div
            key={item.parameterName}
            className={classes.parameterMainContainer}
          >
            <div className={classes.parameterHolder}>{item.parameterName}</div>
            <div className={classes.parameterPreviewValuesContainer}>
              <p
                className={classes.pTextStyle}
                dangerouslySetInnerHTML={{
                  __html: (
                    replaceNulltoItalic(`[ ${item.parameterVectorValue} ]`)
                  ),
                }}
              />
            </div>
          </div>
        </>
      );
    });
  }

  return (
      <HvDialog
        id="cross-btn"
        open={true}
        onClose={() => onCloseVectorGenerator(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        disableBackdropClick
        className={`${classes.dialogStyle}`}
      >
        <HvDialogTitle
          id="data-binding-title"
          customIcon={<img alt="" src={ICONS.VECTORGENERATOR} />}
          className={classes.titleStyle}
        >
          {`${t("VectorGenerator")}`}
        </HvDialogTitle>
        {!isPreviewMode ? (
          <HvDialogContent className={hasAnyParameters ? classes.contentStyle : classes.contentStyleNoParam}>
            <>
              <InputParametersContainer
                vectorGeneratorSource={vectorGeneratorSource}
                formErrors={formErrors}
                lastParameterValues={lastParameterValues}
                parameterValuseErrors={parameterValuseErrors}
                inputMetaData={props.inputMetaData}
                onParameterInputValueChange={onParameterInputValueChange}
                onLastParameterChange={onLastParameterChange}
                onAddParameterInput={onAddParameterInput}
                onRemoveParameterInput={onRemoveParameterInput}
                onRemoveParameter={onRemoveParameter}
                validateInput={validateInput}
                setVectorGeneratorSource={setVectorGeneratorSource}
                setInputMetaData={props.setInputMetaData}
                deleteDataBinding={deleteDataBinding}
                modelInput={modelInput}
                modelData={props.modelData}
                handleShowHideVectorGenerator={props.handleShowHideVectorGenerator}
                isFormDirty={isFormDirty}
                setIsFormDirty={setIsFormDirty}
                updateAllInputsValidations={updateAllInputsValidations}
                proptsInputParameterWithType={proptsInputParameterWithType}
                isViewerRole={isViewerRole}
                executionStatusFlag={executionStatusFlag || executionStatusFailed}
                isProjectArchived={isArchivedOrPublished}
                setParamError={setParamError}
                showNoParameters={!hasAnyParameters}
                isPublished = {isPublished}
              />
              { !isPublished && !isArchivedOrPublished && !isViewerRole && hasAnyParameters && isAccessable && !executionStatusFailed && <HvButtonWrapper
                accessId ={AccessData.addParamSec.accessId} 
                accessType={AccessType.enablement} 
                andAccess = {isParam}
                id={ADDPARAMSEC }
                variant="secondaryGhost"
                startIcon={<Add />}
                className={!hasAnyParameters ? classes.addParameterButtonCentered : classes.addParameterBtn}
                onClick={() => {
                  onAddParameter()
                }}
              >
                {t("AddParameter")}
              </HvButtonWrapper>}
            </>
          </HvDialogContent>
        ) : (
          <HvDialogContent className={classes.contentStylePreview}>
            <HvGrid container spacing={2}>
              <HvGrid item md={12} className={classes.parentGridStyle}>
                <HvTypography
                  variant="label"
                  className={classes.parameterTitle}
                >
                  {t("Parameter")}
                </HvTypography>
                <HvTypography variant="label">
                  {t("Vector")}
                </HvTypography>
              </HvGrid>
              <HvGrid item>
                {vectorDetails}
                <div className={classes.warningStyle}>
                  <HvWarningText isVisible={hasAnyNulls}>
                    {EMPTY_VECTOR_VALUES}
                  </HvWarningText>
                </div>
              </HvGrid>
            </HvGrid>
          </HvDialogContent>
        )}
        {isArchivedOrPublished || executionStatusFlag || isViewerRole || !isPreviewMode && checkEnabledOptions(lastParameterValues) && (
          <div className={!hasAnyParameters ? classes.parameterButtonCenteredContainer : classes.parameterButtonContainer}>
            {!hasAnyParameters && (<div className={classes.noParam}><img
                src={ICONS.NOPARAMETERS}
                alt={`${t("NoParametres")}`}
            /></div>)}
            {!isPreviewMode  && !isPublished && !hasAnyParameters && <HvButtonWrapper
              accessId = { AccessData.addParamSec.accessId}
              accessType={AccessType.enablement} 
              andAccess = {isParam}
              id="AddParamFirst"
              variant="secondaryGhost"
              startIcon={<Add />}
              className={!hasAnyParameters ? classes.addParameterButtonCentered : classes.addParameterBtn}
              onClick={() => {
                onAddParameter()
              }}         
            >          
              {t("AddParameter")}
            </HvButtonWrapper>}
          </div>
        )}
        
         { shouldRenderHvDialogActions &&<HvDialogActions className={classes.actionStyle}>
          <VectorGeneratorActions
            isPreviewMode={isPreviewMode}
            onEditClick={onEditClick}
            onPreviewClick={onPreviewClick}
            onCloseVectorGenerator={onCloseVectorGenerator}
            onOKClick={onOKClick}
            isViewerRole={isViewerRole}
            executionStatusFlag={executionStatusFlag}
            isProjectArchived={isArchivedOrPublished}
          />
        </HvDialogActions>}
      </HvDialog>
  );
};
VectorGeneratorView.propTypes = {
  inputMetaDataDetails: PropTypes.object
};

export default React.memo(VectorGeneratorView);
