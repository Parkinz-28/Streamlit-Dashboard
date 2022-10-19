import React, { Fragment, useState } from "react";
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import useProjectManagement from "../../../useProjectManagement";
import {
  HvButton,
  HvContainer,
  HvGrid,
  HvInput,
  HvMultiButton,
  HvTypography,
  HvDialog,
  HvDialogActions,
  HvDialogTitle,
  HvDialogContent,
  HvLabel,
  HvDropdown,
  HvSnackbar
} from "@hitachivantara/uikit-react-core";
import { Controller } from "react-hook-form";
import { Cards, Filters, List, Add } from "@hitachivantara/uikit-react-icons";
import TagsView from "../../../../../components/tags/TagsView";
import ShortNameIconView from "../../../../../components/shortNameIcon/ShortNameIconView";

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
    snackMessageLabel,
    snackOpen,
    handleSnackClose
  } = useProjectManagement(props);
  const { t } = useTranslation();
  const styling = useStyles();
  const [listOfTags, setListOfTags] = useState([]);
  const [show, setShow] = useState(false);

  const onAddTag = (tag) => {
    listOfTags.push(tag);
  };

  const onDeleteTag = (tagName) => {
    setListOfTags(
      listOfTags.filter((item) => {
        return item.tagName !== tagName;
      })
    );
  };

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

  const setShowStations = () => {
    setShow(true);
  };

  return (
    <>
      <HvDialog
        disableBackdropClick
        id="test"
        open={props.open}
        onClose={() => setOpen(false)}
        firstFocusable="test-close"
        className={styling.dialogPopUp}
      >
        <form onSubmit={handleSubmit(onSubmit)} mode="onBlur">
          <div className={styling.projectLabel}>
            {/* <ShortNameIconView /> */}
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
                      name={name}
                      label={t("Name")}
                      inputProps={{ maxLength: 50 }}
                      disableClear
                      className={styling.inputField}
                      placeholder="Enter text"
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
                  name="shortName"
                  control={control}
                  render={({ field: { name } }) => (
                    <HvInput
                      name={name}
                      label={t("ShortName")}
                      inputProps={{ maxLength: 4 }}
                      disableClear
                      className={styling.inputField}
                      placeholder="Enter text"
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

          <HvLabel className={styling.tagText} id="base" label={t("Tags")} />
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
            onClick={setShowStations}
            category="ghost"
            startIcon={<Add />}
            className={styling.addStationBtn}
          >
            {t("AddStation")}
          </HvButton>
          <HvDialogActions>
            <HvButton
              id="cancel"
              category="ghost"
              onClick={props.cancelProject}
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
        open={snackOpen}
        variant={variant}
        showIcon
        label={snackMessageLabel}
        onClose={handleSnackClose}
      ></HvSnackbar>
    </>
  );
}

export default CreateNewProject;
