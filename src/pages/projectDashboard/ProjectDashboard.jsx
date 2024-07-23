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
} from "@hitachivantara/uikit-react-core";
import { makeStyles, useTheme } from "@mui/styles";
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
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";

import { v4 as uuidv4 } from "uuid";
import { CreateNewProject } from "@pages/projectManagement/components";
import { PROJECT_HISTORY, ARCHIVE, UNARCHIVE, ROLE_PRIVILEGES, PRIVATE, HARMONICS_STUDY, ARCHIVED , EXIT_PROJECT} from "@core/constants";
import { checkPrivileges } from "@core/utilities/privileges";
import HistoryDialogView from "@components/HistoryDialog/HistoryDialogView";
import SelectStageDialog from "./dialog/SelectStageDialog";
import ProjectMemberDialog from "./dialog/ProjectMemberDialog";
import RequestToJoinProject from "./dialog/RequestToJoin/RequestToJoinProject";

const ProjectDashboard = (props) => {
  const theme = useTheme();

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
    openConfirmationModal,
    setOpenConfirmationModal,
    handleArchiveUpdate,
    roles,
    openHistoryDialog,
    closeHistoryDialog,
    openStageWindow,
    openStagePopUp,
    setOpenStageWindow,
    openProjectHistory,
    auditData,
    auditLastSeen,
    auditInitialData,
    auditResponse,
    viewPublish,
    openLeaveProject,
    setOpenLeaveProject,
    handleLeaveProject,
    handleProjectMember,
    openProjectMemberWindow,
    closeMemberDialog,
    isLoading,
    setIsLoading,
    toggleJoinProjectDialog,
    setToggleJoinProjectDialog,
    openJoinProjectDialogHandler
  } = useProjectDashboard(props);

  const useStyles = makeStyles((theme) => ({
    studyLabel: {
      fontSize: "16px",
      lineHeight: "24px",
      fontWeight: 400,
      color: theme.hv.palette.accent.acce1,
      padding: "16px 0 0 10px",
    },
    cardStyle: {
      background: theme.hv.palette.atmosphere.atmo1,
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
    },
    cardHeaderStyle: {
      display: "flex",
    },
    cardContentStyle: {
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
    },
    container: {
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
    },
    templateIconStyle: {
      width: 80,
      transform: "translate(-50%, 10px)",
      top: "50%",
      left: "50%",
      position: "relative",
    },
    templateName: {
      wordBreak: "break-word",
      marginBottom: 6,
      width: '97%'
    },
    infoIcon: {
      display: "flex",
      marginLeft: "4px",
    },
    appBorder: {
      boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
      alignItems: "center",
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
      maxWidth: "100%",
      padding: "16px",
    },
    displayProjectName: {
      fontSize: "20px",
      fontWeight: 400,
      lineHeight: "30px",
      color: theme.hv.palette.accent.acce1,
      display: "flex",
      alignItems: "center",
    },
    displayName: {
      fontSize: "20px",
      fontWeight: 400,
      maxWidth: "250px",
      lineHeight: "30px",
      color: theme.hv.palette.accent.acce1,
      "@media (max-width: 767px)": {
        maxWidth: "150px"
      },
      "@media (min-width: 980px)": {
        maxWidth: "100%"
      },
      
    },
    fadedStyle: {
      fontSize: "20px",
      fontWeight: 400,
      lineHeight: "30px",
      color: theme.hv.palette.accent.acce1,
      display: "flex",
      alignItems: "center",
      opacity: 0.4,
      cursor: "default",
    },
    moreActionsButton: {
      transform: "rotate(0deg)",
    },
    headerBarContent: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      "& .MuiBreadcrumbs-separator":{
        marginLeft:"0px"
      }
    },
    tagDisable: {
      cursor: "default",
    },
    projectMember: {
      margin: "0px 10px 0px 10px"
    },
    loadingStyle: {
      position:'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      justifyContent:'center',
      alignItems: 'center'
    },
    shortName: {
      color: theme.hv.palette.accent.acce1,
      margin: "0 10px",
      height: 20,
      width: "auto",
      padding: "1px 4px",
      borderRadius: "2px",
      fontWeight: 400,
      lineHeight: '21px',
      fontSize: 14,
      letterSpacing: 0.36,
    },
    splitter: {
      borderLeft: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
      margin: "0 16px",
      padding: 0,
      minWidth: 2,
    },
    archiveBtn: {
      cursor: "default",
    },
    stagingBtn: {
      fontSize: '12px',
      fontWeight: 700,
      marginRight: '10px',
      "&:hover": {
        background: theme.hv.palette.atmosphere.atmo3,
      },
    },
    stageBtnArchived: {
      fontSize: '12px',
      fontWeight: 700,
      marginRight: '10px',
      cursor: 'not-allowed',
      "&:hover": {
        background: theme.hv.palette.atmosphere.atmo3,
        },
    },
    emptyName:{
      paddingTop:'23px'
    },
    statusTag: {
      margin: '3px 0 0 5px'
    },
    optionStyle: {
      width: "150px",
      lineHeight: "33px"
    },
    leaveProjectbtnStyle: {
      width: "150px",
      lineHeight: "33px",
      color: theme.hv.palette.semantic.sema4,
      borderTop:  `2px solid ${theme.hv.palette.atmosphere.atmo2}`,
    },
    publishDetails: {
      display:'flex',
      justifyContent:'center',
      height:'20px'
    },
    publishedVersion: {
      paddingTop: '10px',
      fontSize: '12px',
      fontWeight: 400,
      color: theme.hv.palette.semantic.sema1
    },
    publishedOutput: {
      padding: '10px 0 0 5px',
      fontSize: '10px',
      fontWeight: 700,
      color: theme.hv.palette.semantic.sema1
    },
    obsoleteVersion: {
      paddingTop: '10px',
      fontSize: '12px',
      fontWeight: 400,
      color: theme.hv.palette.semantic.sema4
    },
    obsoleteOutput: {
      padding: '10px 0 0 5px',
      fontSize: '10px',
      fontWeight: 700,
      color: theme.hv.palette.semantic.sema4
    },
    obsoleteText: {
      fontSize:'12px',
      fontWeight: 400,
      color: `${theme.hv.palette.semantic.sema4} !important`
    },
    obsoleteIcon: {
      padding: '10px 0 0 5px'
    },
    versionDetails: {
      height:'20px'
    },
    homeButton:{
      padding:"0px",
      minWidth:"0px",
      "& .HvButton-startIcon":{
        marginLeft: "0px"
      } 
    },
  }));

  const classes = useStyles();
  const uid = uuidv4();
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
    icon: <LogOut color= {theme.hv.palette.semantic.sema4 }/>,
  }

  const dropDownMenus = !checkPrivileges(roles, ROLE_PRIVILEGES.EDIT_PROJECT)
  ? [
    projectHistoryButton,
    leaveProjectButton
    ]
    :
  [
    projectHistoryButton,
    projectInfo?.projectStatus.toUpperCase() === projectStatus?.Archived.toUpperCase()
      ? {
          id: UNARCHIVE,
          label: <HvTypography className={classes.optionStyle}>{t("UnarchiveLabel")}</HvTypography>,
          icon: <ArchiveDropUp />,
        }
      : {
          id: ARCHIVE,
          label: <HvTypography className={classes.optionStyle}>{t("Archive")}</HvTypography>,
          icon: <Archives />,
        },
     
        leaveProjectButton,
  ];

  return (
    <>
      {loadingPage ? (
        <HvLoading id="loading" className={classes.loadingStyle}></HvLoading>
      ) : (
        <>
          <HvContainer className={classes.appBorder} disableGutters={true}>
            <div id="header-bar" className={classes.headerBarContent}>
              <Breadcrumbs separator={<Forwards />} fontSize="small"  aria-label="breadcrumb">
                <HvButton className={classes.homeButton} onClick={() => redirectToAllProject()} variant="ghost" startIcon = {<Home />} />
                <div>
                <HvTypography
                  className={classes.displayProjectName}
                  variant="highlight"
                  id="project-name"
                >
                  <HvOverflowTooltip  className={projectInfo?.projectStatus.toUpperCase() === projectStatus?.Archived.toUpperCase()
                      ? classes.fadedStyle: classes.displayName} data = {projectInfo?.projectName} placement= "top" ></HvOverflowTooltip>
                  <HvTypography variant="highlight" id="short-name" className={classes.shortName}>
                    {projectInfo?.shortName?.toUpperCase()}
                  </HvTypography>
                  <HvTag
                    classes={{ disabled: classes.tagDisable }}
                    disabled={projectInfo?.visibility === PRIVATE}
                    label={projectInfo?.visibility}
                    id="visibility-tag"
                    className={classes.statusTag}
                  />
                </HvTypography>
                </div>
              </Breadcrumbs>
              <div>
                <HvButton
                  variant="ghost"
                  startIcon={<Tool />}
                  onClick={() => handleProjectConfig()}
                  id="config-button"
                >
                  {t("Configuration")}
                </HvButton>
                <HvButton
                  variant="ghost"
                  startIcon={<img alt="users" src={ICONS.MEMBERS} className={classes.projectMember} />}
                  onClick={() => handleProjectMember()}
                  id="config-button"
                >
                  {t("UsersFilter")}
                </HvButton>
                <HvButton
                  category="semantic"
                  className={classes.splitter}
                  id="splitter"
                ></HvButton>
                {projectInfo?.projectStatus.toUpperCase() === projectStatus?.Archived.toUpperCase() && (
                  <HvButton
                    className={classes.archiveBtn}
                    category="semantic"
                    startIcon={<Archives />}
                    id="archive-btn"
                  >
                    {t("ArchivedLabel")}
                  </HvButton>
                )}
                 <HvButton
                  className={projectInfo?.projectStatus !== ARCHIVED ? classes.stagingBtn : classes.stageBtnArchived}
                  disabled={
                    !checkPrivileges(roles, ROLE_PRIVILEGES.EDIT_PROJECT)
                  }
                  onClick={() => {
                    if (projectInfo?.projectStatus !== ARCHIVED) {
                      openStagePopUp();
                    }
                  }}
                  style={{
                    background: projectInfo?.projectStage?.background_color,
                    color: projectInfo?.projectStage?.fore_color,
                  }}
                  id="stage-button"
                >
                  {projectInfo?.groupName}
                </HvButton>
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
                  id="dropdown-menus"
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
                      variant="highlightText"
                      className={classes.templateName}
                      id="study-short-name"
                    >
                      {item?.short_name}
                    </HvTypography>
                    }
                    <HvTypography
                      variant="highlightText"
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
          {openConfirmationModal && (
            <ConfirmationDialogView
              isArchive={true}
              onConfirmation={() => {
                handleArchiveUpdate();
              }}
              confirmationMsg={openConfirmationModal}
              setConfirmationMsg={setOpenConfirmationModal}
              defaultButton={true}
              titleId={"ArchiveConfirmationTitle"}
              messageId={"ArchiveConfirmationMsg"}
            />
          )}
          {openHistoryDialog && (
            <HistoryDialogView
              openHistoryDialog={openHistoryDialog}
              closeHistoryDialog={closeHistoryDialog}
              title={t("ProjectHistoryLabel")}
              openProjectHistory={openProjectHistory}
              auditData={auditData}
              auditLastSeen={auditLastSeen}
              auditInitialData={auditInitialData}
              auditResponse={auditResponse}
            />
          )}
          {openLeaveProject && (
            <ConfirmationDialogView 
              confirmationMsg={openLeaveProject}
              onConfirmation={() => {
                handleLeaveProject();
              }}
              setConfirmationMsg={setOpenLeaveProject}
              defaultButton={true}
              showLeaveButton={true}
              titleId={"LeaveProject"}
              messageId={"LeaveProjectMsg"}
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
              isLoading={isLoading}
              setIsLoading={setIsLoading}
              archived = {projectInfo?.projectStatus}
              openJoinProjectDialogHandler={openJoinProjectDialogHandler}
            />
          )}
          {toggleJoinProjectDialog && (
            <RequestToJoinProject
              toggleJoinProjectDialog={toggleJoinProjectDialog}
              setToggleJoinProjectDialog={setToggleJoinProjectDialog}
            />
          )}
        </>
      )}
    </>
  );
};

export default React.memo(ProjectDashboard);
