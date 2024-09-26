import React from "react";
import { makeStyles } from "@mui/styles";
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
  HvLoading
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
import { AccessData, AccessType } from "@core/controlAccessIds";

import { HvCheckBoxWrapper, HvInputLabelWrapper, HvDropdownLabelWrapper, HvButtonWrapper, HvSwitchWrapper } from "@core/controls/Wrappers";
import ApproveReject from "@components/approveReject/ApproveReject";
import RequestBanner from "@components/requestBanner/RequestBanner";
 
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
      maxWidth: "800px",
      maxHeight: "800px",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
    },
  },
  nameInputs: {
    margin: "0 15px 0px 15px",
    maxHeight: "100px",
  },
  stationSettings: {
    padding: "8px 16px 0px 16px",
  },
  tagText: {
    margin: "0 0 0 15px",
  },
  addStationBtn: {
    alignSelf: "flex-start",
    margin: "0 0 15px 15px",
  },
  addButton: {
    padding: "5px 0 0 14px",
  },
  dialogHeaderBorder: {
    borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
    paddingBottom: 12,
    "&.HvDialogContent-root": {
      paddingTop: 9,
    },
  },
  dialogBorder: {
    padding: 15,
    marginTop: -8,
  },
  dialogStudiesBorder: {
    padding: 15,
  },
  studiesStyle: {
    paddingLeft: 16,
  },
  hyphenStyling: {
    "&.HvTypography-normalText": {
      fontSize: "20px",
      paddingBottom: "4px",
      color: theme.hv.palette.atmosphere.atmo1,
    },
  },
  dialogTextStyle: {
    fontWeight: "1000 !important",
  },
  dialogInfoStyle: {
    fontStyle: "italic  !important",
    fontSize: "9px",
    fontWeight: "700 !important",
  },
  infoGridStyle: {
    display: "flex",
  },
  infoIconStyle: {
    marginLeft: "-7px !important",
  },
  panelStyle: {
    minWidth: "200px",
    padding: "0px !important",
    overflowY: "hidden",
  },
  textWrapper: {
    marginTop: "6px",
  },
  contentScrollStyle: {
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
  },
  errorStyle: {
    marginLeft: "10px",
    display: "flex",
    alignItems: "center",
    padding: "0px",
    marginBottom: "10px",
    "& .HvTypography-normalText": {
      color: theme.hv.palette.accent.acce3,
    },
    "& .color0": {
      fill: theme.hv.palette.accent.acce3,
    },
  },
  parentGridStyle: {
    maxHeight: "95%",
    display: "flex",
    gap: '8px',
    paddingTop: "8px !important",
  },
  parentGridStyle1: {
    maxHeight: "95%",
    display: "flex",
    gap: '8px',
    paddingTop: "20px !important",
  },
  stationGridStyle: {
    width: "169px",
    "& .HvWarningText-root": {    
      margin: "0px 0px 15px 0px",
    },
  },
  configurationStyle:{
    width: "169px",
    marginLeft: "1px",
    marginRight: "1px",
    "& .HvListItem-root.HvListItem-condensed":{
      padding: "0px !important"
    }
  },
  dropDownEnvEditStyle: {
    minWidth: "169px",
    "& .HvBaseDropdown-anchor":{
    cursor: 'not-allowed',
  },
},
  configurationEditStyle:{
    width: "169px",
    marginLeft: "1px",
    marginRight: "1px",
    "& .HvBaseDropdown-anchor":{
      cursor: 'not-allowed',
    },
    "& .HvWarningText-root": {
      margin: "0px 1px 15px 1px",
    },
  },
  removeStationButtonStyle: {
   marginTop: '2px'
  },
  inputDefaultStyle: {
    width: "169px",
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
    "& .HvBaseInput-inputRoot": {
      height: "32px",
      border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      "&:hover": {
        border: `1px solid ${theme.hv.palette.base.base2}`,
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
        border: `1px solid ${theme.hv.palette.semantic.sema4}`,
        "&:hover": {
          border: `1px solid ${theme.hv.palette.semantic.sema4}`,
        },
      },
    },
    "& .HvWarningText-root": {    
      margin: "auto",
    },
  },
  checkBox: {
    border: "1px solid rgba(65,65,65,0.12)",
    borderRadius: 4,
    margin: "0px 8px 8px 0px",
    "& .HvCheckBox-label": {
      fontWeight: 600,
    }
  },
  avatarIcon: {
    opacity: 1,
    pointerEvents: 1,
  },
  avatarTextStyles: {
    color: theme.hv.palette.atmosphere.atmo1,
  },
  avatarPosition: {
    paddingTop: "14px",
  },
  shortNameDisplay: {
    display: "flex",
    justifyContent: "center",
  },
  shortNameStation1: {
    padding: "9px 3px 0 0",
    maxWidth: "16px"
  },
  shortNameStation: {
    "&:first-child": {
      padding: "30px 3px 0 0",
      maxWidth: "16px"
    },
  },
  shortNameStation1IncreasePadding: {
    padding: "11px 3px 0 0",
    maxWidth: "16px"
  },
  shortNameStationDecreasePadding: {
    "&:first-child": {
      padding: "28px 3px 0 0",
      maxWidth: "16px"
    },
  },
  toggleStyle: {
    marginTop: -2,
    marginLeft: 15,
    display: "flex",
    gap: 10,
    alignItems: "center",
    flexDirection: "row-reverse",
    justifyContent: "left",
  },
  toggleLable: {
    marginBottom: 0,
    fontSize: 12,
    fontWeight: 400,
  },
  textFontStyle: {
    marginLeft: 15,
    fontSize: 10,
    fontWeight: 400,
  },
  viewOnly: {
   display: "flex",
   flexDirection : "column",
   gap: 11
  },
  stationModifyMsg:{
    margin: '-7px 0px 7px 15px'
  }, 
  disabledDropDown: {
    "& .HvDropdown-arrow": {
      display: "none",
    },
  },
  dropDownList: {
    "& .HvDropdownList-listContainer": {
      padding: 10,
    },
    "& .HvListItem-gutters":{
      padding: 0
    }
  },
  emptyDiv:{
    height: 84,
  },
  disabledCheckBox: {
    border: "1px solid rgba(65,65,65,0.12)",
    borderRadius: 4,
    margin: "0px 8px 8px 0px",
    cursor: "not-allowed",
    "& .HvCheckBox-label": {
      fontWeight: 600,
      color: theme.hv.palette.accent.acce1,
    }
  },
  settingWarningStyle:{
    gap: 10,
    display: "flex",
    padding: "10px 16px",
    backgroundColor: theme.hv.palette.semantic.sema20
  },
  shortNameInput: {
    paddingLeft: "8px !important"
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
    getControlPermission,
    isAdministrator,
    loading,
    setToggle
  } = useCreateNewProject(props);

  const { t } = useTranslation();
  const styling = useStyles();
  const appStyles = defaultAppStyles();
  const isPendingApproval = props?.selectedProjectData?.project_visibility_request_status === PENDING_APPROVAL;
 
  let projectNameData = AccessData.newProjectName;
  let projectShortNameData = AccessData.newProjectShortName;
  let stationNameData = AccessData.stationName;
  let stationCountryData = AccessData.stationCountry;
  let stationConfigurationData = AccessData.stationConfiguration;
  let stationEnvironmentData = AccessData.newStationEnvironment;
  let removeStationData = AccessData.removeStation;
  let addStationData = AccessData.addStation;
  let projectPublicTemplateSwitchData = AccessData.newProjectPublicTemplateSwitch;
  let projectStudiesData = AccessData.newProjectName;
  
  if (!isNewProject ) {
    projectNameData = AccessData.editProjectName;
    projectShortNameData = AccessData.editProjectShortName;
    stationNameData = AccessData.editStationName;
    stationCountryData = AccessData.editStationCountry;
    stationConfigurationData = AccessData.editStationConfiguration;
    stationEnvironmentData = AccessData.editStationEnvironment;
    removeStationData = AccessData.editRemoveStation;
    addStationData = AccessData.editAddStation;
    projectPublicTemplateSwitchData = AccessData.editProjectPublicTemplateSwitch;
    projectStudiesData = AccessData.editProjectName;
  }
  const hasActionsAccess = isProjectNotArchived && (getControlPermission(addStationData.accessId) || (isPendingApproval && isAdministrator));

  const projectBannerMsg = `${t("ProjectRequestMsg")} ${!isPublicProject ? PRIVATE.toLowerCase() : PUBLIC.toLowerCase()}.`
  let editStudyData = studyData?.map((study, index) => {
    const itemId = !isNewProject ? study?.study_id : "";
    return (
      <Controller
        name={""}
        control={control}
        key={STUDY + [index]}
        render={({ field: { name } }) => (
          <HvCheckBoxWrapper {...projectStudiesData} accessType={AccessType.enablement}
            andAccess={props?.selectedProjectData?.selected_studies.includes(itemId)}
            id={itemId !== "" ? itemId : index}
            className= {props?.selectedProjectData?.selected_studies.includes(itemId) ? styling.disabledCheckBox : styling.checkBox}
            label={study.name}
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

  const createProjectLabel = () =>{
    return (
      isNewProject ? t("CreateProject") : t("Done")
    );
  }


  const renderStationName = (element, index, name) => {
    return (
      <HvInputLabelWrapper {...stationNameData}
        id={STATION_NAME_SCHEMA + [index]}
        name={name}
        label={
          STATION_NAME_SCHEMA + [index] === "stationName0"
            ? t("StationName")
            : null
        }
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
    );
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
                      <HvDropdownLabelWrapper {...stationCountryData}
                        maxHeight={200}
                        className={styling.stationGridStyle}
                        name={name}
                        label={
                          "stationCountry" + [index] === "stationCountry0"
                            ? t("StationCountry")
                            : null
                        }
                        selectedValue={props?.selectedProjectData?.project_stations[index]?.country_name}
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
                  render={({ field: { name } }) => (
                    <HvDropdownLabelWrapper {...stationEnvironmentData}
                      height={74}
                      className={styling.dropDownEnvEditStyle}
                      name={name}
                      label={dropDownStationEnvironment}
                      selectedValue={props?.selectedProjectData?.project_stations[index]?.environment_name}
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
                    />
                  )}
                />
            </HvGrid>
            <HvGrid item md={3}  className={styling.stationGridStyle}>
                <Controller
                  name={STATION_CONFIGURATION_SCHEMA + [index]}
                  control={control}
                  render={({ field: { name } }) => (
                    <HvDropdownLabelWrapper {...stationConfigurationData}
                      height={140}
                      className={(!isNewProject) ? styling.configurationEditStyle : styling.configurationStyle}
                      name={name}
                      label={stationConfigurationName}
                      selectedValue={props?.selectedProjectData?.project_stations[index]?.configuration_name}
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
                  )}
                />
            </HvGrid>
              <HvGrid item md={1}>
                <HvButtonWrapper {...removeStationData}
                  style={{ marginTop: index === 0 ? "22px" : "0px" }}
                  category="ghost"
                  id= {removeStationData.accessId}
                  icon
                  onClick={() => {
                    removeStation(index);
                    setIsDirty(true);
                  }}
                  disabled={!isNewProject && index !== stations.length - 1}
                >
                  <CloseXS iconSize="S"></CloseXS>
                </HvButtonWrapper>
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
        render={({ field: { name } }) => (
          <HvInputLabelWrapper {...projectShortNameData}
            name={name}
             id={projectShortNameData.accessId}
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
        )}
      />)
  };

  const renderEditStudiesData = () => {
    return editStudyData || <div className={styling.emptyDiv}></div>;
  };
  const requestMessage = `${t("RequestProjectMsg")} ${props?.selectedProjectData?.new_visibility_status === PRIVATE ? PRIVATE?.toLowerCase() : PUBLIC?.toLowerCase()}.`
  return (
    <HvDialog
      disableBackdropClick
      id="projectDialog"
      open={props.open || props.openEditProject || props.openProjectInfo}
      onClose={handleCancelDialog}
      firstFocusable="projectName"
      className={styling.dialogPopUp}
    >
      <form onSubmit={handleSubmit(onSubmit)} mode="onBlur" autoComplete="off">
        {
          checkProjectConfigClicked ?
            <HvDialogTitle id="config-title" customIcon={<Tool />}>{t('ProjectConfiguration')}</HvDialogTitle> :
            renderDialogTitle()
        }
        <div className={styling.dialogHeaderBorder}></div>
        <HvDialogContent className={styling.contentScrollStyle}>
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
                        render={({ field: { name } }) => (
                          <HvInputLabelWrapper {...projectNameData}
                            id= {projectNameData.accessId}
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
                        )}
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
          {isProjectNotArchived ?
            <div id={"public_project"}>
              <HvSwitchWrapper {...projectPublicTemplateSwitchData}
                andAccess = {isAdminOrSuper && isPendingApproval && approveReject}
                id={projectPublicTemplateSwitchData.accessId}
                label={t("PublicProject")}
                classes={{
                  root: styling.toggleStyle,
                  label: styling.toggleLable,
                }}
                onChange={handlePublicSwitch}
                checked={isPublicProject}
              ></HvSwitchWrapper>
              <HvTypography
                variant="vizTextDisabled"
                id={"new-project-public-template-msg"}
                className={styling.textFontStyle}
              >
                {t("PublicProjectMessage")}
              </HvTypography>
            </div>
            :
            <div id={"public_project"}>

              <HvSwitchWrapper {...projectPublicTemplateSwitchData}
                id={projectPublicTemplateSwitchData.accessId}
                label={t("PublicProject")}
                classes={{
                  root: styling.toggleStyle,
                  label: styling.toggleLable,
                }}
                onChange={handlePublicSwitch}
                disabled
                checked={isPublicProject}
              ></HvSwitchWrapper>
              <HvTypography
                variant="vizTextDisabled"
                id={"new-project-public-template-msg"}
                className={styling.textFontStyle}
              >
                {t("PublicProjectMessage")}
              </HvTypography>
            </div>}
              {isAdminOrSuper && isProjectNotArchived && isPendingApproval && approveReject && 
              <ApproveReject 
                newStatus={requestMessage} 
                reuesterName={props?.selectedProjectData?.requester_name} 
                reuesterEmail={props?.selectedProjectData?.requester_email}
                approveRequest={approveRequest}
                setIsDirty={setIsDirty}
                setApproveReject={setApproveReject}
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
            {renderEditStudiesData()}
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
            <HvButtonWrapper {...addStationData}
              id= { addStationData.accessId }
              category="ghost"
              startIcon={<Add />}
              className={styling.addStationBtn}
              onClick={() => {
                addStation();
              }}
            >
              {t("AddStation")}
            </HvButtonWrapper>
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
              category="ghost"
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
              category="primary"
              type="submit"
              > 
              {loading ? <HvLoading color="white" small/> : createProjectLabel() }
            </HvButton>
          </HvDialogActions>
          }
      </form>
    </HvDialog>
  );
}
 
CreateNewProject.propTypes = {
  openEditProject: PropTypes.bool,
  selectedProjectData: PropTypes.object,
  openProjectInfo: PropTypes.bool 
};
 
export default React.memo(CreateNewProject);