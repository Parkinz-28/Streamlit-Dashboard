import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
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
  HvAvatar,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { Controller } from "react-hook-form";
import { Add } from "@hitachivantara/uikit-react-icons";
import { TagsView, SnackBarView } from "../../../../../components";
import useCreateNewProject from "./useCreateNewProject";
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";
import ConfirmationDialogView from "../../../../../components/confirmationDialog/ConfimationDialogView";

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
  addStationBtn: {
    alignSelf: 'flex-start',
    margin: '0 0 0 15px'
  },
  projectLabelIcon: {
    paddingLeft: 10
  },
  addButton: {
    padding: '5px 0 0 14px'
  },
  dialogHeaderBorder: {
    borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
    paddingBottom: 12,
    "&.HvDialogContent-root": {
        paddingTop: 9
    }
  },
  dialogBorder: {
    borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
    padding: 15,
    marginTop: 20,
  },
  hyphenStyling: {
    "&.HvTypography-normalText": {
      fontSize: '20px',
      paddingBottom: '4px',
      color:theme.hv.palette.atmosphere.atmo1
    }
  }
}));

function CreateNewProject(props) {
  const {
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
    handleCancelDialog,
    stations,
    addStation,
    name,
    setName,
    selectedCountry,
    countryList,
    setIsDirty,
    openConfirmationDialog,
    setConfirmationDialog,
  } = useCreateNewProject(props);
  const { t } = useTranslation();
  const styling = useStyles();
const appStyles = defaultAppStyles();

  const displayStation = () => {
   return stations.map((element,index) => (

       <HvGrid container spacing={2} key={"stationName" + [index]}>
        <HvGrid item md={6}>
            
        <Controller name={"stationName" + [index]} control={control}  render={({ field: { name } }) => 
        ( 
           <HvInput id={"stationName"+[index]} name={name} label={"stationName" + [index] === 'stationName0' ?  t("StationName") : null} disableClear 
              className={appStyles.inputDefaultStyle}
              status={parseStatus(name)}
              statusMessage={parseStatusMessage(name)}
              placeholder={t("TextAreaPlaceHolder")}
              onBlur={(evt, value) =>{
                setValue(name, value, { shouldValidate: true })
                setName(value)
                setIsDirty(true)
              }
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
            height={200}
            name={name}
            label={"stationCountry" + [index] === 'stationCountry0' ? t("StationCountry") : null}
            id={"stationCountry" + [index]}
            values={countryList} 
            onChange={(selection) =>
              {
                const value = selection?.label
                setValue(name, value, {shouldValidate: true})
                setIsDirty(true)
              }
            }
            status={parseStatus(name)}
            showSearch
            statusMessage={parseStatusMessage(name)}
            placeholder={t("DropdownDescriptionPlaceholder")}
          />
            )}
          />
        </HvGrid>
      </HvGrid>
    ))
  }

  return (
    <>
      <HvDialog
        disableBackdropClick
        id="projectDialog"
        open={props.open}
        onClose={handleCancelDialog}
        firstFocusable="projectName"
        className={styling.dialogPopUp}
      >
        <form onSubmit={handleSubmit(onSubmit)} mode="onBlur">
            <HvDialogTitle  id="projectDialogTitle" className={styling.projectLabelIcon} customIcon={<HvAvatar size="XS"><HvTypography className={styling.hyphenStyling}>--</HvTypography></HvAvatar>}>{t("projectLabel")}</HvDialogTitle>
          <HvDialogContent  id="projectDialogContent">{t("CreateProjectInstruction")}</HvDialogContent>
          <div className={styling.dialogHeaderBorder}></div>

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
                      label={t("Title")}
                      disableClear
                      className={appStyles.inputDefaultStyle}
                      placeholder={t("DescriptionAreaPlaceHolder")}
                      status={parseStatus(name)}
                      statusMessage={parseStatusMessage(name)}
                      onBlur={(evt, value) =>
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
                      label={t("ShortTitle")}
                      disableClear
                      className={appStyles.inputDefaultStyle}
                      placeholder={t("DescriptionAreaPlaceHolder")}
                      status={parseStatus(name)}
                      statusMessage={parseStatusMessage(name)}
                      onBlur={(evt, value) =>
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
          <HvDialogTitle className={styling.dialogBorder}>{t("StationSettings")}</HvDialogTitle>
          <div className={styling.stationSettings}>{displayStation()}</div>
          <HvButton
            id="AddStation"
            category="ghost"
            startIcon={<Add />}
            className={styling.addStationBtn}
            onClick={()=>{addStation(name,selectedCountry)}}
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
      {openConfirmationDialog && <ConfirmationDialogView handleCreateStudyDialog={props.handleCreateProjectDialog} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} />}
      <SnackBarView
				openSnack={openSnack}
				handleSnackClose={handleSnackClose}
				snackMessage={snackMessage}
				variant={variant}
			/>
    </>
  );
}

export default CreateNewProject;
