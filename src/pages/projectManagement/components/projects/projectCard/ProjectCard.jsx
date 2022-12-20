import { HvAvatar, HvButton, HvContainer, HvTag, HvTypography, HvCard, HvBadge, HvFilterGroup, HvDropDownMenu, HvActionBar, HvCardContent, HvCardHeader, HvGrid } from '@hitachivantara/uikit-react-core'
import { Pin, Pause, PinSelected, People, Info, Archives, Play, ArchiveDropUp } from "@hitachivantara/uikit-react-icons"
import React, { useRef } from 'react'
import { makeStyles } from '@mui/styles'
import { useTranslation } from 'react-i18next'
import { projectStatus } from "../../../../../core/enums"
import useProjectCard from './useProjectCard'
import PopperComponent from "./PopperComponent";
import { ICONS } from "../../../../../assets/icons/icons"
import { HvTimeAgo } from "@hitachivantara/uikit-react-lab"
import { MAX_TAGS, INFO, MEMBER, UNARCHIVE, ARCHIVE, ON_HOLD_ID } from "./../../../../../core/constants";
import { SnackBarView } from "../../../../../components";
import ProjectMembers from '../../dialogs/projectMembers/projectMembersView'
import ProjectStatus from './ProjectStatus'
import ConfirmationDialogView from '../../../../../components/confirmationDialog/ConfimationDialogView'
import { PRIVILEGES } from "./../../../../../core/constants";

function ProjectCard({ data, pinnedProjectsData, isPinnedClicked, setIsPinnedClicked }) {
    const { t } = useTranslation();
    const {
        unPinnningProject,
        pinningProject,
        goToExpertGroup,
        goToTender,
        goToExecution,
        openPanel,
        anchorEl,
        setAnchorEl,
        handleSnackClose,
        openSnack,
        open,
        tagEllipsis,
        closeMemberDialog,
        openDialog,
        ellipsisDisplay,
        mouseEnteringCard,
        mouseLeavingCard,
        openPinSnack,
        handlePinSnackClose,
        openConfirmationDialog,
        setConfirmationDialog,
        handleArchiveUpdate,
        projectRoles,
        applicationRoles,
        keepOpened
    } = useProjectCard();

    let stateViewer = (applicationRoles && applicationRoles[0]?.privileges.includes(PRIVILEGES.APPLICATION.EDIT_PROJECT_STATUS) || (projectRoles && projectRoles.map((e) => (e.scope_id)).includes(data.project_id)))

    const useStyles = makeStyles((theme) => ({
        tagLabel: {
            margin: "0px 2px 0px 2px",
            width: "90px"
        },
        tagLabelEllipsis: {
            margin: "0px 2px 0px 2px",
            width: "35px"
        },
        seperatorLineStyles: {
            marginTop: "25px"
        },
        buttonStyles: {
            marginBottom: "5px",
            border: `1px solid  ${theme.hv.palette.atmosphere.atmo3}`
        },
        textStyles: {
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            opacity: `${data.status === projectStatus.ON_HOLD ||
                data.status === projectStatus.ARCHIVED ? "0.4" : 1}`,
            pointerEvents: `${data.status === projectStatus.ON_HOLD ||
                data.status === projectStatus.ARCHIVED ? "none" : 1}`
        },
        container: {
            display: "flex",
            alignContent: "center",
            justifyContent: "space-between"
        },
        activeTextStyles: {
            color: theme.hv.palette.accent.acce2,
        },
        completedTextStyles: {
            color: theme.hv.palette.semantic.sema1,
        },
        topContainer: {
            display: "flex",
            alignContent: "center",
        },
        containerZeroPadding: {
            padding: "0% 0%"
        },
        containerLeftPadding: {
            paddingLeft: "2%",
            paddingRight: "0px"
        },
        cardStyle: {
            overflow: "hidden",
            backgroundColor: theme.hv.palette.atmosphere.atmo1,
            padding: "3% 4%",
            "& .HvCard-sema0": {
                display: "none"
            },
            border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
            borderRadius: "4px"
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
            marginTop: "25px"
        },
        bottomContainer: {
            padding: "0% 0%",
            display: "flex",
            justifyContent: "space-between",
        },
        bottomContainerLeft: {
            display: "flex",
            justifyContent: "flex-start",
            alignItems: "center"
        },
        moreActionsButton: {
            transform: "rotate(90deg)"
        },
        avatarTextStyles: {
            color: theme.hv.palette.atmosphere.atmo1
        },
        actionCardStyles: {
            padding: "0% 0%",
            alignItems: "center",
            height: "50px",
            marginTop: "25px",
            justifyContent: "space-between"
        },
        dropDownFocus: {
            zIndex: "99",
            "& li:nth-child(2)": {
                borderBottom: `${stateViewer ? `1px solid ${theme.hv.palette.atmosphere.atmo3}` : ""}`
            }
        },
        avatarIcon: {
            opacity: `${data.status === projectStatus.ON_HOLD ||
                data.status === projectStatus.ARCHIVED ? "0.4" : 1}`,
            pointerEvents: `${data.status === projectStatus.ON_HOLD ||
                data.status === projectStatus.ARCHIVED ? "none" : 1}`
        },
        rightContainer: {
            display: "flex",
            padding: 0,
            justifyContent: "flex-end"
        },
        fadedTags: {
            opacity: `${data.status === projectStatus.ON_HOLD ||
                data.status === projectStatus.ARCHIVED ? "0.4" : 1}`
        }
    }));

    const pageStyles = useStyles();
    const dropDownMenus = data.status === projectStatus.ARCHIVED ?
        [
            { id: INFO, label: t("ProjectInfoLabel"), icon: <Info /> },
            { id: MEMBER, label: t("ProjectMemnerLabel"), icon: <People /> },
            data.status === projectStatus.ARCHIVED ? { id: UNARCHIVE, label: t("UnarchiveLabel"), icon: <ArchiveDropUp /> } :
                { id: ARCHIVE, label: t("ArchiveProjectLable"), icon: <Archives /> }
        ]
        :
        data.status === projectStatus.COMPLETED ?
            [
                { id: INFO, label: t("ProjectInfoLabel"), icon: <Info /> },
                { id: MEMBER, label: t("ProjectMemnerLabel"), icon: <People /> },
                { id: ARCHIVE, label: t("ArchiveProjectLable"), icon: <Archives /> }
            ]
            :
            [
                { id: INFO, label: t("ProjectInfoLabel"), icon: <Info /> },
                { id: MEMBER, label: t("ProjectMemnerLabel"), icon: <People /> },
                data.status === projectStatus.ON_HOLD ? { id: "resume", label: t("ResumeProjectLabel"), icon: <Play /> } :
                    { id: ON_HOLD_ID, label: t("PutProjectOnHoldLabel"), icon: <Pause /> },
                data.status === projectStatus.ARCHIVED ? { id: UNARCHIVE, label: t("UnarchiveLabel"), icon: <ArchiveDropUp /> } :
                    { id: ARCHIVE, label: t("ArchiveProjectLable"), icon: <Archives /> }
            ];

    const displayTags = (tagData, maxTagNum) => {
        let tagDetails = [];
        for (let i = 0; i < tagData.length; i++) {
            if (i < maxTagNum - 1) {
                tagDetails.push(<HvTag label={(tagData[i].name) + ": " + (tagData[i].value)} className={pageStyles.tagLabel}></HvTag>);
            } if (i === maxTagNum - 1) {
                tagDetails.push(<HvTag label="..." className={pageStyles.tagLabelEllipsis}></HvTag>)
                break;
            }
        }
        return tagDetails
    }

    return (
        <HvCard className={pageStyles.cardStyle} onMouseEnter={mouseEnteringCard} onMouseLeave={mouseLeavingCard}>
            <HvGrid container spacing={0} className={pageStyles.topContainer}>
                <HvGrid item xs={2}>
                    <HvAvatar className={pageStyles.avatarIcon} size='MD' backgroundColor="acce1" ><HvTypography id={"avatarShortName_" + [data.short_name.toUpperCase()]} variant="highlightText" className={pageStyles.avatarTextStyles}>{`${data.short_name.toUpperCase()}`}</HvTypography></HvAvatar>
                </HvGrid>
                <HvGrid item xs={10}>
                    <HvGrid spacing={0} container className={pageStyles.container}>
                        <HvGrid item xs={`${ellipsisDisplay ? 9 : 10}`} className={pageStyles.containerZeroPadding}>
                            <HvTypography id={"projectName_" + [data.project_name]} variant='sTitle' className={pageStyles.textStyles}>{data.project_name}</HvTypography>
                        </HvGrid>
                        <HvGrid item xs={`${ellipsisDisplay ? 3 : 2}`} className={pageStyles.rightContainer}>
                            <HvButton id={"pinnedIcon_" + [data.project_name]} icon>{data.pinned_projects !== undefined && data.pinned_projects.length === 0 ? < Pin onClick={() => pinningProject(data, pinnedProjectsData, isPinnedClicked, setIsPinnedClicked)} /> : <PinSelected onClick={() => unPinnningProject(data, isPinnedClicked, setIsPinnedClicked)} />}</HvButton>
                            {ellipsisDisplay ? <HvDropDownMenu
                                className={pageStyles.moreActionsButton}
                                classes={{ baseContainer: pageStyles.dropDownFocus }}
                                key={data.project_name}
                                id={data.project_name}
                                placement="left"
                                onClick={(e, item) => {
                                    openPanel(item, data, isPinnedClicked, setIsPinnedClicked);
                                }}
                                disablePortal={false}
                                keepOpened={keepOpened}
                                dataList={stateViewer ? dropDownMenus : dropDownMenus.slice(0, 2)}
                                onClickOutside={(e) => {
                                    setAnchorEl(null);
                                }}
                                onToggle={(e, s) => {
                                    setAnchorEl(null);
                                }}
                                onContainerCreation={""}
                            /> : ""}
                            {
                                openDialog && (
                                    <ProjectMembers projectId={data.project_id} openDialog={openDialog}
                                        closeMemberDialog={closeMemberDialog} projectRoles={projectRoles} applicationRoles={applicationRoles} />
                                )
                            }
                            <PopperComponent panelOpen={open} anchorEl={anchorEl} setAnchorEl={setAnchorEl} data={data} />
                        </HvGrid>
                    </HvGrid>
                    <HvGrid className={pageStyles.fadedTags}>
                        {displayTags(data && data.tags, MAX_TAGS)}
                    </HvGrid>
                </HvGrid>
            </HvGrid>
            <HvCardContent className={pageStyles.middleContainer} key={data.project_name}>
                <HvButton id={"expertGroupButton_" + [data.project_name]} category="secondary" className={pageStyles.buttonStyles} onClick={() => goToExpertGroup(data)}>{t("ExpertGroup")}</HvButton>
                <HvButton id={"tenderButton_" + [data.project_name]} category="secondary" className={pageStyles.buttonStyles} onClick={() => goToTender(data)}>{t("Tender")}</HvButton>
                <HvButton id={"executionButton_" + [data.project_name]} category="secondary" className={pageStyles.buttonStyles} onClick={() => goToExecution(data)}>{t("Execution")}</HvButton>
            </HvCardContent>
            <HvActionBar className={pageStyles.actionCardStyles}>
                <HvGrid className={pageStyles.bottomContainerLeft}><img src={ICONS.TIMEMINI} /><HvTypography id={"timeAgoText_" + [data.project_name]}><HvTimeAgo timestamp={new Date(data.updated_at).getTime() || new Date(data.created_at).getTime()} /></HvTypography></HvGrid>
                <ProjectStatus data={data} />
            </HvActionBar>
            {openConfirmationDialog && <ConfirmationDialogView isArchive={true} handleCreateStudyDialog={() => { handleArchiveUpdate(data, isPinnedClicked, setIsPinnedClicked) }} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} />}
            <SnackBarView
                openSnack={openSnack}
                handleSnackClose={handleSnackClose}
                snackMessage={t("MaxLimitReached")}
                variant="error"
            />
            <SnackBarView
                openSnack={openPinSnack}
                handleSnackClose={handlePinSnackClose}
                snackMessage={t("FailedToPinProject")}
                variant="error"
            />
        </HvCard >
    )
}
ProjectCard.propTypes = {

}

ProjectCard.defaultProps = {

}

export default ProjectCard