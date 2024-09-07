import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { makeStyles } from "@mui/styles";
import { Add } from "@hitachivantara/uikit-react-icons";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvGrid,
  HvTypography,
  HvWarningText,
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
  parameterPreviewValuesContainer: {
    width: "90%",
    flexWrap: "wrap",
    wordWrap: "break-word",
    maxWidth: "650px",
  },
  addParameterBtn: {
    alignSelf: "auto",
    minWidth: "auto",
  },
  addParameterButtonCentered: {
    top: "30px",
    bottom: "5px",
    marginTop: "20px",
  },
  titlesContainer: {
    display: "flex",
  },
  parameterTitle: {
    minWidth: "200px",
  },
  dialogStyle: {
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "100%",
      minWidth: "70%",
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto",
    },
  },
  parentGridStyle: {
    display: "flex",
  },
  noParam: {
    marginTop: "20px"
  },
  titleStyle: {
    borderBottom: `1px solid${theme.hv.palette.atmosphere.atmo4}`,
    padding: 16,
  },
  contentStyle: {
    minHeight: 272,
    maxHeight: 300,
    padding: "0px 16px 0px 16px",
    marginTop: 16,
  },
  contentStyleNoParam: {
    padding: "0px 16px 0px 16px",
    marginTop: 16,
  },
  actionStyle: {
    padding: 16,
    borderTop: `1px solid${theme.hv.palette.atmosphere.atmo4}`,
  },
  titleInfo: {
    fontSize: "13px",
  },
  pTextStyle: {
    width: "100%",
    margin: "0px",
  },
  warningStyle: {
    "& .HvWarningText-topBorder": {
      borderTop: "0px",
      marginTop: "5px",
    },
  },
  parameterButtonContainer: {
    padding: "0px 16px 16px 16px"
  },
  parameterButtonCenteredContainer: {
    textAlign: "center",
    marginTop: "50px",
    marginBottom: "70px",
  },
  contentStylePreview: {
    marginTop: "16px",
    padding: 16
  },
}));

const VectorGeneratorView = (props) => {
  const { t } = useTranslation();
  const classes = useStyles();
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
    isArchivedOrPublished,
    isBlur,
    setIsBlur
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
                isBlur = {isBlur}
                setIsBlur = {setIsBlur}
              />
              { !isPublished && !isArchivedOrPublished && !isViewerRole && hasAnyParameters && isAccessable && !executionStatusFailed && <HvButtonWrapper
                accessId ={AccessData.addParamSec.accessId} 
                accessType={AccessType.enablement} 
                andAccess = {isParam}
                id={ADDPARAMSEC }
                category="ghost"
                startIcon={<Add />}
                className={!hasAnyParameters ? classes.addParameterButtonCentered : classes.addParameterBtn}
                onClick={() => {
                  onAddParameter();
                  setIsBlur(false);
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
                  variant="highlightText"
                  className={classes.parameterTitle}
                >
                  {t("Parameter")}
                </HvTypography>
                <HvTypography variant="highlightText">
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
            {!hasAnyParameters && lastParameterValues.length === 75 && (<div className={classes.noParam}><img
              src={ICONS.NOPARAMETERS}
              alt={`${t("NoParametres")}`}
            /></div>)}
            {!isPreviewMode  && !isPublished && !hasAnyParameters && (lastParameterValues.length === 75 || lastParameterValues.length === 70) && <HvButtonWrapper
              accessId = { AccessData.addParamSec.accessId}
              accessType={AccessType.enablement} 
              andAccess = {isParam}
              id="AddParamFirst"
              category="ghost"
              startIcon={<Add />}
              className={!hasAnyParameters ? classes.addParameterButtonCentered : classes.addParameterBtn}
              onClick={() => {
                onAddParameter();
                setIsBlur(false);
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
