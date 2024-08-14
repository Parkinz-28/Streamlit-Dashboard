import React from 'react';
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { Controller } from "react-hook-form";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogActions,
  HvButton,
  HvInput,
  HvDialogContent,
  HvEmptyState,
  HvTextArea
} from "@hitachivantara/uikit-react-core";
import useAddEditColumnModel from "./useAddEditColumnModel";
import { Fail } from "@hitachivantara/uikit-react-icons";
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
    control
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
            render={({ field }) => (
              <HvInput
                {...field}
                className={classes.name_Style}
                type="text"
                label={t("Name")}
                placeholder={t("EnterColumnName")}
                inputProps={{ autoComplete: "off" }}
              />
            )}
          />{" "}
          <div>
            {formErrors?.name?.message ? (
              <HvEmptyState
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
          <HvTextArea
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
        <HvButton
          id="Create-new-version-btn"
          onClick={() => {
            onCreateClickHandler();
          }}
        >
          {t("Create")}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};

export default React.memo(AddEditColumnModel);