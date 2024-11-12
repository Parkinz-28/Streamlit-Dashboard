import React from "react";
import {
  HvButton,
  HvCard,
  HvCardContent,
  HvCardHeader,
  HvCardMedia,
  HvDropDownMenu,
  HvLoading,
  HvSimpleGrid,
  HvTypography,
  HvContainer,
  HvTag,
  HvTooltip,
  HvOverflowTooltip,
  theme
} from "@hitachivantara/uikit-react-core";
import { t } from "i18next";
import { ICONS } from "@assets/icons/icons";
import Breadcrumbs from '@mui/material/Breadcrumbs';
import useProjectDashboard from "./useProjectDashboard";
import {
  Tool,
  Archives,
  Reset,
  ArchiveDropUp,
  Forwards,
  Home,
  LogOut
} from "@hitachivantara/uikit-react-icons";
import { projectStatus } from "@core/enums";
import { v4 as uuidv4 } from "uuid";
import { CreateNewProject } from "@pages/projectManagement/components";
import { PROJECT_HISTORY, PENDING_VISIBILITY, HARMONICS_STUDY, ARCHIVED ,UNARCHIVE, EXIT_PROJECT, OWNER} from "@core/constants";
import SelectStageDialog from "./dialog/SelectStageDialog";
import ProjectMemberDialog from "./dialog/ProjectMemberDialog";
import { AccessData } from "@core/controlAccessIds";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { css } from "@emotion/css";

const ProjectDashboard = (props) => {

  const {
    loadingPage,
    selectedStudies,
    handleStudyCardClick,
    projectInfo,
    redirectToAllProject,
    openEditProject,
    handleCreateProjectDialog,
    selectedProjectData,
    handleProjectConfig,
    openPanel,
    openStageWindow,
    openStagePopUp,
    setOpenStageWindow,
    viewPublish,
    handleProjectMember,
    openProjectMemberWindow,
    closeMemberDialog,
    isProjectMember,
    projectRole
  } = useProjectDashboard(props);

  const styles = {
    studyLabel: css({
      fontSize: "16px",
      lineHeight: "24px",
      fontWeight: 400,
      color: theme.colors.secondary,
      padding: "16px 0 0 10px",
    }),
    cardStyle: css({
      background: theme.colors.atmo1,
      "& .HvCardContent-content:last-child": {
        padding: "10px 8px 8px 16px",
        height: 90,
      },
      "& .HvCardHeader-root": {
        padding: 8,
      },
      height: "auto",
      width: "100%",
      borderRadius: 4,
      "& .HvCard-semanticContainer": {
        display: "none",
      },
      "&:hover": {
        cursor: "pointer",
      },
    }),
    cardHeaderStyle: css({
      display: "flex",
    }),
    cardContentStyle: css({
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
    }),
    container: css({
      gap: 14,
      display: "grid",
      boxSizing: "border-box",
      margin: "10px 10px",
      "@media (min-width: 600px)": {
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
      },
      "@media (min-width: 755px)": {
        gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
      },
      "@media (min-width: 980px)": {
        gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
      },
      "@media (min-width: 1180px)": {
        gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
      },
    }),
    templateIconStyle: css({
      width: 80,
      transform: "translate(-50%, 10px)",
      top: "50%",
      left: "50%",
      position: "relative",
    }),
    templateName: css({
      wordBreak: "break-word",
      marginBottom: 6,
      width: '97%'
    }),
    infoIcon: css({
      display: "flex",
      marginLeft: "4px",
    }),
    appBorder: css({
      boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
      alignItems: "center",
      backgroundColor: theme.colors.atmo1,
      maxWidth: "100%",
      padding: "16px",
    }),
    displayProjectName: css({
      fontSize: "20px",
      fontWeight: 400,
      lineHeight: "30px",
      color: theme.colors.secondary,
      display: "flex",
      alignItems: "center",
    }),
    displayName: css({
      fontSize: "20px",
      fontWeight: 400,
      maxWidth: "250px",
      lineHeight: "30px",
      color: theme.colors.secondary,
      "@media (max-width: 767px)": {
        maxWidth: "150px"
      },
      "@media (min-width: 980px)": {
        maxWidth: "100%"
      },
      
    }),
    fadedStyle: css({
      fontSize: "20px",
      fontWeight: 400,
      lineHeight: "30px",
      color: theme.colors.secondary,
      display: "flex",
      alignItems: "center",
      opacity: 0.4,
      cursor: "default",
    }),
    moreActionsButton: css({
      transform: "rotate(0deg)",
    }),
    headerBarContent: css({
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      "& .MuiBreadcrumbs-separator":{
        marginLeft:"0px"
      }
    }),
    tagDisable: css({
      cursor: "default",
    }),
    projectMember: css({
      margin: "0px 10px 0px 10px"
    }),
    loadingStyle: css({
      position:'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      justifyContent:'center',
      alignItems: 'center'
    }),
    shortName: css({
      color: theme.colors.secondary,
      margin: "0 10px",
      height: 20,
      width: "auto",
      padding: "1px 4px",
      borderRadius: "2px",
      fontWeight: 400,
      lineHeight: '21px',
      fontSize: 14,
      letterSpacing: 0.36,
    }),
    splitter: css({
      borderLeft: `2px solid ${theme.colors.atmo3}`,
      margin: "0 16px",
      padding: 0,
      minWidth: 2,
    }),
    archiveBtn: css({
      cursor: "default",
    }),
    noAccessPermission: css({
      fontSize: '12px',
      fontWeight: 700,
      marginRight: '10px',
      borderRadius: "2px",
      cursor: "default !important"
    }),
    haveAccessPermission: css({
      fontSize: '12px',
      fontWeight: 700,
      marginRight: '10px',
      borderRadius: "2px",
      "&:hover": {
        filter: "brightness(95%)"
      }
    }),
    stageBtnArchived: css({
      fontSize: '12px',
      fontWeight: 700,
      marginRight: '10px',
      cursor: 'not-allowed',
      "&:hover": {
        background: theme.colors.atmo3,
        },
    }),
    emptyName:css({
      paddingTop:'23px'
    }),
    statusTag: css({
      margin: '3px 0 0 5px'
    }),
    optionStyle: css({
      width: "150px",
      lineHeight: "33px"
    }),
    leaveProjectbtnStyle: css({
      width: "150px",
      lineHeight: "33px",
      color: theme.colors.negative,
      borderTop:  `2px solid ${theme.colors.atmo2}`,
    }),
    publishDetails: css({
      display:'flex',
      justifyContent:'center',
      height:'20px'
    }),
    publishedVersion: css({
      paddingTop: '10px',
      fontSize: '12px',
      fontWeight: 400,
      color: theme.colors.positive
    }),
    publishedOutput: css({
      padding: '10px 0 0 5px',
      fontSize: '10px',
      fontWeight: 700,
      color: theme.colors.positive
    }),
    obsoleteVersion: css({
      paddingTop: '10px',
      fontSize: '12px',
      fontWeight: 400,
      color: theme.colors.negative
    }),
    obsoleteOutput: css({
      padding: '10px 0 0 5px',
      fontSize: '10px',
      fontWeight: 700,
      color: theme.colors.negative
    }),
    obsoleteText: css({
      fontSize:'12px',
      fontWeight: 400,
      color: `${theme.colors.negative} !important`
    }),
    obsoleteIcon: css({
      padding: '10px 0 0 5px'
    }),
    versionDetails: css({
      height:'20px'
    }),
    homeButton:css({
      padding:"0px",
      minWidth:"0px",
      "& .HvButton-startIcon":{
        marginLeft: "0px"
      } 
    }),
    dashboardRight: css({
      display: "flex",
      "& .HvBaseDropdown-root":{
        "& .HvBaseDropdown-panel":{
                width: 235
              }
              }
    })
  };

  const classes = styles;
  const uid = uuidv4();
  const { userRolePermissions, getControlPermissionWithoutContextOutdated }=useControlPermissionService();
  const hasAccessPermission = getControlPermissionWithoutContextOutdated(AccessData.stageButton.accessId);
  const { isSuperAdmin, isViewer } = userRolePermissions;

  const breakPointsArray = [
    { minWidth: 1180, cols: 4, spacing: "md" },
    { minWidth: 980, cols: 3, spacing: "md" },
    { minWidth: 755, cols: 2, spacing: "sm" },
    { minWidth: 600, cols: 1, spacing: "sm" },
  ];

  const projectHistoryButton = {
    id: PROJECT_HISTORY,
    label: <HvTypography className={classes.optionStyle}>{t("ProjectHistoryLabel")}</HvTypography>,
    icon: <Reset />,
  }
  const leaveProjectButton = {
    id: EXIT_PROJECT,
    label: <HvTypography className={classes.leaveProjectbtnStyle}>{t("LeaveProjectMenu")}</HvTypography>,
    icon: <LogOut color= {theme.colors.negative }/>,
  };

  const unArchivedButton = {
    id: UNARCHIVE,
    label: <HvTypography className={classes.optionStyle} id="unarchive-label">{t("UnarchiveLabel")}</HvTypography>,
    icon: <ArchiveDropUp />,
  }
  const archivedButton= {
    id: ARCHIVED,
    label: <HvTypography className={classes.optionStyle} id="archive-label">{t("Archive")}</HvTypography>,
    icon: <Archives />,
  }

  const isArchived = projectInfo?.projectStatus?.toUpperCase() === projectStatus?.Archived?.toUpperCase();
  let dropDownMenus = [projectHistoryButton];  
  if(isSuperAdmin || isProjectMember){
    if(isSuperAdmin || (!isViewer && projectRole === OWNER)){
      const archiveUnArchive = isArchived ? unArchivedButton : archivedButton;
      dropDownMenus = [...dropDownMenus, archiveUnArchive]
    }
    if(isProjectMember){
      dropDownMenus=[...dropDownMenus,leaveProjectButton]
    }
  }

  return (
    <>
      {loadingPage ? (
        <HvLoading id="loading" className={classes.loadingStyle}></HvLoading>
      ) : (
        <>
          <HvContainer id="header-container" className={classes.appBorder} disableGutters={true}>
            <div id="header-bar" className={classes.headerBarContent}>
              <Breadcrumbs separator={<Forwards />} fontSize="small"  aria-label="breadcrumb" id="breadCrumbs-forward">
                <HvButton className={classes.homeButton} onClick={() => redirectToAllProject()} variant="secondaryGhost" startIcon = {<Home />} id="home-icon" />
                <div>
                <HvTypography
                  className={classes.displayProjectName}
                  variant="highlight"
                  id="project-name"
                >
                  <HvOverflowTooltip  className={projectInfo?.projectStatus?.toUpperCase() === projectStatus?.Archived?.toUpperCase()
                      ? classes.fadedStyle: classes.displayName} data = {projectInfo?.projectName} placement= "top" ></HvOverflowTooltip>
                  <HvTypography variant="highlight" id="short-name" className={classes.shortName}>
                    {projectInfo?.shortName?.toUpperCase()}
                  </HvTypography>
                  <HvTag
                    classes={{ disabled: classes.tagDisable }}
                    disabled={PENDING_VISIBILITY.includes(projectInfo?.visibility)}
                    label={projectInfo?.visibility}
                    id="visibility-tag"
                    className={classes.statusTag}
                  />
                </HvTypography>
                </div>
              </Breadcrumbs>
              <div className={classes.dashboardRight}>
                <HvButton
                  variant="secondaryGhost"
                  startIcon={<Tool />}
                  onClick={() => handleProjectConfig()}
                  id="config-button"
                >
                  {t("Configuration")}
                </HvButton>
                <HvButton
                  variant="secondaryGhost"
                  startIcon={<img alt="users" src={ICONS.MEMBERS} className={classes.projectMember} />}
                  onClick={() => handleProjectMember()}
                  id="member-button"
                >
                  {t("UsersFilter")}
                </HvButton>
                <div
                  className={classes.splitter}
                  id="splitter"
                ></div>
                {projectInfo?.projectStatus?.toUpperCase() === projectStatus?.Archived?.toUpperCase() && (
                  <HvButton
                    className={classes.archiveBtn}
                    variant="semantic"
                    startIcon={<Archives />}
                    id="archive-btn"
                  >
                    {t("ArchivedLabel")}
                  </HvButton>
                )}
                 {
                 <HvButton
                  className={projectInfo?.projectStatus !== ARCHIVED ? (
                    hasAccessPermission ? classes.haveAccessPermission : classes.noAccessPermission) : classes.stageBtnArchived}
                  onClick={() => {
                    if (projectInfo?.projectStatus !== ARCHIVED) {
                      openStagePopUp();
                    }
                  }}
                  disabled = {!hasAccessPermission}
                  style={{
                    background: projectInfo?.projectStage?.background_color,
                    color: projectInfo?.projectStage?.fore_color,
                  }}
                  variant="secondaryGhost"
                  id="stage-button"
                >
                  {projectInfo?.groupName}
                </HvButton>
                  }
                <HvDropDownMenu
                  className={classes.moreActionsButton}
                  placement="left"
                  onClick={(e, item) => {
                    openPanel(item);
                  }}
                  onContainerCreation={()=>{}}
                  disablePortal={true}
                  keepOpened={false}
                  dataList={dropDownMenus}
                  id="project-dropdown-menus"
                />
              </div>
            </div>
          </HvContainer>
          <div id="studies-text" className={classes.studyLabel}>
            {t("Studies")}
          </div>
          <HvSimpleGrid
            className={classes.container}
            breakpoints={breakPointsArray}
            key={uid}
          >
            {selectedStudies?.map((item) => {
              return (
                <HvCard
                  className={classes.cardStyle}
                  onClick={() => handleStudyCardClick(item)}
                  id="study-card"
                >
                  <div className={classes.versionDetails}>
                  {
                      viewPublish?.view_published_data?.map((pitem, index) => {
                        const isContextOutdated = pitem?.workspace?.is_context_outdated;
                        const versionNum = isContextOutdated ? classes.obsoleteVersion : classes.publishedVersion;
                        const outputStatus = isContextOutdated ? classes.obsoleteOutput : classes.publishedOutput;
                        const iconImage = isContextOutdated ? classes.obsoleteIcon : '';
                        if (pitem?.is_current_published === false) { return "" }
                        else {
                          return pitem?.study_name === item?.short_name ?
                          <>
                          <HvTooltip title={isContextOutdated ? 
                            <HvTypography className={classes.obsoleteText}>
                              {t('CanvasObsolete')}
                            </HvTypography> : ''
                          }>
                              <div className={classes.publishDetails}>
                              <div className={versionNum}>{`${t('Version')} ${pitem?.version_num}`}</div>
                              <div className={outputStatus}>{pitem?.output_status}</div>
                              <div className={iconImage}><img src={isContextOutdated ? ICONS.OBSOLETEROCKET : ICONS.PUBLISHED} alt=""/></div>
                              </div>
                              </HvTooltip> </>: ""
                        }
                      })
                    }
                  </div>
                  <HvCardHeader
                    classes={{ title: classes.cardHeaderStyle }}
                    title={
                      <>
                        <HvCardMedia
                          className={classes.templateIconStyle}
                          component="img"
                          image={ICONS.TEMPLATEICON}
                        />
                      </>
                    }
                    id="card-header"
                  ></HvCardHeader>
                  <HvCardContent id="card-content" className={classes.cardContentStyle}>
                    
                    {
                      item?.short_name === HARMONICS_STUDY ? <HvTypography className={classes.emptyName}></HvTypography>
                      :
                    <HvTypography
                      variant="label"
                      className={classes.templateName}
                      id="study-short-name"
                    >
                      {item?.short_name}
                    </HvTypography>
                    }
                    <HvTypography
                      variant="label"
                      className={classes.templateName}
                      id="study-desc"
                    >
                      {item?.name}
                    </HvTypography>
                  </HvCardContent>
                </HvCard>
              );
            })}
          </HvSimpleGrid>
          {openEditProject && (
            <CreateNewProject
              handleCreateProjectDialog={handleCreateProjectDialog}
              selectedProjectData={selectedProjectData}
              projectId={projectInfo?.projectId}
              openEditProject={openEditProject}
              isProjectConfigClick={true}
            />
          )}
          {openStageWindow && (
            <SelectStageDialog
              openStageWindow={openStageWindow}
              setOpenStageWindow={setOpenStageWindow}
            />
          )}
          {openProjectMemberWindow && (
            <ProjectMemberDialog
              openProjectMemberWindow={openProjectMemberWindow}
              closeMemberDialog={closeMemberDialog}
              archived = {projectInfo?.projectStatus}
            />
          )}
        </>
      )}
    </>
  );
};

export default React.memo(ProjectDashboard);
