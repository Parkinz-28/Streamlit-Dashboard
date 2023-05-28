import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import useNewMemberDialog from "./useNewMemberDialog";
import { useTheme } from "styled-components";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvTagsInput,
  HvTypography,
  HvDialogActions,
  HvButton,
  HvPanel,
  HvSelectionList,
  HvListItem,
} from "@hitachivantara/uikit-react-core";
import { defaultAppStyles } from "../../../core/themes/defaultAppStyles";
import Divider from "@mui/material/Divider";
import { Controller } from "react-hook-form";

function NewMemberDialog(props) {
  const {
    userResults,
    control,
    filterValue,
    tempFilterValue,
    handleSubmit,
    handleSearch,
    handleCancelDialog,
    filteredList,
    onSubmit,
    parseStatus,
    parseStatusMessage,
    setValue,
    handleSelectionChange,
  } = useNewMemberDialog(props);
  const useStyles = makeStyles((theme) => ({
    tagsInput: {
      display: "block",
      height: "35px",
    },
    dialogPopUp: {
      overflow: "hidden",
      "& .HvDialog-paper": {
        width: "600px",
        maxHeight: "100%",
      },
    },
    dialogContainer: {
      minHeight: "100px",
      maxHeight: "calc(100vh - 220px)",
      height: "100%",
    },
    diveder: {
      borderTop: `2px solid ${theme.hv.palette.atmosphere.atmo2}`,
      borderColor: theme.hv.palette.atmosphere.atmo2,
      margin: "0 20px 20px",
    },
    emailTitle: {
      fontWeight: "600",
      paddingBottom: "15px",
    },
    dialogAction: {
      margin: "0 20px",
      padding: "20px 0",
    },
    suggestionsContainer: {
      display: "none",
    },
    panelRoot: {
      padding: "10px 1px 0",
      maxHeight: "120px",
      minHeight: "50px",
      overflow: "auto",
      position: "absolute",
      width: "560px",
      zIndex: "9",
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    selectionListRoot: {
      width: "100%",
      "& .HvSelectionList-listbox": {
        paddingBottom: "0",
      },
    },
    dialogContentScroller: {
      height: "110px",
    },
  }));

  const classes = useStyles();
  const { t } = useTranslation();
  const appStyles = defaultAppStyles();

  return (
    <>
      <HvDialog
        disableBackdropClick
        id="newMemberDialog"
        open={props.open}
        className={classes.dialogPopUp}
        onClose={handleCancelDialog}
      >
        <HvDialogTitle id={t("NewMember")}>{t("NewMember")}</HvDialogTitle>
        <Divider className={classes.diveder}></Divider>
        <form
          onSubmit={handleSubmit(onSubmit)}
          mode="onBlur"
          autoComplete="off"
        >
          <HvDialogContent className={classes.dialogContentScroller}>
            <HvTypography id={t("AddTagButton")} className={classes.emailTitle}>
              {t("AddTagButton")}
            </HvTypography>
            <Controller
              name="mail"
              control={control}
              render={({ field: { name } }) => (
                <HvTagsInput
                  className={classes.tagsInput}
                  autoComplete="off"
                  id="mailInput"
                  onChange={handleSearch}
                  onDelete={() => {
                    setValue("mail", null);
                    filteredList(tempFilterValue);
                  }}
                  required="true"
                  placeholder={t("AddMemberError")}
                  classes={{
                    suggestionsContainer: classes.suggestionsContainer,
                  }}
                  status={parseStatus(name)}
                  statusMessage={parseStatusMessage(name)}
                  suggestionListCallback={filteredList}
                  value={filterValue}
                />
              )}
            />
            {userResults && userResults.length > 0 && (
              <HvPanel classes={{ root: classes.panelRoot }}>
                <HvSelectionList
                  classes={{ root: classes.selectionListRoot }}
                  id="selectionList"
                  onChange={handleSelectionChange}
                >
                  {userResults?.map((item, i) => (
                    <HvListItem key={i} value={item}>
                      {item.displayName} ({item.mail})
                    </HvListItem>
                  ))}
                </HvSelectionList>
              </HvPanel>
            )}
          </HvDialogContent>
          <HvDialogActions className={classes.dialogAction}>
            <HvButton id="cancel" category="ghost" onClick={handleCancelDialog}>
              {t("Cancel")}
            </HvButton>
            <HvButton id="addMember" category="primary" type="submit">
              {t("AddMember")}
            </HvButton>
          </HvDialogActions>
        </form>
      </HvDialog>
    </>
  );
}

export default NewMemberDialog;
