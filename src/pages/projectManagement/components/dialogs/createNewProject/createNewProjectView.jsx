import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import {
  HvButton,
  HvGrid,
  HvInput,
  HvDialog,
  HvDialogActions,
  HvDialogTitle,
  HvDialogContent,
  HvLabel,
  HvDropdown,
  HvSnackbar
} from "@hitachivantara/uikit-react-core";
import { Controller } from "react-hook-form";
import { Add } from "@hitachivantara/uikit-react-icons";
import { TagsView } from "../../../../../components";
import ShortNameIconView from "../../../../../components/shortNameIcon/ShortNameIconView";
import useCreateNewProject from "./useCreateNewProject";
import { useState } from "react";
import { SNACKBAR_AUTO_HIDE_DURATION, SNACKBAR_TRANSITION_DURATION } from "../../../../../core/constants";


const useStyles = makeStyles((theme) => ({
  rightBase: { display: "flex", justifyContent: "flex-end" },
  topPadding: { padding: "1% 1%" },
  buttonMargin: { marginRight: "2.5%" },
  inputField: {
    "& .HvBaseInput-inputRoot": {
      border: `2px solid ${theme.hv.palette.atmosphere.atmo7}`,
    },
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
  },
  dialogPopUp: {
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "100%",
    },
  },
  nameInputs: {
    margin: "0 15px 0px 15px",
  },
  stationSettings: {
    margin: "0 15px 0px 15px",
  },
  tagText: {
    margin: "0 0 0 15px",
  },
  projectLabel: {
    display: "flex",
  },
  addStationBtn: {
    alignSelf: 'flex-start',
    margin: '0 0 0 15px'
  },
  addButton: {
    padding: '0 0 0 15px'
  }
}));

function CreateNewProject(props) {
  const {
    setOpen,
    onSubmit,
    setValue,
    control,
    parseStatusMessage,
    parseStatus,
    handleSubmit,
    variant,
    snackMessage,
    openSnack,
    handleSnackClose,
    listOfTags,
    onAddTag,
    onDeleteTag,
    handleCloseProjectDialog,
    handleCancelDialog
  } = useCreateNewProject(props);
  const { t } = useTranslation();
  const styling = useStyles();

  //   const [listOfStation, setListOfStation] = useState[{stationName: '', stationCountry: []}]

  const displayStation = () => {
    return (
      <HvGrid container>
        <HvGrid item md={6}>

          <Controller
            name="stationName"
            control={control}
            render={({ field: { name } }) => (
              <HvInput
                name={name}
                label={t("StationName")}
                inputProps={{ maxLength: 30 }}
                disableClear
                className={styling.inputField}
                status={parseStatus(name)}
                statusMessage={parseStatusMessage(name)}
                onChange={(evt, value) =>
                  setValue(name, value, { shouldValidate: true })
                }
              />
            )}
          />
          <br />
        </HvGrid>

        <HvGrid item md={6}>
          <HvDropdown
            required
            label={t("StationCountry")}
            id="dropdown"
            onChange={(item) => console.log("country", item)}
            values={[
              { id: "id-1", label: "Sweden", selected: true },
              { id: "id-2", label: "USA" },
              { id: "id-3", label: "India" },
              { id: "id-4", label: "Germany" },
            ]}
          />
        </HvGrid>
      </HvGrid>
    );
  };

  //   const addStation = () => {

  //         listOfStation.map((element, index) => (
  //             displayStation()
  //         ))

  //     listOfStation.push()
  //   }

  return (
    <>
      <HvDialog
        disableBackdropClick
        id="projectDialog"
        open={props.open}
        onClose={handleCloseProjectDialog}
        firstFocusable="test-close"
        className={styling.dialogPopUp}
      >
        <form onSubmit={handleSubmit(onSubmit)} mode="onBlur">
          <div className={styling.projectLabel}>
            <ShortNameIconView iconType="Light" />
            <HvDialogTitle>{t("projectLabel")}</HvDialogTitle>
          </div>
          <HvDialogContent>{t("ProjectDisclaimer")}</HvDialogContent>

          <div className={styling.nameInputs}>
            <HvGrid container spacing={6}>
              <HvGrid item md={9}>
                <Controller
                  name="name"
                  control={control}
                  render={({ field: { name } }) => (
                    <HvInput
                      id="projectName"
                      name={name}
                      label={t("Name")}
                      inputProps={{ maxLength: 50 }}
                      disableClear
                      className={styling.inputField}
                      placeholder={t("TextAreaPlaceHolder")}
                      status={parseStatus(name)}
                      statusMessage={parseStatusMessage(name)}
                      onChange={(evt, value) =>
                        setValue(name, value, { shouldValidate: true })
                      }
                    />
                  )}
                />
                <br />
              </HvGrid>

              <HvGrid item md={3}>
                <Controller
                  id="projectShortName"
                  name="shortName"
                  control={control}
                  render={({ field: { name } }) => (
                    <HvInput
                      name={name}
                      label={t("ShortName")}
                      inputProps={{ maxLength: 4 }}
                      disableClear
                      className={styling.inputField}
                      placeholder={t("TextAreaPlaceHolder")}
                      status={parseStatus(name)}
                      statusMessage={parseStatusMessage(name)}
                      onChange={(evt, value) =>
                        setValue(name, value, { shouldValidate: true })
                      }
                    />
                  )}
                />
                <br />
              </HvGrid>
            </HvGrid>
          </div>

          <HvLabel className={styling.tagText} id="projectDialogBase" label={t("Tags")} />
          <div className={styling.addButton}>
            <TagsView
              listOfTags={listOfTags}
              onAddTagCallback={onAddTag}
              onDeleteTagCallback={onDeleteTag}
            />
          </div>

          <HvDialogTitle>{t("StationSettings")}</HvDialogTitle>
          <div className={styling.stationSettings}>{displayStation()}</div>
          <HvButton
            category="ghost"
            startIcon={<Add />}
            className={styling.addStationBtn}
          // onClick={addStation}
          >
            {t("AddStation")}
          </HvButton>
          <HvDialogActions>
            <HvButton
              id="cancel"
              category="ghost"
              onClick={handleCancelDialog}
            >
              {t("Cancel")}
            </HvButton>
            <HvButton id="apply" category="primary" type="submit">
              {t("CreateProject")}
            </HvButton>
          </HvDialogActions>
        </form>
      </HvDialog>
      <HvSnackbar
        open={openSnack}
        variant={variant}
        showIcon
        label={snackMessage}
        onClose={handleSnackClose}
        transitionDuration={SNACKBAR_TRANSITION_DURATION}
        autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION}
        offset={0}
      />
    </>
  );
}

export default CreateNewProject;
