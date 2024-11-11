import React from "react";
import { useTranslation } from "react-i18next";
import {
  HvGrid,
  HvDialog,
  HvDialogActions,
  HvDialogTitle,
  HvDialogContent,
  HvLabel,
  HvTypography,
  HvPanel,
  HvTooltip,
  HvButton,
  HvLoading,
  HvInput,
  HvSwitch,
  HvDropdown,
  HvCheckBox,
  theme
} from "@hitachivantara/uikit-react-core";
import { Controller } from "react-hook-form";
import { Edit, Fail, Add, CloseXS, Tool } from "@hitachivantara/uikit-react-icons";
import { Info } from "@hitachivantara/uikit-react-icons";
import { TagsView } from "@components";
import useCreateNewProject from "./useCreateNewProject";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { SHOW_TAGS } from "@core/config";
import PropTypes from "prop-types";
import { STATION_NAME_SCHEMA, STATION_ENVIRONMENT_SCHEMA, STATION_CONFIGURATION_SCHEMA, STATION_ENVIRONMENT_ZERO, STATION_CONFIGURATION_ZERO, STUDY, PENDING_APPROVAL, PRIVATE, PUBLIC, DEFAULT } from "@core/constants";
import { ICONS } from "@assets/icons/icons";
import { AccessData } from "@core/controlAccessIds";

import ApproveReject from "@components/approveReject/ApproveReject";
import RequestBanner from "@components/requestBanner/RequestBanner";
import { css } from "@emotion/css";
 
const styles = {
  rightBase: css({ display: "flex", justifyContent: "flex-end" }),
  topPadding: css({ padding: "1% 1%" }),
  buttonMargin: css({ marginRight: "2.5%" }),
  inputField: css({
    "& .HvBaseInput-inputRoot": {
      border: `2px solid ${theme.colors.atmo2}`,
    },
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
  }),
  dialogPopUp: css({
    "& .HvDialog-paper": {
      maxWidth: "800px",
      maxHeight: "800px",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
    },
  }),
  nameInputs: css({
    margin: "0 15px 0px 15px",
    maxHeight: "100px",
  }),
  stationSettings: css({
    padding: "8px 16px 0px 16px",
  }),
  tagText: css({
    margin: "0 0 0 15px",
  }),
  addStationBtn: css({
    alignSelf: "flex-start",
    margin: "0 0 15px 15px",
  }),
  addButton: css({
    padding: "5px 0 0 14px",
  }),
  dialogHeaderBorder: css({
    borderTop: `3px solid ${theme.colors.atmo2}`,
    paddingBottom: 12,
    "&.HvDialogContent-root": {
      paddingTop: 9,
    },
  }),
  dialogBorder: css({
    padding: 15,
    marginTop: -8,
  }),
  dialogStudiesBorder: css({
    padding: 15,
  }),
  studiesStyle: css({
    paddingLeft: 16,
  }),
  hyphenStyling: css({
    "&.HvTypography-body": {
      fontSize: "20px",
      paddingBottom: "4px",
      color: theme.colors.atmo1,
    },
  }),
  dialogTextStyle: css({
    fontWeight: "1000 !important",
  }),
  dialogInfoStyle: css({
    fontStyle: "italic  !important",
    fontSize: "9px",
    fontWeight: "700 !important",
  }),
  infoGridStyle: css({
    display: "flex",
  }),
  infoIconStyle: css({
    marginLeft: "-7px !important",
  }),
  panelStyle: css({
    minWidth: "200px",
    padding: "0px !important",
    overflowY: "hidden",
  }),
  textWrapper: css({
    marginTop: "6px",
  }),
  contentScrollStyle: css({
    "@media (min-height: 600px)": {
      maxHeight: "calc(370px - ((533px - 100vh) / 2))",
    },
    "@media (min-height: 1000px)": {
      maxHeight: "calc(370px - ((533px - 90vh) / 2))",
    },
    "@media (min-height: 1200px)": {
      maxHeight: "calc(370px - ((600px - 80vh) / 2))",
    },
    "@media (min-height: 1400px)": {
      maxHeight: "calc(370px - ((600px - 90vh) / 2))",
    },
    "@media (max-height: 599px)": {
      maxHeight: "calc(380px - ((650px - 100vh) / 2))",
    },
    "@media (max-height: 502px)": {
      maxHeight: "calc(380px - ((750px - 100vh) / 2))",
    },
    "@media (max-height: 399px)": {
      maxHeight: "calc(330px - ((850px - 100vh) / 2))",
    },
    overflowY: "auto",
    overflowX: "hidden",
    padding: 0,
  }),
  errorStyle: css({
    marginLeft: "10px",
    display: "flex",
    alignItems: "center",
    padding: "0px",
    marginBottom: "10px",
    "& .HvTypography-body": {
      color: theme.colors.brand,
    },
    "& .color0": {
      fill: theme.colors.brand,
    },
  }),
  parentGridStyle: css({
    maxHeight: "95%",
    display: "flex",
    gap: "8px",
    paddingTop: "8px !important",
  }),
  parentGridStyle1: css({
    maxHeight: "95%",
    display: "flex",
    gap: "8px",
    paddingTop: "20px !important",
  }),
  stationGridStyle: css({
    width: "169px",
    "& .HvWarningText-root": {
      margin: "0px 0px 15px 0px",
    },
  }),
  configurationStyle: css({
    width: "169px",
    marginLeft: "1px",
    marginRight: "1px",
    "& .HvListItem-root.HvListItem-condensed": {
      padding: "0px !important",
    },
  }),
  dropDownEnvEditStyle: css({
    minWidth: "169px",
    "& .HvBaseDropdown-anchor": {
      cursor: "not-allowed",
    },
  }),
  configurationEditStyle: css({
    width: "169px",
    marginLeft: "1px",
    marginRight: "1px",
    "& .HvBaseDropdown-anchor": {
      cursor: "not-allowed",
    },
    "& .HvWarningText-root": {
      margin: "0px 1px 15px 1px",
    },
  }),
  removeStationButtonStyle: css({
    marginTop: "2px",
  }),
  inputDefaultStyle: css({
    width: "169px",
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
    "& .HvBaseInput-inputRoot": {
      height: "32px",
      border: `1px solid ${theme.colors.atmo4}`,
      "&:hover": {
        border: `1px solid ${theme.colors.base2}`,
      },
    },
    "& .HvBaseInput-input": {
      height: "18px",
    },
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
    },
    "& .HvBaseInput-invalid": {
      "& .HvBaseInput-inputRoot": {
        border: `1px solid ${theme.colors.negative}`,
        "&:hover": {
          border: `1px solid ${theme.colors.negative}`,
        },
      },
    },
    "& .HvWarningText-root": {
      margin: "auto",
    },
  }),
  checkBox: css({
    border: "1px solid rgba(65,65,65,0.12)",
    borderRadius: 4,
    margin: "0px 8px 8px 0px",
    "& .HvCheckBox-label": {
      fontWeight: 600,
    },
  }),
  avatarIcon: css({
    opacity: 1,
    pointerEvents: 1,
  }),
  avatarTextStyles: css({
    color: theme.colors.atmo1,
  }),
  avatarPosition: css({
    paddingTop: "14px",
  }),
  shortNameDisplay: css({
    display: "flex",
    justifyContent: "center",
  }),
  shortNameStation1: css({
    padding: "9px 3px 0 0",
    maxWidth: "16px",
  }),
  shortNameStation: css({
    "&:first-child": {
      padding: "30px 3px 0 0",
      maxWidth: "16px",
    },
  }),
  shortNameStation1IncreasePadding: css({
    padding: "11px 3px 0 0",
    maxWidth: "16px",
  }),
  shortNameStationDecreasePadding: css({
    "&:first-child": {
      padding: "28px 3px 0 0",
      maxWidth: "16px",
    },
  }),
  toggleStyle: css({
    marginTop: -2,
    marginLeft: 15,
    display: "flex",
    gap: 10,
    alignItems: "center",
    flexDirection: "row-reverse",
    justifyContent: "left",
  }),
  toggleLable: css({
    marginBottom: 0,
    fontSize: 12,
    fontWeight: 400,
  }),
  textFontStyle: css({
    marginLeft: 15,
    fontSize: 10,
    fontWeight: 400,
  }),
  viewOnly: css({
    display: "flex",
    flexDirection: "column",
    gap: 11,
  }),
  stationModifyMsg: css({
    margin: "-7px 0px 7px 15px",
  }),
  disabledDropDown: css({
    "& .HvDropdown-arrow": {
      display: "none",
    },
  }),
  dropDownList: css({
    "& .HvDropdownList-listContainer": {
      padding: 10,
    },
    "& .HvListItem-gutters": {
      padding: 0,
    },
  }),
  emptyDiv: css({
    height: 84,
  }),
  disabledCheckBox: css({
    border: "1px solid rgba(65,65,65,0.12)",
    borderRadius: 4,
    margin: "0px 8px 8px 0px",
    cursor: "not-allowed",
    "& .HvCheckBox-label": {
      fontWeight: 600,
      color: theme.colors.secondary,
    },
  }),
  settingWarningStyle: css({
    gap: 10,
    display: "flex",
    padding: "10px 16px",
    backgroundColor: theme.colors.warning_20,
  }),
  shortNameInput: css({
    paddingLeft: "8px !important",
  }),
};
 
function CreateNewProject(props) {
  const {
    onSubmit,
    setValue,
    control,
    parseStatusMessage,
    parseStatus,
    handleSubmit,
    listOfTags,
    onAddTag,
    onDeleteTag,
    handleCancelDialog,
    stations,
    addStation,
    countryList,
    environmentList,
    configurationList,
    setIsDirty,
    removeStation,
    addStationName,
    addStationCountry,
    addStationEnvironment,
    addStationConfiguration,
    stationCount,
    studyData,
    studySelectionCheck,
    studyCount,
    handleStationCheck,
    onKeyDownInput,
    handlePublicSwitch,
    isPublicProject,
    checkProjectConfigClicked,
    isConfigChange,
    isProjectNotArchived,
    isNewProject,
    approveRequest,
    setApproveReject,
    approveReject,
    isStandardApproved,
    isAdminOrSuper,
    isAdministrator,
    loading,
    setToggle,
    getControlPermissionWithoutContextOutdated,
    setIsRequestApprove,
    isApprovalRequest
  } = useCreateNewProject(props);

  const { t } = useTranslation();
  const styling = styles;
  const appStyles = defaultAppStyles;
  const isPendingApproval = props?.selectedProjectData?.project_visibility_request_status === PENDING_APPROVAL;
 
  let projectNameData = AccessData.newProjectName.accessId;
  let projectShortNameData = AccessData.newProjectShortName.accessId;
  let removeStationData = AccessData.removeStation.accessId;
  let addStationData = AccessData.addStation.accessId;
  let projectPublicTemplateSwitchData = AccessData.newProjectPublicTemplateSwitch.accessId;
  let hasAccessPermissionProjectNameData = getControlPermissionWithoutContextOutdated(projectNameData);
  let hasAccessPermissionProjectShortNameData = getControlPermissionWithoutContextOutdated(projectShortNameData);
  let hasAccessPermissionStationNameData = getControlPermissionWithoutContextOutdated(AccessData.stationName.accessId);
  let hasAccessPermissionStationCountryData = getControlPermissionWithoutContextOutdated(AccessData.stationCountry.accessId);
  let hasAccessPermissionStationConfigData = getControlPermissionWithoutContextOutdated(AccessData.stationConfiguration.accessId);
  let hasAccessPermissionStationEnvData = getControlPermissionWithoutContextOutdated(AccessData.newStationEnvironment.accessId);
  let hasAccessPermissionRemoveStationData = getControlPermissionWithoutContextOutdated(removeStationData);
  let hasAccessPermissionAddStationData = getControlPermissionWithoutContextOutdated(addStationData);
  let hasAccessPermissionProjectPublicSwitchData = getControlPermissionWithoutContextOutdated(projectPublicTemplateSwitchData);
  let hasAccessPermissionProjectStudiesData = getControlPermissionWithoutContextOutdated(AccessData.newProjectName.accessId);
  
  if (!isNewProject ) {
    projectNameData = AccessData.editProjectName.accessId;
    projectShortNameData = AccessData.editProjectShortName.accessId;
    removeStationData = AccessData.editRemoveStation.accessId;
    addStationData = AccessData.editAddStation.accessId;
    projectPublicTemplateSwitchData = AccessData.editProjectPublicTemplateSwitch.accessId;
    hasAccessPermissionProjectNameData = getControlPermissionWithoutContextOutdated(projectNameData);
    hasAccessPermissionProjectShortNameData = getControlPermissionWithoutContextOutdated(projectShortNameData);
    hasAccessPermissionStationNameData = getControlPermissionWithoutContextOutdated(AccessData.editStationName.accessId);
    hasAccessPermissionStationCountryData = getControlPermissionWithoutContextOutdated(AccessData.editStationCountry.accessId);
    hasAccessPermissionStationConfigData = getControlPermissionWithoutContextOutdated(AccessData.editStationConfiguration.accessId);
    hasAccessPermissionStationEnvData = getControlPermissionWithoutContextOutdated(AccessData.editStationEnvironment.accessId);
    hasAccessPermissionRemoveStationData = getControlPermissionWithoutContextOutdated(removeStationData);
    hasAccessPermissionAddStationData = getControlPermissionWithoutContextOutdated(addStationData);
    hasAccessPermissionProjectPublicSwitchData = getControlPermissionWithoutContextOutdated(projectPublicTemplateSwitchData);
    hasAccessPermissionProjectStudiesData = getControlPermissionWithoutContextOutdated(AccessData.editProjectName.accessId);
  }
  const hasActionsAccess = isProjectNotArchived && (hasAccessPermissionAddStationData || (isPendingApproval && isAdministrator));

  const projectBannerMsg = `${t("ProjectRequestMsg")} ${!isPublicProject ? PRIVATE.toLowerCase() : PUBLIC.toLowerCase()}.`
  
  let editStudyData = studyData?.map((study, index) => {
    const itemId = !isNewProject ? study?.study_id : "";
    return (
      <Controller
        name={""}
        control={control}
        key={STUDY + [index]}
        render={({ field: { name } }) => (
          <HvCheckBox
            andAccess={props?.selectedProjectData?.selected_studies.includes(itemId)}
            id={itemId !== "" ? itemId : index}
            className= {props?.selectedProjectData?.selected_studies.includes(itemId) ? styling.disabledCheckBox : styling.checkBox}
            label={study.name}
            disabled= {!(hasAccessPermissionProjectStudiesData && !props?.selectedProjectData?.selected_studies.includes(itemId))}
            defaultChecked={!isNewProject ? props?.selectedProjectData?.selected_studies.includes(itemId) : study?.checked}
            onChange={(e) => {
              studySelectionCheck(e, study?.name, study?.study_id);
              setIsDirty(true);
            }}
          />
        )}
      ></Controller>
    );
  });

  const renderInputReadOnly = (title, value) => {
    return (
      <div className={styling.viewOnly}>
        <HvTypography variant="label">{title}</HvTypography>
        <HvTypography> {value} </HvTypography>
      </div>
    );
  };

  const createProjectLabel = () =>{
    return (
      isNewProject ? t("CreateProject") : t("Done")
    );
  }

  const renderStationName = (element, index, name) => {
    const stationNameLabel =  STATION_NAME_SCHEMA + [index] === "stationName0"
    ? t("StationName")
    : null;

    return hasAccessPermissionStationNameData ?
      (
        <HvInput
          id={STATION_NAME_SCHEMA + [index]}
          name={name}
          label={stationNameLabel}
          disableClear
          className={styling.inputDefaultStyle}
          status={parseStatus(name)}
          inputProps={{ autoComplete: "off" }}
          statusMessage={parseStatusMessage(name)}
          value={element?.stationName}
          onChange={(evt) => {
            addStationName(evt, index);
          }}
          placeholder={t("DescriptionAreaPlaceHolder")}
          onBlur={(_, value) => {
            setValue(name, value, { shouldValidate: true });
          }}
        />
      ) : renderInputReadOnly(stationNameLabel, element?.stationName)
  };

  const getClassName = (index, hasActionsAccess, styling) => {
    if (index === 0) {
      return hasActionsAccess ? styling.shortNameStation : styling.shortNameStationDecreasePadding;
    } else {
      return hasActionsAccess ? styling.shortNameStation1 : styling.shortNameStation1IncreasePadding;
    }
  };

  const displayStation = () => {
    return stations.map((element, index) => {
      const dropDownStationEnvironment =  STATION_ENVIRONMENT_SCHEMA + [index] === STATION_ENVIRONMENT_ZERO ? t("StationEnvironment") : null;
      const stationConfigurationName = STATION_CONFIGURATION_SCHEMA + [index] === STATION_CONFIGURATION_ZERO ? t("StationConfiguration") : null;
      const stationCountryLabel = "stationCountry" + [index] === "stationCountry0"
        ? t("StationCountry")
        : null;
      const selectedCountryName = props?.selectedProjectData?.project_stations[index]?.country_name;

      return (
        <HvGrid container spacing={2} key={STATION_NAME_SCHEMA + [index]}>
          <HvGrid
            item
            md={12}
            className={
              index === 0 ? styling.parentGridStyle1 : styling.parentGridStyle
            }
          >
           <HvGrid
                item
                className={getClassName(index, hasActionsAccess, styling)}
              >
                S{`${[index + 1]}`}
              </HvGrid>
            <HvGrid item md={3}>
                <Controller
                  name={"stationCountry" + [index]}
                  control={control}
                  render={({ field: { name } }) => (
                    <HvTooltip
                      title={
                        element?.stationCountry?.length !== 0 ? (
                          <HvTypography>
                            {Array.isArray(element?.stationCountry)
                              ? [
                                  ...new Set(
                                    element?.stationCountry
                                      .filter((country) => country.selected)
                                      .map((country) => country.label)
                                  ),
                                ].join(", ")
                              : element?.stationCountry}
                          </HvTypography>
                        ) : null
                      }
                    >
                    {
                      hasAccessPermissionStationCountryData ?  (
                          <HvDropdown 
                            height={200}
                            className={styling.stationGridStyle}
                            name={name}
                            label={stationCountryLabel}
                            selectedValue={selectedCountryName}
                            id={"stationCountry" + [index]}
                            singleSelectionToggle={false}
                            values={
                              element?.stationCountry
                                ? element?.stationCountry
                                : countryList
                            }
                            onChange={(selection) => {
                              const value = selection?.label;
                              addStationCountry(selection?.label, index);
                              setValue(name, value, { shouldValidate: true });
                              setIsDirty(true);
                            }}
                            classes={{
                              rootList: styling.dropDownList,
                            }}
                            status={parseStatus(name)}
                            showSearch
                            statusMessage={parseStatusMessage(name)}
                            placeholder={t("DropdownDescriptionPlaceholder")}
                            onToggle={(e, open) => setToggle(open)}
                          />
                        ): renderInputReadOnly(stationCountryLabel, selectedCountryName)
                    }
                    </HvTooltip>
                  )}
                />
            </HvGrid>
            <HvGrid item md={3} className={styling.stationGridStyle}>
                <Controller
                  name={STATION_NAME_SCHEMA + [index]}
                  control={control}
                  render={({ field: { name } }) =>
                    renderStationName(element, index, name)
                  }
                />
              <br />
            </HvGrid>
            <HvGrid item md={3}>
                <Controller
                  name={"stationEnvironment" + [index]}
                  control={control}
                  render={({ field: { name } }) => {
                    const stationEnvironmentValue = props?.selectedProjectData?.project_stations[index]?.environment_name;
                    return hasAccessPermissionStationEnvData ?
                      (
                        <HvDropdown
                          height={74}
                          className={styling.dropDownEnvEditStyle}
                          name={name}
                          label={dropDownStationEnvironment}
                          selectedValue={stationEnvironmentValue}
                          id={"stationEnvironment" + [index]}
                          hasTooltips={true}
                          singleSelectionToggle={false}
                          values={
                            element?.stationEnvironment
                              ? element?.stationEnvironment
                              : environmentList
                          }
                          onChange={(selection) => {
                            const value = selection?.label;
                            addStationEnvironment(selection?.label, index);
                            setValue(name, value);
                            setIsDirty(true);
                          }}
                          status={parseStatus(name)}
                          showSearch
                          statusMessage={parseStatusMessage(name)}
                          placeholder={t("DropdownDescriptionPlaceholder")}
                          classes={{
                            rootList: styling.dropDownList,
                          }}
                          onToggle={(e, open) => setToggle(open)}
                        />) : renderInputReadOnly(dropDownStationEnvironment, stationEnvironmentValue)
                  }}
                />
            </HvGrid>
            <HvGrid item md={3}  className={styling.stationGridStyle}>
                <Controller
                  name={STATION_CONFIGURATION_SCHEMA + [index]}
                  control={control}
                  render={({ field: { name } }) => {
                    const stationConfValue = props?.selectedProjectData?.project_stations[index]?.configuration_name;
                    return hasAccessPermissionStationConfigData ? (
                      <HvDropdown
                        height={140}
                        className={(!isNewProject) ? styling.configurationEditStyle : styling.configurationStyle}
                        name={name}
                        label={stationConfigurationName}
                        selectedValue={stationConfValue}
                        id={STATION_CONFIGURATION_SCHEMA + [index]}
                        hasTooltips={true}
                        singleSelectionToggle={false}
                        values={
                          element?.stationConfiguration
                            ? element?.stationConfiguration
                            : configurationList
                        }
                        onChange={(selection) => {
                          const value = selection?.label;
                          addStationConfiguration(value, index);
                          setValue(name, value, { shouldValidate: true });
                          setIsDirty(true);
                        }}
                        status={parseStatus(name)}
                        showSearch
                        statusMessage={parseStatusMessage(name)}
                        placeholder={t("DropdownDescriptionPlaceholder")}
                        classes={{
                          rootList: styling.dropDownList,
                        }}
                        onToggle={(e, open) => setToggle(open)}
                      />
                    ) : renderInputReadOnly(stationConfigurationName, stationConfValue)
                  }}
                />
            </HvGrid>
            <HvGrid item md={1}>
              {
                hasAccessPermissionRemoveStationData &&
                (
                  <HvButton
                    style={{ marginTop: index === 0 ? "22px" : "0px" }}
                    variant="secondaryGhost"
                    id={removeStationData}
                    icon
                    onClick={() => {
                      removeStation(index);
                      setIsDirty(true);
                    }}
                    disabled={!isNewProject && index !== stations.length - 1}
                  >
                    <CloseXS size="S"></CloseXS>
                  </HvButton>
                )
              }
            </HvGrid>
          </HvGrid>
        </HvGrid>
      );});
  };

  const renderDialogTitle = () => {
    return !isNewProject ?
      (
        <HvDialogTitle id="projectDialogTitle" customIcon={
          <Edit />
        }>
          {t("editProjectLabel")}
        </HvDialogTitle>
      ) : (
        <HvDialogTitle
          id="projectDialogTitle"
          customIcon={
            <Add />
          }
        >
          {t("projectLabel")}
        </HvDialogTitle>
      );
  };

  const renderProjectShortName = () => {
    return (<Controller
      id="projectShortName"
      name="shortName"
      control={control}
      render={({ field: { name } }) => {
        return hasAccessPermissionProjectShortNameData ?
          (
            <HvInput
              name={name}
              id={projectShortNameData}
              onKeyDown={onKeyDownInput}
              inputProps={{ autoComplete: "off" }}
              label={t("ShortTitle")}
              disableClear
              className={
                `${appStyles.inputDefaultStyle}`
              }
              placeholder={t("DescriptionAreaPlaceHolder")}
              defaultValue={
                props?.selectedProjectData?.short_name
              }
              status={parseStatus(name)}
              statusMessage={parseStatusMessage(name)}
              onBlur={(evt, value) =>
                setValue(name, value, { shouldValidate: true })
              }
              onChange={(event, value) => {
                setValue(name, value);
                setIsDirty(true);
              }}
            />
          ) :
          renderInputReadOnly(t("ShortTitle"), props?.selectedProjectData?.short_name)
      }}
    />)
  };
  
  const hasData = studyData && countryList && environmentList && configurationList;
  const requestMessage = `${t("RequestProjectMsg")} ${props?.selectedProjectData?.new_visibility_status === PRIVATE ? PRIVATE?.toLowerCase() : PUBLIC?.toLowerCase()}.`

  return (
    <HvDialog
      disableBackdropClick
      id="projectDialog"
      open={props.open || props.openEditProject || props.openProjectInfo}
      onClose={handleCancelDialog}
      autoFocus="projectName"
      className={styling.dialogPopUp}
    >
     {hasData && (<form onSubmit={handleSubmit(onSubmit)} mode="onBlur" autoComplete="off">
        {
          checkProjectConfigClicked ?
            <HvDialogTitle id="config-title" customIcon={<Tool />}>{t('ProjectConfiguration')}</HvDialogTitle> :
            renderDialogTitle()
        }
        <div className={styling.dialogHeaderBorder}></div>
        <HvDialogContent id="newProjectDetailsDialog" className={styling.contentScrollStyle}>
          <div className={styling.nameInputs}>
            <HvGrid container spacing={2}>
              <HvGrid
                item
                md={!isNewProject ? 9 : 7}
              >
                {
                      <Controller
                        name="name"
                        control={control}
                        render={({ field: { name } }) => {
                          return hasAccessPermissionProjectNameData ? (
                            <HvInput
                              id={projectNameData}
                              minCharQuantity={3}
                              onKeyDown={onKeyDownInput}
                              name={name}
                              label={t("Title")}
                              disableClear
                              className={appStyles.inputDefaultStyle}
                              inputProps={{ autoComplete: "off" }}
                              placeholder={t("DescriptionAreaPlaceHolder")}
                              defaultValue={
                                props?.selectedProjectData?.project_name
                              }
                              status={parseStatus(name)}
                              statusMessage={parseStatusMessage(name)}
                              onBlur={(evt, value) =>
                                setValue(name, value.trim(), {
                                  shouldValidate: true,
                                })
                              }
                              onChange={(event, value) => {
                                setValue(name, value.trim());
                                setIsDirty(true);
                              }}
                            />
                          ) :
                            renderInputReadOnly(t("Title"), props?.selectedProjectData?.project_name)
                        }}
                      />
                }
                <br />
              </HvGrid>
              <HvGrid item md={3} classes={{ root: styling.shortNameInput }}>
                {
                  !isNewProject ?
                    renderProjectShortName() :
                    (
                      <HvPanel className={styling.panelStyle}>
                        <HvTypography className={styling.dialogTextStyle}>
                          {t("ShortTitleNewProject")}
                        </HvTypography>
                        <HvGrid className={styling.infoGridStyle}>
                          <Info className={styling.infoIconStyle} />
                          <div className={styling.textWrapper}>
                            <HvTypography className={styling.dialogInfoStyle}>
                              {t("AutoGeneratedShortTitleText1")}
                            </HvTypography>
                            <HvTypography className={styling.dialogInfoStyle}>
                              {t("AutoGeneratedShortTitleText2")}
                            </HvTypography>
                          </div>
                        </HvGrid>
                      </HvPanel>
                    )
                }
                <br />
              </HvGrid>
              <HvGrid
                item
                className={!isNewProject ? styling.shortNameDisplay : null}
              >
                <br />
              </HvGrid>
            </HvGrid>
          </div>
          <div id={"public_project"}>
          <HvSwitch
              disabled={!(isProjectNotArchived && hasAccessPermissionProjectPublicSwitchData) || (isAdminOrSuper && isPendingApproval && approveReject)}
              id={projectPublicTemplateSwitchData}
              label={t("PublicProject")}
              classes={{
                root: styling.toggleStyle,
                label: styling.toggleLable,
              }}
              onChange={handlePublicSwitch}
              checked={isPublicProject}
            />
            <HvTypography
              variant="vizTextDisabled"
              id={"new-project-public-template-msg"}
              className={styling.textFontStyle}
            >
              {t("PublicProjectMessage")}
            </HvTypography>
          </div>
              {isApprovalRequest && 
              <ApproveReject 
                newStatus={requestMessage} 
                reuesterName={props?.selectedProjectData?.requester_name} 
                reuesterEmail={props?.selectedProjectData?.requester_email}
                approveRequest={approveRequest}
                setIsDirty={setIsDirty}
                setApproveReject={setApproveReject}
                setIsRequestApprove={setIsRequestApprove}
                />}
          {SHOW_TAGS ? (
            <>
              <HvLabel
                className={styling.tagText}
                id="projectDialogBase"
                label={t("Tags")}
              />
              <div className={styling.addButton}>
                <TagsView
                  listOfTags={listOfTags}
                  onAddTagCallback={onAddTag}
                  onDeleteTagCallback={onDeleteTag}
                />
              </div>
            </>
          ) : (<></>)}
          <HvDialogTitle className={styling.dialogStudiesBorder}>
            {t("StudiesLabel")}
          </HvDialogTitle>
          <div className={styling.studiesStyle}>
            {editStudyData}
            {studyCount < 1 ? (
              <HvPanel className={styling.errorStyle}>
                <Fail></Fail>
                <HvTypography>{t("NoStudySelectedMsg")}</HvTypography>
              </HvPanel>
            ) : <></>}
          </div>
          <HvDialogTitle className={styling.dialogBorder}>
            {t("StationSettings")}
          </HvDialogTitle>
          <div className={styling.stationModifyMsg}></div>
          <HvDialogContent className={styling.stationSettings}>
            {displayStation()}
          </HvDialogContent>
          {
            hasAccessPermissionAddStationData &&
            (
              <HvButton
                id={addStationData}
                variant="secondaryGhost"
                startIcon={<Add />}
                className={styling.addStationBtn}
                onClick={() => {
                  addStation();
                }}
              >
                {t("AddStation")}
              </HvButton>
            )
          }
          {stationCount < 1 && (
            <HvPanel className={styling.errorStyle}>
              <Fail></Fail>
              <HvTypography>{t("MinStationRequiredMsg")}</HvTypography>
            </HvPanel>
          )}
        </HvDialogContent>
        {isStandardApproved &&  
            <RequestBanner 
              variant={DEFAULT}
              status={projectBannerMsg}
            />}
        {isConfigChange && (
          <div className={styling.settingWarningStyle}>
            <img alt="warning-icon" src={ICONS.WARNING} />
            <HvTypography>{t("ProjectSettingWarningMsg")}</HvTypography>
          </div>
        )}
        {hasActionsAccess &&
          <HvDialogActions>
            <HvButton
              id="cancel"
              variant="secondaryGhost"
              onClick={handleCancelDialog} 
              disabled = {loading}
              >
              {t("Cancel")}
            </HvButton>
            <HvButton
              id="apply"
              onClick={(e) => {
                handleStationCheck();
              }}
              variant="primary"
              type="submit"
              > 
              {loading ? <HvLoading color="white" small/> : createProjectLabel() }
            </HvButton>
          </HvDialogActions>
          }
      </form>)} 
    </HvDialog>
  );
}
 
CreateNewProject.propTypes = {
  openEditProject: PropTypes.bool,
  selectedProjectData: PropTypes.object,
  openProjectInfo: PropTypes.bool 
};
 
export default React.memo(CreateNewProject);