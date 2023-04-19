import React from "react";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { defaultAppStyles } from "../../../../core/themes/defaultAppStyles";
import useVectorGenerator from "./useVectorGenerator";
import {
  Add,
  CloseXS,
  Previous,
  Fail
} from "@hitachivantara/uikit-react-icons";
import { getFilteredParameters } from "./vectorGeneratorUtil";

import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
  HvGrid,
  HvInput,
  HvDropdown,
  HvEmptyState,
  HvTypography,
  HvTooltip
} from "@hitachivantara/uikit-react-core";
import { ICONS } from "../../../../assets/icons/icons";
import { MAX_CHAR_CTRL_PANAL_INPUT } from "../../../../core/constants";

const useStyles = makeStyles((theme) => ({
  hasErrorContainer: {
    display: "flex",
    width: "fit-content",
  },
  hasErrorStyle: {
    "& .HvEmptyState-messageContainer": {
      color: theme.hv.palette.accent.acce3,
      marginLeft: "5px",
    },
  },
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
  parameterDropDown: {
    width: 190,
    "& .HvBaseDropdown-selection":{
      height:'32px'
    },
    "& .HvBaseDropdown-header":{
      margin: '0px 0px 3px 0px'
    },
    "& .HvBaseDropdown-rootDisabled":{
      margin: '0px 0px 2px 0px'
    }
  },
  parameterValuesContainer: {
    width: "90%",
    display: "flex",
    flexWrap: "wrap",
  },
  parameterPreviewValuesContainer: {
    width: "90%",
    flexWrap: "wrap",
    wordWrap: 'break-word',
    maxWidth:"650px"
  },
  parameterClose: {
    display: "flex",
    alignItems: "end",
    marginBottom: "5px",
  },
  parameterInputStyle: {
    width: 70,
    marginRight: "5px",
    marginBottom: "5px",
  },
  addParameterBtn: {
    alignSelf: "auto",
    minWidth: "auto",
  },
  titlesContainer: {
    display: "flex",
  },
  parameterTitle: {
    minWidth: "200px",
  },
  parameterSettings: {
    margin: "15px 0px 15px 0px",
  },
  dialogStyle: {
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "100%",
      minWidth: "60%"
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto",
    },
  },
  parameterErrorStyle: {
    color: "red",
  },
  parentGridStyle: {
    display: "flex",
  },
  
  titleStyle: {
    height: 75,
    borderBottom: `2px solid${theme.hv.palette.atmosphere.atmo4}`,
    marginBottom: 20,
  },
  contentStyle: {
    height: 310,
    paddingBottom: 85,
  },

  actionStyle: {
    height: 75,
    "& .HvDialogActions-root": {
      borderTop: "none",
    },
  },
  editButtonPosition:{
    position:"absolute",
    left:"15px",
    justifyContent:"flex-start",
  },
  titleInfo: {
    fontSize: '13px',
  },
  pTextStyle:{
    width: '480px',
    margin:'0px'
  },
  dropRootList:{
    "& .HvDropdownList-listContainer": {
        padding: 5,
        minHeight: '50px',
        maxHeight: '200px',
        display: 'block',
        position: 'relative',
        overflowY: "scroll"
    }
  },
}));

const VectorGeneratorView = (props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const classes = useStyles();
  const appStyles = defaultAppStyles();
  const {
    onOKClick,
    onCloseVectorGenerator,
    onLastParameterChange,
    onAddParameter,
    onAddParameterInput,
    onParameterInputValueChange,
    onRemoveParameter,
    onPreviewClick,
    onEditClick,
    vectorGeneratorSource,
    proptsInputParameters,
    isPreviewMode,
    vectorValues,
    formErrors,
    parameterValuseErrors
  } = useVectorGenerator(props);
  const lastParameterValues = getFilteredParameters(
    proptsInputParameters,
    vectorGeneratorSource
  );

  const getParameterValues = (parameterName) => {
    let parameterValues = vectorGeneratorSource[parameterName]
      ? vectorGeneratorSource[parameterName]
      : [];
    const displayInputValues = parameterValues?.map((parameterValue, index) => (
      <div className={classes.parameterInputStyle}>
        <HvTooltip
          title={
            parameterValue?.toString()?.length > MAX_CHAR_CTRL_PANAL_INPUT ?
              <HvTypography>
                {parameterValue}
              </HvTypography> : ''
          }
        >
          <HvInput
            autoFocus={parameterValue?.toString()?.length > 0 ? false: true}
            style={{ borderColor: parameterValuseErrors?.[parameterName]?.includes(index) ? theme.hv.palette.accent.acce3 : '' }}
            value={parameterValue}
            className={`${appStyles.inputDefaultStyle}`}
            disableClear
            onChange={(evt) =>
              onParameterInputValueChange(evt, parameterName, index)
            }
          ></HvInput>
        </HvTooltip>
      </div>
    ));
    return <>{displayInputValues}</>;
  };

  const displayParameters = () => {
    const sourceParameterNames = Object.keys(vectorGeneratorSource);
    const Parameters = sourceParameterNames.map((parameterName, index) => {
      const isLastParameterIndex = sourceParameterNames.length - 1;
      const hasError = formErrors?.[parameterName]?.length > 0;
      const Parameter = displayParameter(
        parameterName,
        index == isLastParameterIndex
      );
      return (
        <>
          <div className={classes.parameterMainContainer}>
            <div className={classes.parameterHolder}>{Parameter}</div>
            <div className={classes.parameterValuesContainer}>
              {getParameterValues(parameterName)}
              <HvButton
                id={"addbtn" + parameterName}
                category="ghost"
                startIcon={<Add />}
                className={classes.addParameterBtn}
                onClick={(evt) => onAddParameterInput(parameterName)}
              ></HvButton>
            </div>
            <div className={classes.parameterClose}>
              <HvButton
                category="ghost"
                icon
                onClick={() => {
                  onRemoveParameter(parameterName);
                }}
              >
                <CloseXS iconSize="s"></CloseXS>
              </HvButton>
            </div>
          </div>
          <div className={classes.hasErrorContainer}>
            {hasError && (
              <HvEmptyState
                className={classes.hasErrorStyle}
                message={formErrors[parameterName]}
                icon={<Fail color={theme.hv.palette.accent.acce3}/>}
              />
            )}
          </div>
        </>
      );
    });

    return (
      <>
        <div><HvTypography
                variant="highlightText"
                className={classes.parameterTitle}
              >
              {t('Parameter')}
              </HvTypography></div>
        <div className={classes.parameterSettings}>{Parameters}</div>
      </>
    );
  };

  const displayParameter = (parameterName, isLastParameter) => {
    return (
      
      <HvDropdown
        hasTooltips
        name={parameterName}
        id={parameterName}
        className={
          classes.parameterDropDown}
          classes={{
            rootList: classes.dropRootList
          }}
        values={
          isLastParameter
            ? lastParameterValues
            : [{ id: parameterName, label: parameterName, selected: true }]
        }
        value={parameterName}
        disabled={!isLastParameter}
        readOnly={!isLastParameter}
        onChange={(seletedParameter) => {
          onLastParameterChange(seletedParameter);
        }}
      />
    );
  };

  let vectorDetails = (
    <div>
      <i className={classes.titleInfo}>{t('noPrameterSelected')}</i><br></br>
      <br></br>
      <i className={classes.titleInfo}>{t('clickEdit')}</i>
    </div>
  );
  if (vectorValues.length > 0) {
    vectorDetails = vectorValues?.map((item) => {
      return (
        <>
          <div className={classes.parameterMainContainer}>
            <div className={classes.parameterHolder}>{item.parameterName}</div>
            <div className={classes.parameterPreviewValuesContainer}>
              <p className={classes.pTextStyle}>
              {'['+item.parameterVectorValue+']'}
              </p>
            </div>
          </div>
        </>
      );
    });
  }

  return (
    <HvDialog
      open={true}
      onClose={() => onCloseVectorGenerator(false)}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      disableBackdropClick
      className={`${appStyles.dialogHeight} ${classes.dialogStyle}`}
    >
      <HvDialogTitle
        id="data-binding-title"
        customIcon={<img src={ICONS.VECTORGENERATOR} />}
        className={classes.titleStyle}
      >
        {`${t("VectorGenerator")}`}
      </HvDialogTitle>
      {!isPreviewMode ? (
        <HvDialogContent className={classes.contentStyle}>
          {displayParameters()}
          {lastParameterValues.length > 1 && (
            <HvButton
              id="AddStation"
              category="ghost"
              startIcon={<Add />}
              className={classes.addParameterBtn}
              onClick={() => onAddParameter()}
            >
              {t("AddParameter")}
            </HvButton>
          )}
        </HvDialogContent>
      ) : (
        <HvDialogContent className={classes.contentStyle}>
          <HvGrid container spacing={2}>
            <HvGrid item md={12} className={classes.parentGridStyle}>
              <HvTypography
                variant="highlightText"
                className={classes.parameterTitle}
              >
                {t('Parameter')}
              </HvTypography>
              <HvTypography variant="highlightText">{t('Vector')}</HvTypography>
            </HvGrid>
            <HvGrid item>{vectorDetails}</HvGrid>
          </HvGrid>
        </HvDialogContent>
      )}
      <HvDialogActions className={classes.actionStyle}>
        <div className={classes.editButtonPosition}>
          {isPreviewMode && (
            <HvButton
              startIcon={<Previous />}
              category="ghost"
              onClick={() => onEditClick()}
            >
              {t("Edit")}
            </HvButton>
          )}
        </div>
        <HvButton
          category="ghost"
          onClick={() => onCloseVectorGenerator(false)}
        >
          {t("Cancel")}
        </HvButton>
        {!isPreviewMode && (
          <HvButton category="ghost" onClick={() => onPreviewClick()}>
            {t("Preview")}
          </HvButton>
        )}
        <HvButton
          type="submit"
          id={"data_Binding_submit"}
          category="primary"
          onClick={() => onOKClick()}
        >
          {t("OK")}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};

export default VectorGeneratorView;
