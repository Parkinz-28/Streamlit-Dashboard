import React, { useEffect, useState } from "react";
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
  HvTypography,
  HvPanel,
  HvCheckBox,
  HvSwitch,
  HvTooltip,
} from "@hitachivantara/uikit-react-core";
import { Controller } from "react-hook-form";
import { Edit, Fail, Add, CloseXS, Tool } from "@hitachivantara/uikit-react-icons";
import { Info } from "@hitachivantara/uikit-react-icons";

import { TagsView } from "@components";
import useCreateNewProject from "./useCreateNewProject";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import { SHOW_TAGS } from "@core/config";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import { checkPrivileges } from "@core/utilities/privileges";
import { ROLE_PRIVILEGES } from "@core/constants";
import { ICONS } from "@assets/icons/icons";
 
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
  },
  shortNameStation: {
    "&:first-child": {
      padding: "30px 3px 0 0",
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
    paddingLeft: 8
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
    name,
    setName,
    setShortName,
    selectedCountry,
    selectedEnvironment,
    selectedConfiguration,
    countryList,
    environmentList,
    configurationList,
    setIsDirty,
    openConfirmationDialog,
    setConfirmationDialog,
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
    isConfigChange
  } = useCreateNewProject(props);
  const { t } = useTranslation();
  const styling = useStyles();
  const appStyles = defaultAppStyles();
  const [ isAddClicked, setIsAddClicked ] = useState(false);
  useEffect(() => {
    const element = document.getElementById("AddStation");
    if (isAddClicked){
      element?.scrollIntoView();
    }
  }, [stations,isAddClicked]);
  const getPrivilegesData = useSelector((appSlice) => appSlice.appPrivileges);
  const isEditPriviliges = checkPrivileges(getPrivilegesData, ROLE_PRIVILEGES.EDIT_PROJECT, props?.selectedProjectData?.project_id !== undefined ? props?.selectedProjectData?.project_id : 0 );
  const isProjectNotArchived = props?.selectedProjectData?.status !== "ARCHIVED";

  let studiesData = studyData?.map((study, index) => {
    return (
      <Controller
        name={""}
        key={index}
        control={control}
        render={({ field: { name } }) => (
          <HvCheckBox
            className={styling.checkBox}
            label={study.name}
            defaultChecked={study.checked}
            onChange={(e) => {
              studySelectionCheck(e, study?.name, study?.study_id);
              setIsDirty(true);
            }}
          />
        )}
      ></Controller>
    );
  });
 
  let editStudyData = studyData?.map((study, index) => {
    const itemId = study?.study_id;
    return (
      <Controller
        name={""}
        control={control}
        render={({ field: { name } }) => (
          <HvCheckBox
            id={itemId}
            className= {props?.selectedProjectData.selected_studies.includes(itemId) ? styling.disabledCheckBox : styling.checkBox}
            label={study.name}
            disabled= {props?.selectedProjectData.selected_studies.includes(itemId)}
            defaultChecked={props?.selectedProjectData.selected_studies.includes(itemId)}
            onChange={(e) => {
              studySelectionCheck(e, study?.name, study?.study_id);
              setIsDirty(true);
            }}
          />
        )}
      ></Controller>
    );
  });
 
  const uniqueCountryListObject = countryList.map(JSON.stringify);
  const uniqueSet = new Set(uniqueCountryListObject);
  const uniqueArray = Array.from(uniqueSet).map(JSON.parse); 
  const uniqueEnvironmentListObject = environmentList?.map(JSON.stringify);
  const uniqueEnvironmentSet = new Set(uniqueEnvironmentListObject);
  const uniqueEnvironmentArray = Array.from(uniqueEnvironmentSet).map(JSON.parse);
  const uniqueConfigurationListObject = configurationList?.map(JSON.stringify);
  const uniqueConfigurationSet = new Set(uniqueConfigurationListObject);
  const uniqueConfigurationArray = Array.from(uniqueConfigurationSet).map(JSON.parse);
 
  const displayStation = () => {
    return stations.map((element, index) => {
      const selectedStationCity = Array.isArray(element?.stationCountry)
      ? [...new Set(element?.stationCountry.filter(country => country.selected).map(country => country.label))].join(', ')
      : element?.stationCountry;
      return (<HvGrid container spacing={2} key={"stationName" + [index]}>
        <HvGrid item md={12}  className={
              index === 0 ? styling.parentGridStyle1 : styling.parentGridStyle
            }>
          <HvGrid
            item
            className={
              index === 0 ? styling.shortNameStation : styling.shortNameStation1
            }
          >
            S{`${[index + 1]}`}
          </HvGrid> 
          <HvGrid item md={3}>
            {isEditPriviliges &&
            !props.openProjectInfo &&
            isProjectNotArchived ? (
              <Controller
                name={"stationCountry" + [index]}
                control={control}
                render={({ field: { name } }) => (
                  <HvTooltip title={element?.stationCountry?.length !==0 && selectedStationCity.length > 12 ? (
                    <HvTypography>
                       {selectedStationCity}
                    </HvTypography>
                  ) : null}>
                    <HvDropdown
                      maxHeight={200}
                      className={styling.stationGridStyle}
                      name={name}
                      label={
                        "stationCountry" + [index] === "stationCountry0"
                          ? t("StationCountry")
                          : null
                      }
                      id={"stationCountry" + [index]}
                      singleSelectionToggle={false}
                      values={
                        element?.stationCountry
                          ? element?.stationCountry
                          : uniqueArray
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
                    />
                  </HvTooltip>
                  )}
              />
            ) : (
              <div className={styling.viewOnly}>
                <HvTypography variant="highlightText">
                  {"stationCountry" + [index] === "stationCountry0"
                    ? t("StationCountry")
                    : null}
                </HvTypography>
                <HvTypography>
                  {
                    props?.selectedProjectData?.project_stations[index]
                      ?.country_name
                  }
                </HvTypography>
              </div>
            )}
          </HvGrid>
          <HvGrid item md={3} className={styling.stationGridStyle}>
            {isEditPriviliges &&
            !props.openProjectInfo &&
            isProjectNotArchived ? (
              <Controller
                name={"stationName" + [index]}
                control={control}
                render={({ field: { name } }) => (
                  <HvInput
                    id={"stationName" + [index]}
                    name={name}
                    label={
                      "stationName" + [index] === "stationName0"
                        ? t("StationName")
                        : null
                    }
                    disableClear
                    className={styling.inputDefaultStyle}
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    value={element?.stationName}
                    onChange={(evt) => {
                      addStationName(evt, index);
                    }}
                    placeholder={t("DescriptionAreaPlaceHolder")}
                    onBlur={(evt, value) => {
                      setValue(name, value, { shouldValidate: true });
                      setName(value);
                      setShortName(value);
                    }}
                  />
                )}
              />
            ) : (
              <div className={styling.viewOnly}>
                <HvTypography variant="highlightText">
                  {"stationName" + [index] === "stationName0"
                    ? t("StationName")
                    : null}
                </HvTypography>
                <HvTypography>
                  {
                    props?.selectedProjectData?.project_stations[index]
                      ?.station_name
                  }
                </HvTypography>
              </div>
            )}
            <br />
          </HvGrid>      
          <HvGrid item md={3}>
            {isEditPriviliges &&
            !props.openProjectInfo &&
            isProjectNotArchived ? (
              <Controller
                name={"stationEnvironment" + [index]}
                control={control}
                render={({ field: { name } }) => (
                  <HvDropdown
                    height={74}
                    className={styling.dropDownEnvEditStyle}
                    name={name}
                    label={
                      "stationEnvironment" + [index] === "stationEnvironment0"
                        ? t("StationEnvironment")
                        : null
                    }
                    id={"stationEnvironment" + [index]}
                    hasTooltips={true}
                    singleSelectionToggle={false}
                    values={
                      element?.stationEnvironment
                        ? element?.stationEnvironment
                        : uniqueEnvironmentArray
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
                      dropdownHeader: (Object.keys(props?.selectedProjectData || {}).length) ? styling.disabledDropDown : "", rootList: styling.dropDownList,
                    }}
                  />
                )}
              />
            ) : (
              <div className={styling.viewOnly}>
                <HvTypography variant="highlightText">
                  {"stationEnvironment" + [index] === "stationEnvironment0"
                    ? t("StationEnvironment")
                    : null}
                </HvTypography>
                <HvTypography>
                  {
                    props?.selectedProjectData?.project_stations[index]
                      ?.environment_name
                  }
                </HvTypography>
              </div>
            )}
          </HvGrid>
          <HvGrid item md={3}>
            {isEditPriviliges &&
            !props.openProjectInfo &&
            isProjectNotArchived ? (
              <Controller
                name={"stationConfiguration" + [index]}
                control={control}
                render={({ field: { name } }) => (
                  <HvDropdown
                    height={140}
                    className={(Object.keys(props?.selectedProjectData || {}).length) ? styling.configurationEditStyle : styling.configurationStyle}
                    name={name}
                    label={
                      "stationConfiguration" + [index] ===
                      "stationConfiguration0"
                        ? t("StationConfiguration")
                        : null
                    }
                    id={"stationConfiguration" + [index]}
                    hasTooltips={true}
                    singleSelectionToggle={false}
                    values={
                      element?.stationConfiguration
                        ? element?.stationConfiguration
                        : uniqueConfigurationArray
                    }
                    onChange={(selection) => {
                      const value = selection?.label;
                      addStationConfiguration(selection?.label, index);
                      setValue(name, value, { shouldValidate: true });
                      setIsDirty(true);
                    }}
                    status={parseStatus(name)}
                    showSearch
                    statusMessage={parseStatusMessage(name)}
                    placeholder={t("DropdownDescriptionPlaceholder")}
                    classes={{
                      dropdownHeader: (Object.keys(props?.selectedProjectData || {}).length) ? styling.disabledDropDown : "", rootList: styling.dropDownList,
                    }}
                  />
                )}
              />
            ) : (
              <div className={styling.viewOnly}>
                <HvTypography variant= "highlightText">
                  {"stationConfiguration" + [index] === "stationConfiguration0"
                    ? t("StationConfiguration")
                    : null}
                </HvTypography>
                <HvTypography>
                  {
                    props?.selectedProjectData?.project_stations[index]
                      ?.configuration_name
                  }
                </HvTypography>
              </div>
            )}
          </HvGrid>
          {isEditPriviliges &&
            !props.openProjectInfo &&
            isProjectNotArchived && (
          <HvGrid item md={1}>
            <HvButton
              style={{ marginTop: index === 0 ? "21px" : "0px" }}
              category="ghost"
              icon
              onClick={() => {
                removeStation(index);
                setIsDirty(true);
              }}
              disabled={Object.keys(props?.selectedProjectData || {}).length !== 0 && index !== stations.length - 1}
            >
              <CloseXS iconSize="S"></CloseXS>
            </HvButton>
          </HvGrid>
        )}
        </HvGrid>
      </HvGrid>
    )});
  };
 
  return (
    <>
      <HvDialog
        disableBackdropClick
        id="projectDialog"
        open={props.open || props.openEditProject || props.openProjectInfo}
        onClose={handleCancelDialog}
        firstFocusable="projectName"
        className={styling.dialogPopUp}
      >
        <form onSubmit={handleSubmit(onSubmit)} mode="onBlur">
          { checkProjectConfigClicked ? <HvDialogTitle id="config-title" customIcon={<Tool/>}>{t('ProjectConfiguration')}</HvDialogTitle> :
          Object.keys(props?.selectedProjectData || {}).length ? (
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
          )}
          <div className={styling.dialogHeaderBorder}></div>
          <HvDialogContent className={styling.contentScrollStyle}>
            <div className={styling.nameInputs}>
              <HvGrid container spacing={2}>
                <HvGrid
                  item
                  md={
                    Object.keys(props?.selectedProjectData || {}).length ? 9 : 7
                  }
                >
                  {isEditPriviliges &&
                  !props.openProjectInfo &&
                  isProjectNotArchived  ? (
                    <Controller
                      name="name"
                      control={control}
                      render={({ field: { name } }) => (
                        <HvInput
                          id="projectName"
                          minCharQuantity={3}
                          onKeyDown={onKeyDownInput}
                          name={name}
                          label={t("Title")}
                          disableClear
                          className={appStyles.inputDefaultStyle}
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
                  ) : (
                    <div className={styling.viewOnly}>
                      <HvTypography variant="highlightText">{t("Title")}</HvTypography>
                      <HvTypography>
                        {props?.selectedProjectData?.project_name}
                      </HvTypography>
                    </div>
                  )}
                  <br />
                </HvGrid>
                <HvGrid item md={3} classes={{root: styling.root}}>
                  {Object.keys(props?.selectedProjectData || {}).length ? (
                    <>
                      {isEditPriviliges && !props.openProjectInfo &&
                      isProjectNotArchived ? (
                        <Controller
                          id="projectShortName"
                          name="shortName"
                          control={control}
                          render={({ field: { name } }) => (
                            <HvInput
                              name={name}
                              onKeyDown={onKeyDownInput}
                              label={t("ShortTitle")}
                              disableClear
                              className={
                                `${appStyles.inputDefaultStyle}`
                              }
                              classes={{root: appStyles.shortNameInput}}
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
                        />
                      ) : (
                        <div className= {styling.viewOnly}>
                          <HvTypography variant="highlightText">{t("ShortTitle")}</HvTypography>
                          <HvTypography>
                            {props?.selectedProjectData?.short_name}
                          </HvTypography>
                        </div>
                      )}
                    </>
                  ) : (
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
                  )}
                  <br />
                </HvGrid>
                <HvGrid
                  item
                  className={
                    Object.keys(props?.selectedProjectData || {}).length
                      ? styling.shortNameDisplay
                      : null
                  }
                >
                  <br />
                </HvGrid>
              </HvGrid>
            </div>
           { isProjectNotArchived ?
            <div id={"public_project"}>
              <HvSwitch
                id={"new-project-public-template-switch"}
                label={t("PublicProject")}
                classes={{
                  root: styling.toggleStyle,
                  label: styling.toggleLable,
                }}
                onChange={handlePublicSwitch}
                disabled={!checkPrivileges(getPrivilegesData, ROLE_PRIVILEGES.CREATE_PUBLIC_PROJECT, props?.selectedProjectData?.project_id !== undefined ? props?.selectedProjectData?.project_id : 0 )}
                checked={isPublicProject}
              ></HvSwitch>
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
              
              <HvSwitch
                id={"new-project-public-template-switch"}
                label={t("PublicProject")}
                classes={{
                  root: styling.toggleStyle,
                  label: styling.toggleLable,
                }}
                onChange={handlePublicSwitch}
                disabled
                checked={isPublicProject}
              ></HvSwitch>
              <HvTypography
                variant="vizTextDisabled"
                id={"new-project-public-template-msg"}
                className={styling.textFontStyle}
              >
                {t("PublicProjectMessage")}
              </HvTypography>
            </div>}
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
            ) : (
              <></>
            )}
            <HvDialogTitle className={styling.dialogStudiesBorder}>
              {t("StudiesLabel")}
            </HvDialogTitle>
            <div className={styling.studiesStyle}>
              {Object.keys(props?.selectedProjectData || {}).length
                ? (editStudyData)? editStudyData : <div className={styling.emptyDiv}></div>
                : (studiesData)? studiesData: <div className={styling.emptyDiv}></div>}
              {studyCount < 1 ? (
                <HvPanel className={styling.errorStyle}>
                  <Fail></Fail>
                  <HvTypography>{t("NoStudySelectedMsg")}</HvTypography>
                </HvPanel>
              ) : (
                ""
              )}
            </div>
            <HvDialogTitle className={styling.dialogBorder}>
              {t("StationSettings")}
            </HvDialogTitle>
            <div className={styling.stationModifyMsg}></div>
            <HvDialogContent className={styling.stationSettings}>
              {displayStation()}
            </HvDialogContent>
            {isEditPriviliges &&
              !props.openProjectInfo &&
              isProjectNotArchived && (
              <HvButton
                id="AddStation"
                category="ghost"
                startIcon={<Add />}
                className={styling.addStationBtn}
                onClick={() => {
                  addStation(
                    name,
                    selectedCountry,
                    selectedEnvironment,
                    selectedConfiguration
                  );
                  setIsAddClicked(true);
                }}
                onBlur={()=>setIsAddClicked(false)}
              >
                {t("AddStation")}
              </HvButton>
             
            )}
            {stationCount < 1 ? (
              <HvPanel className={styling.errorStyle}>
                <Fail></Fail>
                <HvTypography>{t("MinStationRequiredMsg")}</HvTypography>
              </HvPanel>
            ) : (
              ""
            )}
          </HvDialogContent>
          {isConfigChange && (
            <div className= {styling.settingWarningStyle}>
              <img alt="warning-icon" src={ICONS.WARNING} />
              <HvTypography>{t("ProjectSettingWarningMsg")}</HvTypography>
            </div>
          )}
          {isEditPriviliges && !props.openProjectInfo && (
            <HvDialogActions>
              {isProjectNotArchived ? (
                <>
              <HvButton
                id="cancel"
                category="ghost"
                onClick={handleCancelDialog}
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
                {Object.keys(props?.selectedProjectData || {}).length
                  ? t("Done")
                  : t("CreateProject")}
              </HvButton>
                </>
              ) : ""}
            </HvDialogActions>
          )}
        </form>
      </HvDialog>
      {openConfirmationDialog && (
        <ConfirmationDialogView
          onConfirmation={props.handleCreateProjectDialog}
          confirmationMsg={openConfirmationDialog}
          setConfirmationMsg={setConfirmationDialog}
        />
      )}
    </>
  );
}
 
CreateNewProject.propTypes = {
  openEditProject: PropTypes.bool,
  selectedProjectData: PropTypes.object,
  openProjectInfo: PropTypes.bool
};
 
export default React.memo(CreateNewProject);