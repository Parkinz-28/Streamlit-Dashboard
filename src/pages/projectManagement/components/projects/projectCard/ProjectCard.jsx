import { HvAvatar, HvButton, HvContainer, HvTag, HvTypography, HvCard, HvBadge, HvFilterGroup, HvDropDownMenu, HvActionBar, HvCardContent, HvCardHeader } from '@hitachivantara/uikit-react-core'
import { Pin, Pause, PinSelected, People, Info, Archives, Play } from "@hitachivantara/uikit-react-icons"
import React, { useRef } from 'react'
import { makeStyles } from '@mui/styles'
import CompletedTick from './CompletedTick'
import { useTranslation } from 'react-i18next'
import { projectStatus } from "../../../../../core/enums"
import useProjectCard from './useProjectCard'
import PopperComponent from "./PopperComponent";
import { ICONS } from "../../../../../assets/icons/icons"
import { HvTimeAgo } from "@hitachivantara/uikit-react-lab"
import { MAX_TAGS } from "./../../../../../core/constants";
import { SnackBarView } from "../../../../../components";
import StateIconView from '../../../../../components/StateIcon/StateIconView';
import ProjectMembers from '../../dialogs/projectMembers/projectMembersView'

function ProjectCard({ data, pinnedProjectsData }) {
    const useStyles = makeStyles((theme) => ({
        tagLabel: {
            margin: "0px 4px 0px 0px",
        },
        seperatorLineStyles: {
            marginTop: "25px"
        },
        buttonStyles: {
            marginBottom: "5px"
        },
        textStyles: {
            overflow: "hidden",
            textOverflow: "ellipsis",
            width: '400px',
            whiteSpace: "nowrap"
        },
        container: {
            padding: "3% 5%",
            backgroundColor: theme.hv.palette.atmosphere.atmo1,
        },
        activeTextStyles: {
            color: theme.hv.palette.accent.acce2,
        },
        completedTextStyles: {
            color: theme.hv.palette.semantic.sema1,
        },
        topContainer: {
            padding: "0% 0%",
            display: "flex",
            opacity: `${data.status === projectStatus.ON_HOLD ? "0.4" : 1}`, pointerEvents: `${data.status === projectStatus.ON_HOLD ? "none" : 1}`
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
        },
        topContainerElements: {
            padding: "0% 0%",
            display: "flex"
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
            padding: "0% 0%",
            alignItems: "center"
        },
        bottomContainerRight: {
            width: "auto",
            minWidth: "80px",
            padding: "5px 0",
            borderRadius: "4px",
            backgroundColor: `${data.status === projectStatus.ACTIVE ? theme.hv.palette.semantic.sema7
                : data.status === projectStatus.COMPLETED ? theme.hv.palette.semantic.sema8
                    : data.status === projectStatus.DRAFT ? theme.hv.palette.atmosphere.atmo1
                        : theme.hv.palette.atmosphere.atmo4}`,
            border: `${data.status === projectStatus.DRAFT ? `1px solid ${theme.hv.palette.atmosphere.atmo4}` : ""}`,
            pointerEvents: "none"
        },
        buttonOnHold: {
            minWidth: "95px"
        },
        buttonCompleted: {
            minWidth: "120px"
        },
        buttonActive: {
            minWidth: "90px"
        },
        buttonPadding: {
            paddingRight: `${data.status === projectStatus.ON_HOLD ? '0' : '10px'}`
        },
        moreActionsButton: {
            transform: "rotate(90deg)"
        },
        onHoldTypograpghy: {
            marginRight: "10px"
        },
        avatarTextStyles: {
            color: theme.hv.palette.atmosphere.atmo1
        },
        actionCardStyles: {
            padding: "0% 0%", alignItems: "center", height: "50px", marginTop: "25px"
        },
        dropDownFocus: {
            zIndex: "99"
        }
    }));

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
        openDialog
    } = useProjectCard();
    const { t } = useTranslation();

    const pageStyles = useStyles();
    const dropDownMenus = [
        { id: "info", label: t("ProjectInfoLabel"), icon: <Info /> },
        { id: "member", label: t("ProjectMemnerLabel"), icon: <People /> },
        data.status === projectStatus.ON_HOLD ? { id: "resume", label: t("ResumeProjectLabel"), icon: <Play /> } :
            { id: "onHold", label: t("PutProjectOnHoldLabel"), icon: <Pause /> },
        { id: "archive", label: t("ArchiveProjectLable"), icon: <Archives /> }
    ];

    const displayTags = (tagData, maxTagNum) => {
        let tagDetails = [];
        for (let i = 0; i < tagData.length; i++) {
            if (i < maxTagNum - 1) {
                tagDetails.push(<HvTag label={tagEllipsis(tagData[i].name) + ": " + tagEllipsis(tagData[i].value)} className={pageStyles.tagLabel}></HvTag>);
            } if (i === maxTagNum - 1) {
                tagDetails.push(<HvTag label="..." className={pageStyles.tagLabel}></HvTag>)
                break;
            }
        }
        return tagDetails
    }

    return (
        <HvCard className={pageStyles.cardStyle}>
            <HvContainer className={pageStyles.container}>
                <HvCardContent className={pageStyles.topContainer}>
                    <HvAvatar size='MD' backgroundColor="acce1"><HvTypography variant="highlightText" className={pageStyles.avatarTextStyles}>{`${data.short_name.toUpperCase()}`}</HvTypography></HvAvatar>
                    <HvContainer className={pageStyles.containerLeftPadding} key={data.project_name}>
                        <HvContainer className={pageStyles.topContainerElements}>
                            <HvTypography variant='sTitle' className={pageStyles.textStyles}>{data.project_name}</HvTypography>
                            <HvContainer className={pageStyles.topContainerElements}>
                                <HvButton icon >{data.pinned_projects !== undefined && data.pinned_projects.length === 0 ? < Pin onClick={() => pinningProject(data, pinnedProjectsData)} /> : <PinSelected onClick={() => unPinnningProject(data)} />}</HvButton>
                                <HvDropDownMenu
                                    className={pageStyles.moreActionsButton}
                                    classes={{ baseContainer: pageStyles.dropDownFocus }}
                                    key={data.project_name}
                                    id={data.project_name}
                                    onClick={(e, item) => {
                                        openPanel(item, data);
                                    }}
                                    disablePortal={false}
                                    keepOpened={true}
                                    dataList={dropDownMenus}
                                    onClickOutside={(e) => {
                                        setAnchorEl(null);
                                    }}
                                    onToggle={(e, s) => {
                                        setAnchorEl(null);
                                    }}
                                    onContainerCreation={""}
                                />
                                {
                                    openDialog && (
                                        <ProjectMembers projectId={data.project_id} openDialog={openDialog}
                                            closeMemberDialog={closeMemberDialog} />
                                    )
                                }
                                <PopperComponent panelOpen={open} anchorEl={anchorEl} setAnchorEl={setAnchorEl} data={data} />
                            </HvContainer>
                        </HvContainer>
                        <HvContainer className={pageStyles.containerZeroPadding}>
                            {displayTags(data && data.tags, MAX_TAGS)}
                        </HvContainer>
                    </HvContainer>
                </HvCardContent>
                <HvCardContent className={pageStyles.middleContainer} key={data.project_name}>
                    <HvButton category="secondary" className={pageStyles.buttonStyles} onClick={() => goToExpertGroup(data)}>{t("ExpertGroup")}</HvButton>
                    <HvButton category="secondary" className={pageStyles.buttonStyles} onClick={() => goToTender(data)}>{t("Tender")}</HvButton>
                    <HvButton category="secondary" className={pageStyles.buttonStyles} onClick={() => goToExecution(data)}>{t("Execution")}</HvButton>
                </HvCardContent>
                <HvActionBar className={pageStyles.actionCardStyles}>
                    <HvContainer className={pageStyles.bottomContainerLeft}>
                        <img src={ICONS.TIMEMINI} /><HvTypography><HvTimeAgo timestamp={new Date(data.updated_at).getTime() || new Date(data.created_at).getTime()} /></HvTypography>
                    </HvContainer>
                    {data.status === projectStatus.DRAFT ? <HvButton className={pageStyles.bottomContainerRight}><HvBadge icon={<StateIconView type={t("Draft")} />} className={pageStyles.buttonPadding} /><HvTypography>{t("Draft")}</HvTypography></HvButton> :
                        data.status === projectStatus.ACTIVE ? <HvButton className={[pageStyles.bottomContainerRight, pageStyles.buttonActive].join(" ")}><HvBadge icon={<StateIconView type={t("Active")} />} className={pageStyles.buttonPadding} /><HvTypography className={pageStyles.activeTextStyles}>{t("Active")}</HvTypography></HvButton> :
                            data.status === projectStatus.COMPLETED ? <HvButton className={[pageStyles.bottomContainerRight, pageStyles.buttonCompleted].join(" ")}><HvBadge icon={<CompletedTick />} className={pageStyles.buttonPadding} /><HvTypography className={pageStyles.completedTextStyles}>{t("Completed")}</HvTypography></HvButton> :
                                <HvButton className={[pageStyles.bottomContainerRight, pageStyles.buttonOnHold].join(" ")}><HvBadge icon={<Pause />} className={pageStyles.buttonPadding} /><HvTypography className={pageStyles.onHoldTypograpghy}>{t("OnHold")}</HvTypography></HvButton>
                    }
                </HvActionBar>
            </HvContainer>
            <SnackBarView
                openSnack={openSnack}
                handleSnackClose={handleSnackClose}
                snackMessage={t("MaxLimitReached")}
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