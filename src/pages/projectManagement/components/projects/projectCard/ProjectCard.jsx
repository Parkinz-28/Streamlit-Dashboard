import React from "react";
import PropTypes from "prop-types";
import {
  HvButton,
  HvTag,
  HvTypography,
  HvCard,
  HvDropDownMenu,
  HvActionBar,
  HvCardContent,
  HvGrid,
  HvOverflowTooltip,
  HvTooltip
} from "@hitachivantara/uikit-react-core";
import {
  Pin,
  PinSelected,
  Archives,
  ArchiveDropUp,
  Edit,
  Info,
} from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { HvTimeAgo } from "@hitachivantara/uikit-react-lab";

import { projectStatus } from "@core/enums";
import useProjectCard from "./useProjectCard";
import PopperComponent from "./PopperComponent";
import { ICONS } from "@assets/icons/icons";
import {
  MAX_TAGS,
  UNARCHIVE,
  ARCHIVE,
  EDIT_PROJECT,
  DUPLICATE_PROJECT,
  PRIVATE,
  ROLE_PRIVILEGES,
  PROJECT_INFO
} from "@core/constants";
import ProjectMembers from "../../dialogs/projectMembers/projectMembersView";
import ProjectStatus from "./ProjectStatus";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import CreateNewProject from "../../dialogs/createNewProject/createNewProjectView";
import { SHOW_TAGS } from "@core/config";
import DuplicateProjectDialogView from "../../dialogs/duplicateProject/DuplicateProjectDialogView";
import { checkPrivileges } from "@core/utilities/privileges";

function ProjectCard({
  data,
  pinnedProjectsData,
  isPinnedClicked,
  setIsPinnedClicked,
  allProjectsRefetch,
  studiesData,
}) {
  const { t } = useTranslation();
  const {
    unPinnningProject,
    pinningProject,
    openPanel,
    anchorEl,
    setAnchorEl,
    open,
    closeMemberDialog,
    openDialog,
    openConfirmationDialog,
    setConfirmationDialog,
    handleArchiveUpdate,
    projectRoles,
    applicationRoles,
    openEditProject,
    selectedProjectData,
    handleCreateProjectDialog,
    handleGroups,
    openDuplicateConfirmationDialog,
    setOpenDuplicateConfirmationDialog,
    roles,
    openProjectInfo,
    projectTitleRef,
    overflowActive
  } = useProjectCard({ allProjectsRefetch, studiesData });
  let stateViewer =
    (applicationRoles &&
      applicationRoles[0]?.privileges.includes(
        ROLE_PRIVILEGES.EDIT_PROJECT
      )) || 
    (projectRoles &&
      projectRoles.map((e) => e.scope_id).includes(data.project_id));
  const useStyles = makeStyles((theme) => ({
    tagLabel: {
      margin: "0px 2px 0px 2px",
      width: "90px",
    },
    tagLabelEllipsis: {
      margin: "0px 2px 0px 2px",
      width: "35px",
    },
    seperatorLineStyles: {
      marginTop: "25px",
    },
    buttonStyles: {
      marginBottom: "16px",
      border: `1px solid  ${theme.hv.palette.atmosphere.atmo3}`,
      height: "184px",
      radius: "2px",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      cursor: 'pointer'
    },
    buttonTextStyles: {
      font:'Open Sans',
      fontStyle: "normal",
      fontWeight: 700,
      fontSize: 10,
      lineHeight: 13.42,
      textTransform: "uppercase",
    },
    textStyles: {
      opacity: `${data?.status === projectStatus?.ARCHIVED ? "0.4" : 1}`,
      pointerEvents: `${data?.status === projectStatus?.ARCHIVED ? "auto" : 1}`,
      cursor: `${data?.status === projectStatus?.ARCHIVED ? "default" :"pointer" }`,
      fontSize: '14px',
      fontStyle: 'normal',
      fontWeight: 600,
      lineHeight: '21px',/* 150% */
      letterSpacing: '0.36px',
      color: theme.hv.palette.accent.acce1,
      marginTop: '2px'
    },
    container: {
      display: "flex",
      alignContent: "center",
      justifyContent: "space-between",
      width: '100%',
    },
    activeTextStyles: {
      color: theme.hv.palette.accent.acce2,
    },
    completedTextStyles: {
      color: theme.hv.palette.semantic.sema1,
    },
    topContainer: {
      cursor: "pointer",
      display: "flex",
      alignContent: "center",
    },
    containerZeroPadding: {
      padding: "0% 0%",
      display: "flex",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      height: '60px',
      marginTop: '5px'
    },
    containerLeftPadding: {
      paddingLeft: "2%",
      paddingRight: "0px",
    },
    cardStyle: {
      cursor: 'pointer',
      overflow: "hidden",
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
      padding:"11px 16px 16px 16px",
      "& .HvCard-sema0": {
        display: "none",
      },
      border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
      borderRadius: "6px",
    },
    topContainerElements: {
      padding: "0% 0%",
      display: "flex",
      justifyContent: "flex-start",
    },
    middleContainer: {
      padding: "0% 0%",
      display: "flex",
      flexDirection: "column",
      marginTop: "5px",
    },
    bottomContainer: {
      padding: "0% 0%",
      display: "flex",
      justifyContent: "space-between",
    },
    bottomContainerLeft: {
      display: "flex",
      justifyContent: "flex-start",
      alignItems: "center",
    },
    moreActionsButton: {
      width: "32px",
      height: "32px",
      radius: "2px",
      paddingRight: "4px"
    },
    avatarTextStyles: {
      color: theme.hv.palette.accent.acce1,
      fontStyle: "normal",
      fontWeight: 400,
      lineHeight: '21px',
      textTransform: "uppercase",
      fontSize: 12,
      letterSpacing: '0.36px',
      opacity: `${data?.status === projectStatus?.ARCHIVED ? "0.4" : 1}`,
      pointerEvents: `${data?.status === projectStatus?.ARCHIVED ? "auto" : 1}`,
      cursor: `${data?.status === projectStatus?.ARCHIVED ? "default" :"pointer" }`,
    },
    actionCardStyles: {
      borderTop: 'none',
      padding: "0% 0%",
      alignItems: "center",
      height: "16px",
      justifyContent: "space-between",
    },
    dropDownFocus: {
      zIndex: "99",
      "& li:nth-child(2)": {
        borderBottom: `${
          stateViewer ? `1px solid ${theme.hv.palette.atmosphere.atmo3}` : ""
        }`,
      },
    },
    avatarIcon: {
      opacity: `${data?.status === projectStatus?.ARCHIVED ? "0.4" : 1}`,
      pointerEvents: `${data?.status === projectStatus?.ARCHIVED ? "none" : 1}`,
      minWidth: "21px !important",
      height: "22px !important",
      padding: 4,
      marginLeft: 6,
      borderRadius: 2,
      gap: 4,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      marginTop: 14,
    },
    rightContainer: {
      padding: 0,
      justifyContent: "flex-end",
      marginTop: '5px',
      display: "flex",
      alignItems: 'flex-start'
    },
    fadedTags: {
      opacity: `${data?.status === projectStatus?.ARCHIVED ? "0.4" : 1}`,
    },
    descriptionListStyle: {
      maxWidth: "355px",
      maxHeight: '65px' ,
      overflow: "hidden",
      whiteSpace: "pre-wrap",
      textOverflow: "ellipsis",
      display: "-webkit-box",
      WebkitLineClamp: 2,
      WebkitBoxOrient: "vertical"
    },
    tagDisable: {
      cursor: "default",
    },
    projectTileTooltipText: {
      maxWidth: 400,
      display: "flex",
      alignItems: 'flex-start',
      textAlign: "left",
      justifyContent: "space-between",
      margin: "0 auto",
    }
  }));

  const pageStyles = useStyles();
  const dropDownMenus = !checkPrivileges(roles, ROLE_PRIVILEGES.EDIT_PROJECT)
    ? [
        {
          id: PROJECT_INFO,
          label: <HvOverflowTooltip data={"Project Info"} />,
          icon: <Info />,
        },
      ]
    : data?.status === projectStatus?.ARCHIVED
    ? [
        { id: EDIT_PROJECT, label: t("EDITPROJECT"), icon: <Edit /> },
        {
          id: DUPLICATE_PROJECT,
          label: t("DuplicateProjectLabel"),
          icon: <img alt="" src={ICONS.DUPLICATE} />,
        },
        data.status === projectStatus?.ARCHIVED
          ? {
              id: UNARCHIVE,
              label: <HvOverflowTooltip data={t("UnarchiveLabel")} />,
              icon: <ArchiveDropUp />,
            }
          : {
              id: ARCHIVE,
              label: <HvOverflowTooltip data={t("ArchiveProjectLable")} />,
              icon: <Archives />,
            },
      ]
    : data?.status === projectStatus?.COMPLETED
    ? [
        { id: EDIT_PROJECT, label: t("EDITPROJECT"), icon: <Edit /> },
        {
          id: DUPLICATE_PROJECT,
          label: t("DuplicateProjectLabel"),
          icon: <img alt="" src={ICONS.DUPLICATE} />,
        },
        {
          id: ARCHIVE,
          label: <HvOverflowTooltip data={t("ArchiveProjectLable")} />,
          icon: <Archives />,
        },
      ]
    : [
        { id: EDIT_PROJECT, label: t("EDITPROJECT"), icon: <Edit /> },
        {
          id: DUPLICATE_PROJECT,
          label: t("DuplicateProjectLabel"),
          icon: <img alt="" src={ICONS.DUPLICATE} />,
        },
        data.status === projectStatus?.ARCHIVED
          ? {
              id: UNARCHIVE,
              label: <HvOverflowTooltip data={t("UnarchiveLabel")} />,
              icon: <ArchiveDropUp />,
            }
          : {
              id: ARCHIVE,
              label: <HvOverflowTooltip data={t("ArchiveProjectLable")} />,
              icon: <Archives />,
            },
      ];

  const displayTags = (tagData, maxTagNum) => {
    let tagDetails = [];
    for (let i = 0; i < tagData.length; i++) {
      if (i < maxTagNum - 1) {
        tagDetails.push(
          <HvTag
            label={tagData[i].name + ": " + tagData[i].value}
            className={pageStyles.tagLabel}
          ></HvTag>
        );
      }
      if (i === maxTagNum - 1) {
        tagDetails.push(
          <HvTag label="..." className={pageStyles.tagLabelEllipsis}></HvTag>
        );
        break;
      }
    }
    return tagDetails;
  };
  const generateStatusButtons = (data) => {
    return (
      <div
        className={pageStyles.buttonStyles}
        style={{backgroundColor: data?.project_stage?.background_color}}
        key={data?.project_id}
        onClick={(event) => handleGroups(event, data?.project_stage?.name, data)}
        onKeyDown={() =>{}}
        role="button"
        tabIndex={0}
      >
        <HvTypography
          variant="highlightText"
          className={pageStyles.buttonTextStyles}
          style={{color: data?.project_stage?.fore_color}}
        >{data?.project_stage?.name}</HvTypography>
      </div>
    );
  };
  const handleGroupsCallBack = (event) => {
    handleGroups(event, data?.project_stage?.name, data)
  };
  return (
    <HvCard className={pageStyles.cardStyle}
      onClick={(event) => event.currentTarget === event.target && handleGroups(event, data?.project_stage?.name, data)}
      onKeyDown={() =>{}}
     >
      <HvGrid container spacing={0} className={pageStyles.topContainer}>
        <HvGrid item xs={12} className={pageStyles.topContainer}>
          <HvGrid className={pageStyles.container}  onClick={(event) => event.currentTarget === event.target && handleGroups(event, data?.project_stage?.name, data)}
                  onKeyDown={() => {}}>
            <HvGrid className={pageStyles.containerZeroPadding} onClick={(event) => handleGroups(event, data?.project_stage?.name, data)}
              onKeyDown={() => { }}>
              <div onClick={(event) => handleGroups(event, data?.project_stage?.name, data)}
                onKeyDown={() => { }}
                id={"projectName_" + [data?.project_name]}>
                <div ref={projectTitleRef} className={pageStyles.descriptionListStyle}>
                  <HvTooltip
                    placement="top-start"
                    title={overflowActive ?
                      <HvTypography className={pageStyles.projectTileTooltipText}>{data?.project_name}</HvTypography> : ""}
                  >
                    <HvTypography variant="sTitle" className={pageStyles.textStyles}>{data?.project_name}</HvTypography>
                  </HvTooltip>
                </div>
                <HvTypography
                  onClick={(event) => event.currentTarget === event.target && handleGroups(event, data?.project_stage?.name, data)}
                  onKeyDown={() => { }}
                  id={"avatarShortName_" + [data?.short_name?.toUpperCase()]}
                  variant="highlightText"
                  className={pageStyles.avatarTextStyles}
                >{`${data?.short_name?.toUpperCase()}`}</HvTypography>
              </div>
            </HvGrid>
            <HvGrid className={pageStyles.rightContainer}>
              <HvButton id={"pinnedIcon_" + [data?.project_name]} icon>
                {data?.pinned_projects !== undefined &&
                data?.pinned_projects.length === 0 ? (
                  <Pin
                    onClick={() =>
                      pinningProject(
                        data,
                        pinnedProjectsData,
                        isPinnedClicked,
                        setIsPinnedClicked
                      )
                    }
                  />
                ) : (
                  <PinSelected
                    onClick={(event) =>
                      unPinnningProject(
                        event,
                        data,
                        isPinnedClicked,
                        setIsPinnedClicked
                      )
                    }
                  />
                )}
              </HvButton>
              {
                <HvDropDownMenu
                  className={pageStyles.moreActionsButton}
                  key={data?.project_name}
                  id={data?.project_name}
                  placement="left"
                  onClick={(e, item) => {
                    openPanel(e,item, data, isPinnedClicked, setIsPinnedClicked);
                  }}
                  disablePortal={true}
                  keepOpened={false}
                  dataList={
                    stateViewer ? dropDownMenus : dropDownMenus.slice(0, 2)
                  }
                  onClickOutside={(e) => {
                    setAnchorEl(null);
                  }}
                  onToggle={(e, s) => {
                    setAnchorEl(null);
                  }}
                />
              }
              {openDialog && (
                <ProjectMembers
                  projectId={data.project_id}
                  openDialog={openDialog}
                  closeMemberDialog={closeMemberDialog}
                  projectRoles={projectRoles}
                  applicationRoles={applicationRoles}
                />
              )}
              {(openEditProject || openProjectInfo) && (
                <CreateNewProject
                  handleCreateProjectDialog={handleCreateProjectDialog}
                  selectedProjectData={selectedProjectData}
                  projectId={data?.project_id}
                  openEditProject={openEditProject}
                  openProjectInfo={openProjectInfo}
                  allProjectsRefetch={allProjectsRefetch}

                />
              )}
              <PopperComponent
                panelOpen={open}
                anchorEl={anchorEl}
                setAnchorEl={setAnchorEl}
                data={data}
              />
            </HvGrid>
          </HvGrid>
          {SHOW_TAGS ? (
            <HvGrid className={pageStyles.fadedTags}>
              {displayTags(data && data.tags, MAX_TAGS)}
            </HvGrid>
          ) : (
            <></>
          )}
        </HvGrid>
      </HvGrid>
      <HvCardContent
        className={pageStyles.middleContainer}
        key={data?.project_name}
      >
        {generateStatusButtons(data)}
      </HvCardContent>
      <HvActionBar className={pageStyles.actionCardStyles}
        onClick={(event) => event.currentTarget === event.target && handleGroups(event, data?.project_stage?.name,data)}
        onKeyDown={() =>{}}
        >
        <HvGrid className={pageStyles.bottomContainerLeft}>
          <img alt="" src={ICONS.TIMEMINI}
            onClick={(event) => event.currentTarget === event.target && handleGroups(event, data?.project_stage?.name, data)}
            onKeyDown={() =>{}}
          />
          <HvTypography
            id={"timeAgoText_" + [data?.project_name ? data?.project_name : ""]}
          />
          <HvTimeAgo
            onClick={(event) => event.currentTarget === event.target && handleGroups(event, data?.project_stage?.name, data)}
            onKeyDown={() =>{}}
            locale="en"
            timestamp={
              new Date(data?.updated_at).getTime() ||
              new Date(data?.created_at).getTime()
            }
          />
        </HvGrid>
        {data?.status !== projectStatus?.ACTIVE && <ProjectStatus handleGroupsCallBack={handleGroupsCallBack} data={data} />}
          <div onClick={(event) => handleGroups(event, data?.project_stage?.name, data)}
            onKeyDown={() =>{}}><HvTag
            classes={{ disabled: pageStyles.tagDisable }}
            disabled={data?.visibility === PRIVATE}
            label={data?.visibility}
          /></div>
      </HvActionBar>
      {openConfirmationDialog && (
        <ConfirmationDialogView
          isArchive={true}
          onConfirmation={() => {
            handleArchiveUpdate(data, isPinnedClicked, setIsPinnedClicked);
          }}
          confirmationMsg={openConfirmationDialog}
          setConfirmationMsg={setConfirmationDialog}
          defaultButton={true}
          titleId={"ArchiveConfirmationTitle"}
          messageId={"ArchiveConfirmationMsg"}
        />
      )}
      {openDuplicateConfirmationDialog && (
        <DuplicateProjectDialogView
          projectId={data.project_id}
          confirmationMsg={openDuplicateConfirmationDialog}
          setConfirmationMsg={setOpenDuplicateConfirmationDialog}
          allProjectsRefetch={allProjectsRefetch}
        />
      )}
    </HvCard>
  );
}
ProjectCard.propTypes = {
  data: PropTypes.shape({
    project_name:PropTypes.string,
    status: PropTypes.bool,
    project_id: PropTypes.string,
    project_stage: PropTypes.shape({
      name: PropTypes.string,
      fore_color: PropTypes.string,
      background_color: PropTypes.string,
    })
  })
};

ProjectCard.defaultProps = {};

export default React.memo(ProjectCard);
