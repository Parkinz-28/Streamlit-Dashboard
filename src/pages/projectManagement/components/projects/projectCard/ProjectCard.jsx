import React from "react";
import PropTypes from "prop-types";
import {
  HvButton,
  HvTag,
  HvTypography,
  HvCard,
  HvActionBar,
  HvCardContent,
  HvGrid,
  HvTooltip,
  HvTimeAgo,
  theme,
  HvLoading
} from "@hitachivantara/uikit-react-core";
import {
  Pin,
  PinSelected,
  Archives,
  ArchiveDropUp
} from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";

import { projectStatus } from "@core/enums";
import useProjectCard from "./useProjectCard";
import PopperComponent from "./PopperComponent";
import { ICONS } from "@assets/icons/icons";
import {
  MAX_TAGS,
  UNARCHIVE,
  ARCHIVE,
  DUPLICATE_PROJECT,
  PENDING_VISIBILITY,
  OWNER
} from "@core/constants";
import CreateNewProject from "../../dialogs/createNewProject/createNewProjectView";
import { SHOW_TAGS } from "@core/config";
import DuplicateProjectDialogView from "../../dialogs/duplicateProject/DuplicateProjectDialogView";
import { HvDropDownMenuWrapper } from "@core/controls/Wrappers";
import { AccessData } from "@core/controlAccessIds";
import useControlPermissionService from '@core/controls/useControlPermissionService';
import { css } from "@emotion/css";

function ProjectCard({
  data,
  allProjectsRefetch,
  assignedToYouProjectsRefetch,
  projectRole,
  index,
  display_section,
  isParentAccordionExpanded,
  onProjectArchiveOrUnarchive,
}) {
  const { t } = useTranslation();
  const {
    unPinProject,
    pinProject,
    openPanel,
    anchorEl,
    setAnchorEl,
    open,
    openEditProject,
    selectedProjectData,
    handleCreateProjectDialog,
    handleGroups,
    openDuplicateConfirmationDialog,
    setOpenDuplicateConfirmationDialog,
    openProjectInfo,
    projectTitleRef,
    overflowActive,
    isProjectPinned,
    pinLoading,
    unPinLoading,
  } = useProjectCard({ data, onProjectArchiveOrUnarchive });
  
  const styles = {
    tagLabel: css({
      margin: "0px 2px 0px 2px",
      width: "90px",
    }),
    tagLabelEllipsis: css({
      margin: "0px 2px 0px 2px",
      width: "35px",
    }),
    seperatorLineStyles: css({
      marginTop: "25px",
    }),
    buttonStyles: css({
      marginBottom: "16px",
      border: `1px solid  ${theme.colors.atmo3}`,
      height: "184px",
      radius: "2px",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      cursor: 'pointer'
    }),
    buttonTextStyles: css({
      font:'Open Sans',
      fontStyle: "normal",
      fontWeight: 700,
      fontSize: 10,
      lineHeight: 13.42,
      textTransform: "uppercase",
    }),
    textStyles: css({
      opacity: `${data?.status.toUpperCase() === projectStatus?.Archived.toUpperCase() ? "0.4" : 1}`,
      pointerEvents: `${data?.status.toUpperCase() === projectStatus?.Archived.toUpperCase() ? "auto" : 1}`,
      cursor: `${data?.status.toUpperCase() === projectStatus?.Archived.toUpperCase() ? "default" :"pointer" }`,
      fontSize: '14px',
      fontStyle: 'normal',
      fontWeight: 600,
      lineHeight: '21px',/* 150% */
      letterSpacing: '0.36px',
      color: theme.colors.secondary,
      marginTop: '2px'
    }),
    container: css({
      display: "flex",
      alignContent: "center",
      justifyContent: "space-between",
      width: '100%',
    }),
    activeTextStyles: css({
      color: theme.colors.primary,
    }),
    completedTextStyles: css({
      color: theme.colors.positive,
    }),
    topContainer: css({
      cursor: "pointer",
      display: "flex",
      alignContent: "center",
    }),
    containerZeroPadding: css({
      padding: "0% 0%",
      display: "flex",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      height: '60px',
      marginTop: '5px'
    }),
    containerLeftPadding: css({
      paddingLeft: "2%",
      paddingRight: "0px",
    }),
    cardStyle: css({
      outline:"none",
      cursor: 'pointer',
      overflow: "hidden",
      backgroundColor: theme.colors.atmo1,
      padding:"11px 16px 16px 16px",
      "& .HvCard-sema0": {
        display: "none",
      },
      border: `1px solid ${theme.colors.atmo3}`,
      borderRadius: "6px",
    }),
    topContainerElements: css({
      padding: "0% 0%",
      display: "flex",
      justifyContent: "flex-start",
    }),
    middleContainer: css({
      padding: "0% 0%",
      display: "flex",
      flexDirection: "column",
      marginTop: "5px",
    }),
    bottomContainer: css({
      padding: "0% 0%",
      display: "flex",
      justifyContent: "space-between",
    }),
    bottomContainerLeft: css({
      display: "flex",
      justifyContent: "flex-start",
      alignItems: "center",
    }),
    moreActionsButton: css({
      width: "32px",
      height: "32px",
      radius: "2px",
      paddingRight: "4px"
    }),
    avatarTextStyles: css({
      color: theme.colors.secondary,
      fontStyle: "normal",
      fontWeight: 400,
      lineHeight: '21px',
      textTransform: "uppercase",
      fontSize: 12,
      letterSpacing: '0.36px',
      opacity: `${data?.status.toUpperCase() === projectStatus?.Archived.toUpperCase() ? "0.4" : 1}`,
      pointerEvents: `${data?.status.toUpperCase() === projectStatus?.Archived.toUpperCase() ? "auto" : 1}`,
      cursor: `${data?.status.toUpperCase() === projectStatus?.Archived.toUpperCase() ? "default" :"pointer" }`,
    }),
    actionCardStyles: css({
      borderTop: 'none',
      padding: "0% 0%",
      alignItems: "center",
      height: "16px",
      justifyContent: "space-between",
    }),
    avatarIcon: css({
      opacity: `${data?.status.toUpperCase() === projectStatus?.Archived.toUpperCase() ? "0.4" : 1}`,
      pointerEvents: `${data?.status.toUpperCase() === projectStatus?.Archived.toUpperCase() ? "none" : 1}`,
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
    }),
    rightContainer: css({
      padding: 0,
      justifyContent: "flex-end",
      marginTop: '5px',
      display: "flex",
      alignItems: 'flex-start',
      "& .HvBaseDropdown-container": {
        width: "150px !important"
      }
    }),
    fadedTags: css({
      opacity: `${data?.status.toUpperCase() === projectStatus?.Archived.toUpperCase() ? "0.4" : 1}`,
    }),
    descriptionListStyle: css({
      maxWidth: "355px",
      maxHeight: '65px' ,
      overflow: "hidden",
      whiteSpace: "pre-wrap",
      textOverflow: "ellipsis",
      display: "-webkit-box",
      WebkitLineClamp: 2,
      WebkitBoxOrient: "vertical"
    }),
    tagDisable: css({
      color: theme.colors.secondary,
      cursor: "default",
    }),
    projectTileTooltipText: css({
      maxWidth: 400,
      display: "flex",
      alignItems: 'flex-start',
      textAlign: "left",
      justifyContent: "space-between",
      margin: "0 auto",
    }),
    loadingIcon: css({
      padding: "6px"
    })
  };

  const pageStyles = styles;
  const { userRolePermissions, getControlPermissionWithoutContextOutdated}=useControlPermissionService();
  const hasAccessPermissionMoreOption = getControlPermissionWithoutContextOutdated(AccessData.projectCardMoreOption.accessId);
  const { isSuperAdmin } = userRolePermissions;

  const projectStatusData = (status) => {
    return status.toUpperCase() === projectStatus?.Archived.toUpperCase()
    ? {
        id: UNARCHIVE,
        label: t("Projects.UnarchiveLabel"),
        icon: <ArchiveDropUp />,
      }
    : {
        id: ARCHIVE,
        label: t("Projects.Archive"),
        icon: <Archives />,
      }
  }

  const duplicateProjectMenuBtn = {
    id: DUPLICATE_PROJECT,
    label: t("Projects.DuplicateProjectLabel"),
    icon: <div><img alt="" src={ICONS.DUPLICATE} /></div>,
  }
 
  let dropDownMenus = [];
  if(data?.status !== projectStatus?.Archived.toUpperCase()) {
    dropDownMenus = [duplicateProjectMenuBtn];
  }
  if(projectRole === OWNER || isSuperAdmin){
    dropDownMenus = [...dropDownMenus, projectStatusData(data.status)]
  }
  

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
          variant="label"
          className={pageStyles.buttonTextStyles}
          style={{color: data?.project_stage?.fore_color}}
        >{data?.project_stage?.name}</HvTypography>
      </div>
    );
  };
/**
 * 
 * returns loading icon if pinning/unpinning api is in progress else pinned icon/unpinned icon based on project pinned status
 */
  const showPinIcon = () => {
    if(pinLoading || unPinLoading){
      return <HvLoading className={pageStyles.loadingIcon} small />
    }
    return (
      !isProjectPinned ? (
        <Pin id="pinned-icon"
          onClick={() =>
            pinProject(
              data
            )
          }
        />
      ) : (
        <PinSelected
          onClick={(event) =>
            unPinProject(
              event,
              data
            )
          }
        />
      )
    )
  }
 
  return (
    <HvCard className={pageStyles.cardStyle}
      id= "allProjectCard"
      statusColor="none"
      onClick={(event) => event.currentTarget === event.target && handleGroups(event, data?.project_stage?.name, data)}
      onKeyDown={() =>{}} 
     >
      <HvGrid container spacing={0} className={pageStyles.topContainer}>
        <HvGrid item xs={12} className={pageStyles.topContainer}>
          <HvGrid className={pageStyles.container}  onClick={(event) => event.currentTarget === event.target && handleGroups(event, data?.project_stage?.name, data)}
                  onKeyDown={() => {}} >
            <HvGrid className={pageStyles.containerZeroPadding} onClick={(event) => handleGroups(event, data?.project_stage?.name, data)} 
              onKeyDown={() => { }}>
              <div onClick={(event) => handleGroups(event, data?.project_stage?.name, data)}
                onKeyDown={() => { }}
                id={"projectName_" + [data?.project_name]}>
                <div ref={projectTitleRef} className={pageStyles.descriptionListStyle} id="projectName-description">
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
                  variant="label"
                  className={pageStyles.avatarTextStyles}
                >{`${data?.short_name?.toUpperCase()}`}</HvTypography>
              </div>
            </HvGrid>
            <HvGrid className={pageStyles.rightContainer}>
              {data.status.toUpperCase() !== projectStatus?.Archived.toUpperCase() &&
                <HvButton id={"pinnedIcon_" + [data?.project_name]} icon>
                  {showPinIcon()}
                </HvButton>
              }
              {
                dropDownMenus.length && hasAccessPermissionMoreOption && isParentAccordionExpanded ?
                  <HvDropDownMenuWrapper
                    className={pageStyles.moreActionsButton}
                    key={data?.project_name}
                    id={display_section + "-projectcard-dropdownmenu-" + index}
                    placement="left"
                    onClick={(e, item) => {
                      openPanel(e, item, data)
                    }}
                    disablePortal={true}
                    keepOpened={false}
                    dataList={dropDownMenus}
                    onClickOutside={(e) => {
                      setAnchorEl(null);
                    }}
                    onToggle={(e, s) => {
                      setAnchorEl(null);
                    }}
                  /> : null
              }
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
                data={data}
              />
            </HvGrid>
          </HvGrid>
          {SHOW_TAGS ? (
            <HvGrid className={pageStyles.fadedTags} >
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
        <HvGrid className={pageStyles.bottomContainerLeft} >
          <img alt="" src={ICONS.TIMEMINI} 
            onClick={(event) => event.currentTarget === event.target && handleGroups(event, data?.project_stage?.name, data)}
            onKeyDown={() =>{}}
          />
          <HvTypography
            id={"timeAgoText_" + [data?.project_name]}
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
        <div onClick={(event) => handleGroups(event, data?.project_stage?.name, data)}
          onKeyDown={() => { }}>
          <HvTag
            classes={{ disabled: pageStyles.tagDisable }}
            disabled={PENDING_VISIBILITY.includes(data?.visibility)}
            label={data?.visibility}
          />
        </div>
      </HvActionBar>
      {openDuplicateConfirmationDialog && (
        <DuplicateProjectDialogView
          projectId={data.project_id}
          confirmationMsg={openDuplicateConfirmationDialog}
          setConfirmationMsg={setOpenDuplicateConfirmationDialog}
          allProjectsRefetch={allProjectsRefetch}
          assignedToYouProjectsRefetch={assignedToYouProjectsRefetch}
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
    }),
    projectRole: PropTypes.string
  }),
  index: PropTypes.number,
  display_section: PropTypes.string,
  isParentAccordionExpanded: PropTypes.bool,
  onProjectArchiveOrUnarchive: PropTypes.func
};

export default React.memo(ProjectCard);
