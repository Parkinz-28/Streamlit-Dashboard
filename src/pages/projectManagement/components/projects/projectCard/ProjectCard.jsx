import { HvAvatar, HvButton, HvContainer, HvTag, HvTypography, HvCard, HvBadge, HvFilterGroup, HvDropDownMenu,  HvSnackbar, HvActionBar, HvCardContent, HvCardHeader } from '@hitachivantara/uikit-react-core'
import { Reset, Pin, Pause, PinSelected, People, Info, Archives, Play } from "@hitachivantara/uikit-react-icons"
import React, { useRef } from 'react'
import { makeStyles } from '@mui/styles'
import ActiveCircle from './ActiveCircle'
import DraftCircle from "./DraftCircle"
import CompletedTick from './CompletedTick'
import { useTranslation } from 'react-i18next'
import { projectStatus } from "../../../../../core/enums"
import useProjectCard from './useProjectCard'
import ReactTimeAgo from 'react-time-ago'
import PopperComponent from "./PopperComponent";
import { SNACKBAR_AUTO_HIDE_DURATION, SNACKBAR_TRANSITION_DURATION } from "../../../../../core/constants";

function ProjectCard({ data, pinnedProjectsData}) {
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
            width: '400px'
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
            paddingLeft: "3%",
            paddingRight:"0px"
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
            minWidth: "110px"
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
        } 
    }));

    const { unPinnningProject, pinningProject, goToExpertGroup, goToTender, goToExecution, openPanel, anchorEl, setAnchorEl, handleSnackClose, openSnack, opendisplay} = useProjectCard();
    const { t } = useTranslation();

    const pageStyles = useStyles();
    const dropDownMenus = [
        { id: "info", label: t("ProjectInfoLabel"), icon: <Info /> },
        { id: "member", label: t("ProjectMemnerLabel"), icon: <People /> },
        data.status === projectStatus.ON_HOLD ? { id: "resume", label: t("ResumeProjectLabel"), icon: <Play /> } :
            { id: "onHold", label: t("PutProjectOnHoldLabel"), icon: <Pause /> },
        { id: "archive", label: t("ArchiveProjectLable"), icon: <Archives /> }
    ];
    return (
<HvCard className={pageStyles.cardStyle}>
            <HvContainer className={pageStyles.container}>
                <HvContainer className={pageStyles.topContainer}>
                    <HvAvatar size='MD'>{data.short_name}</HvAvatar>
                    <HvContainer className={pageStyles.containerLeftPadding} key={data.project_name}>
                        <HvContainer className={pageStyles.topContainerElements}>
                            <HvTypography variant='sTitle' className={pageStyles.textStyles}>{data.project_name}</HvTypography>
                            <HvContainer className={pageStyles.topContainerElements}>
                                <HvButton icon >{data.pinned_projects !== undefined && data.pinned_projects.length === 0 ? < Pin onClick={() => pinningProject(data, pinnedProjectsData)} /> : <PinSelected onClick={() => unPinnningProject(data)} />}</HvButton>
                                <HvDropDownMenu
                                    className={pageStyles.moreActionsButton}
                                    classes={{ menuList: pageStyles.dropDownFocus }}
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
                                <PopperComponent panelOpen={open} anchorEl={anchorEl} setAnchorEl={setAnchorEl} data={data}/>

                            </HvContainer>
                        </HvContainer>
                        <HvContainer className={pageStyles.containerZeroPadding}>
                            {data.tags.length === 0 ? "" : data.tags.length >= 3 ? <><HvTag label={data.tags[0].name} className={pageStyles.tagLabel}></HvTag><HvTag label={data.tags[1].name} className={pageStyles.tagLabel}></HvTag><HvTag label="..." className={pageStyles.tagLabel}></HvTag></> :
                                data.tags.length === 2 ? <><HvTag label={data.tags[0].name} className={pageStyles.tagLabel}></HvTag><HvTag label={data.tags[1].name} className={pageStyles.tagLabel}></HvTag></> : <HvTag label={data.tags[0].name} className={pageStyles.tagLabel}></HvTag>}
                        </HvContainer>
                    </HvContainer>
                </HvContainer>
                <HvContainer className={pageStyles.middleContainer} key={data.project_name}>
                    <HvButton category="secondary" className={pageStyles.buttonStyles} onClick={() => goToExpertGroup(data)}>{t("ExpertGroup")}</HvButton>
                    <HvButton category="secondary" className={pageStyles.buttonStyles} onClick={() => goToTender(data)}>{t("Tender")}</HvButton>
                    <HvButton category="secondary" className={pageStyles.buttonStyles} onClick={() => goToExecution(data)}>{t("Execution")}</HvButton>
                </HvContainer>
                <hr className={pageStyles.seperatorLineStyles} />
                <HvContainer className={pageStyles.bottomContainer} key={data.short_name}>
                    <HvContainer className={pageStyles.bottomContainerLeft}>
                        <Reset /><HvTypography><ReactTimeAgo date={new Date(`${data.updated_at || data.created_at}`)} locale="en-US" /></HvTypography>
                    </HvContainer>
                    {data.status === projectStatus.DRAFT ? <HvButton className={pageStyles.bottomContainerRight}><HvBadge icon={<DraftCircle />} className={pageStyles.buttonPadding} /><HvTypography>{t("Draft")}</HvTypography></HvButton> :
                        data.status === projectStatus.ACTIVE ? <HvButton className={[pageStyles.bottomContainerRight, pageStyles.buttonActive].join(" ")}><HvBadge icon={<ActiveCircle />} className={pageStyles.buttonPadding} /><HvTypography className={pageStyles.activeTextStyles}>{t("Active")}</HvTypography></HvButton> :
                            data.status === projectStatus.COMPLETED ? <HvButton className={[pageStyles.bottomContainerRight, pageStyles.buttonCompleted].join(" ")}><HvBadge icon={<CompletedTick />} className={pageStyles.buttonPadding} /><HvTypography className={pageStyles.completedTextStyles}>{t("Completed")}</HvTypography></HvButton> :
                                <HvButton className={[pageStyles.bottomContainerRight, pageStyles.buttonOnHold].join(" ")}><HvBadge icon={<Pause />} className={pageStyles.buttonPadding} /><HvTypography>{t("OnHold")}</HvTypography></HvButton>
                    }
                </HvContainer>
            </HvContainer>
        <HvSnackbar
            open = {openSnack}
            variant="error"
            showIcon
            label={t("MaxLimitReached")}
            transitionDuration={SNACKBAR_TRANSITION_DURATION}
            autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION}
            onClose={handleSnackClose}
            />
        </HvCard>
    )
}
ProjectCard.propTypes = {

}

ProjectCard.defaultProps = {

}

export default ProjectCard