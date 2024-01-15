import React from "react";
import PropTypes from "prop-types";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { Add } from "@hitachivantara/uikit-react-icons";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
  HvGrid,
  HvTypography,
  HvWarningText,
} from "@hitachivantara/uikit-react-core";

import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import useVectorGenerator from "./useVectorGenerator";
import { getFilteredParameters, checkEnabledOptions } from "./vectorGeneratorUtil";
import { ICONS } from "@assets/icons/icons";
import InputParametersContainer from "./InputParametersContainer/InputParametersContainer";
import VectorGeneratorActions from "./VectorGeneratorActions/VectorGeneratorActions";
import { EMPTY_VECTOR_VALUES } from "@core/constants";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import { replaceNulltoItalic } from "@core/utilities/dataModelUtilities";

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
    marginLeft: "430px",
    marginBottom: "60px"
  },
  titlesContainer: {
    display: "flex",
  },
  parameterTitle: {
    minWidth: "200px",
  },
  dialogStyle: {
    "& .HvDialog-paper": {
      width: "70%",
      height: "450px",
      minWidth: "70%",
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto",
    },
  },
  parentGridStyle: {
    display: "flex",
  },
  titleStyle: {
    height: 75,
    borderBottom: `1px solid${theme.hv.palette.atmosphere.atmo2}`,
    marginBottom: 20
  },
  contentStyle: {
    height: 327,
    paddingBottom: 0,
  },
  actionStyle: {
    height: 75,
    "& .HvDialogActions-root": {
      borderTop: `1px solid${theme.hv.palette.atmosphere.atmo2}`,
    },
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
    paddingLeft: "2%",
    paddingBottom: "2%",
  },
  contentStylePreview: {
    marginBottom: "5px",
  },
  vectorstyle: {
    marginLeft: "450px",
    height: "110px",
    width: "110px"
  }
}));

const VectorGeneratorView = (props) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const appStyles = defaultAppStyles();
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
    openConfirmationModal,
    setOpenConfirmationModal,
    handleDirtyCheckConfirmation,
    modelInput,
    isViewerRole,
    executionStatusFlag
  } = useVectorGenerator(props);
  const lastParameterValues = getFilteredParameters(
    proptsInputParameters,
    vectorGeneratorSource
  );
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
    <>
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
          <HvDialogContent className={classes.contentStyle}>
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
              nodes={props.nodes}
              workspaceId={props.workspaceId}
              validateInput={validateInput}
              setVectorGeneratorSource={setVectorGeneratorSource}
              setInputMetaData={props.setInputMetaData}
              deleteDataBinding={deleteDataBinding}
              modelInput={modelInput}
              modelData={props.modelData}
              taskLabel={props?.taskLabel}
              setSearchParams={props.setSearchParams}
              handleShowHideVectorGenerator={
                props.handleShowHideVectorGenerator
              }
              isFormDirty={isFormDirty}
              setIsFormDirty={setIsFormDirty}
              updateAllInputsValidations={updateAllInputsValidations}
              proptsInputParameterWithType={proptsInputParameterWithType}
              isViewerRole={isViewerRole}
              executionStatusFlag={executionStatusFlag}
              isProjectArchived= {props.isProjectArchived}
            />  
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
        {props.isProjectArchived || executionStatusFlag || isViewerRole || !isPreviewMode && checkEnabledOptions(lastParameterValues) && (
              <div className={classes.parameterButtonContainer}>
              <div>
                 <img alt="" src={ICONS.VECTORMENU} className={classes.vectorstyle}/>
              </div>
                <HvButton
                  id="AddStation"
                  category="ghost"
                  startIcon={<Add />}
                  className={classes.addParameterBtn}
                  onClick={() => onAddParameter()}
                >
                  {t("AddParameter")}
                </HvButton>
              </div>
            )}
        <HvDialogActions className={classes.actionStyle}>
          <VectorGeneratorActions
            isPreviewMode={isPreviewMode}
            onEditClick={onEditClick}
            onPreviewClick={onPreviewClick}
            onCloseVectorGenerator={onCloseVectorGenerator}
            onOKClick={onOKClick}
            isViewerRole={isViewerRole}
            executionStatusFlag={executionStatusFlag}
            isProjectArchived= {props.isProjectArchived}
          />
        </HvDialogActions>
      </HvDialog>
      {openConfirmationModal && (
        <ConfirmationDialogView
          onConfirmation={handleDirtyCheckConfirmation}
          confirmationMsg={openConfirmationModal}
          setConfirmationMsg={setOpenConfirmationModal}
          messageId={t("VectorGeneratoreDirtyWarningMsg")}
        />
      )}
    </>
  );
};
VectorGeneratorView.propTypes = {
  isProjectArchived: PropTypes.bool,
};

VectorGeneratorView.defaultProps = {
  isProjectArchived: false,
};
export default React.memo(VectorGeneratorView);
