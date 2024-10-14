import React from 'react';
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { Controller } from "react-hook-form";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogActions,
  HvDialogContent,
  HvButton,
} from "@hitachivantara/uikit-react-core";
import useAddEditColumnModel from "./useAddEditColumnModel";
import { Fail } from "@hitachivantara/uikit-react-icons";
import { HvInputWrapper, HvButtonWrapper, HvTextAreaWrapper, HvEmptyStateWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';

const useStyles = makeStyles((theme) => ({
  dialog_style: {
    "& .HvDialog-paper": {
      minWidth: 800,
      minHeight: 400,
      marginTop: "15px",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
      marginTop: -4,
      marginRight: -4,
    },
    "& .HvTypography-normalText": {
      fontSize: 14,
      lineHeight: "21px",
    },
  },
  title_Style: {
    borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
  },
  themeContainer: {
    marginRight: "25px",
   
  },
  name_Style: {
    marginTop: "20px",
    marginBottom: "20px",
    "& .HvBaseInput-root": {
      border: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    },
    "& .HvBaseInput-inputBorderContainer": {
      display: "none"
    },
  },
  hasErrorStyle: {
    justifyContent: "flex-start",
    marginTop: "-20px",
    "& .HvEmptyState-messageContainer": {
      color: theme.hv.palette.accent.acce3,
      fontSize: "12px",
    }, "& .HvEmptyState-root ": {
      justifyContent: "flex-start",
      marginTop: "-20px"
    }
  },
  action_Style: {
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    padding: 16,
  },
  textArea:{
    "& .HvBaseInput-input":{
      border:`1px solid ${theme.hv.palette.atmosphere.atmo3}`,
      padding: 8,
    }, 
  }

}));
const AddEditColumnModel = (props) => {
  const classes = useStyles();
  const theme = useTheme();
  const { t } = useTranslation();
  const {
    onCreateClickHandler,
    onCloseClickHandler,
    open, isEdit,
    formErrors,
    handleSubmit,
    control,
    setValue
  } = useAddEditColumnModel(props);

  return (
    <HvDialog
      className={classes.dialog_style}
      open={open}
      onClose={() => {
        onCloseClickHandler();
      }}
      disableBackdropClick
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      id="add-edit-column-dialog-cross-btn"
    >
      <HvDialogTitle className={classes.title_Style}>
        {isEdit ? t("EditColumn") : t("NewColumn")}
      </HvDialogTitle>
      <HvDialogContent className={classes.themeContainer}>
        <form onSubmit={handleSubmit(onCreateClickHandler)}>
          <Controller
            name="name"
            control={control}
            render={({ field: { name }}) => (
              <HvInputWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
                name={name}
                className={classes.name_Style}
                type="text"
                label={t("Name")}
                placeholder={t("EnterColumnName")}
                inputProps={{ autoComplete: "off" }}
                onBlur={(evt, value) =>
                  setValue(name, value, { shouldValidate: true })
                }
              />
            )}
          />{" "}
          <div>
            {formErrors?.name?.message ? (
              <HvEmptyStateWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility}
                className={classes.hasErrorStyle}
                message={formErrors?.name?.message}
                icon={<Fail color={theme.hv.palette.accent.acce3} />}
              />
            ) : (
              ""
            )}{" "}
          </div>
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
          <HvTextAreaWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
            {...field}
            id={"column-description"}
            className= {classes.textArea}
            placeholder={"Enter parameter description"}
            label={t("DescriptionAreaLabel")}
            rows={5}
          />
            )}></Controller>
        </form>
      </HvDialogContent>
      <HvDialogActions className={classes.action_Style}>
        <HvButton
          category="ghost"
          onClick={() => {
            onCloseClickHandler();
          }}
        >
          {t("Cancel")}
        </HvButton>
        <HvButtonWrapper {...AccessData.inputPanelAccess}
          id="Create-new-version-btn"
          onClick={() => {
            onCreateClickHandler();
          }}
        >
          {t("Create")}
        </HvButtonWrapper>
      </HvDialogActions>
    </HvDialog>
  );
};

export default React.memo(AddEditColumnModel);