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
  HvSnackbar,
} from "@hitachivantara/uikit-react-core";
import { Level2Alt } from "@hitachivantara/uikit-react-icons";
import { Controller } from "react-hook-form";
import { Add } from "@hitachivantara/uikit-react-icons";
import { TagsView } from "../../../../../components";
import ShortNameIconView from "../../../../../components/shortNameIcon/ShortNameIconView";
import useCreateNewProject from "./useCreateNewProject";
import { useState } from "react";
import { SNACKBAR_AUTO_HIDE_DURATION, SNACKBAR_TRANSITION_DURATION } from "../../../../../core/constants";
import { useEffect } from "react";
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";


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
    overflow: 'auto'
  },
  stationSettings: {
    margin: "0 15px 0px 15px",
  },
  tagText: {
    margin: "0 0 0 15px",
  },
  projectLabel: {
    paddingLeft: '5px',
    "& .HvDialogTitle-textWithIcon": {
        marginLeft: 'initial'
    }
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
    handleCancelDialog,
    stations,
    addStation,
    countryData,
    setListOfStation,
    handleCountryDropdownValue

  } = useCreateNewProject(props);
  const { t } = useTranslation();
  const styling = useStyles();
const appStyles = defaultAppStyles();
const result = []
const listOfCountries = countryData.data?.country.map(data => data.country_name)
listOfCountries?.forEach((prop, index) => result[index] = {label: prop})
const countryResult = {}

  const displayStation = () => {
   return stations.map((element,index) => (

       <HvGrid container spacing={2} key={"stationName" + [index]}>
        <HvGrid item md={6}>
            
        <Controller name={"stationName" + [index]} control={control}  render={({ field: { name } }) => 
        ( 
            <HvInput name={name} label={t("StationName")} disableClear 
            className={appStyles.inputDefaultStyle}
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
            <Controller name={"stationCountry" + [index]} control={control} render={({ field: { name } }) => 
            (
            <HvDropdown
            name={name}
            label={t("StationCountry")}
            id="dropdown"
            values={result}
            onChange={(selection) =>
              {
                const value = selection.label
                console.log('value', value)
                console.log('station index', stations[index])
                // stations[index].stationCountry = selection.label
                // setListOfStation([...stations])
                // const list = [...stations]
                // setListOfStation(countryResult.push(stations))
                // list[index]=value
                // console.log('name', name)
                setValue(name, value, {shouldValidate: false})
                // handleCountryDropdownValue(stations)
              }
            }
            status={parseStatus(name)}
            showSearch
            statusMessage={parseStatusMessage(name)}
          />
            )}
          />
        </HvGrid>
      </HvGrid>
    ))
  }
// console.log('fields', fields)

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
            <HvDialogTitle className={styling.projectLabel} customIcon={<Level2Alt iconSize="S" />}>{t("projectLabel")}</HvDialogTitle>
          <HvDialogContent>{t("ProjectDisclaimer")}</HvDialogContent>

          <div className={styling.nameInputs}>
            <HvGrid container spacing={2}>
              <HvGrid item md={9}>
                <Controller
                  name="name"
                  control={control}
                  render={({ field: { name } }) => (
                    <HvInput
                      id="projectName"
                      minCharQuantity={3}
                      name={name}
                      label={t("Name")}
                      inputProps={{ maxLength: 50 }}
                      disableClear
                      className={appStyles.inputDefaultStyle}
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
                      className={appStyles.inputDefaultStyle}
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
            onClick={addStation}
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
