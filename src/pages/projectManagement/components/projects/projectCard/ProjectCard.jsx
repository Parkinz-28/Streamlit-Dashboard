import { HvAvatar, HvButton, HvContainer, HvTag, HvTypography, HvCard, HvBadge } from '@hitachivantara/uikit-react-core'
import { Reset, Pin, MoreOptionsHorizontal, Pause, PinSelected } from "@hitachivantara/uikit-react-icons"
import React from 'react'
import { makeStyles } from '@material-ui/styles'
import ActiveCircle from './ActiveCircle'
import DraftCircle from "./DraftCircle"
import CompletedTick from './CompletedTick'
import { useTranslation } from 'react-i18next'
import { projectStatus } from "../../../../../core/enums"
import useProjectCard from './useProjectCard'
import ReactTimeAgo from 'react-time-ago'

function ProjectCard({ data }) {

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
            // backgroundColor: theme.hv?.palette?.atmosphere.atmo6,
            backgroundColor: "#FFFFFF",
        },
        activeTextStyles: {
            color: "#2064B4",
            // color: `${theme.hv.palette.accent.acce2}`
        },
        completedTextStyles: {
            color: "#2D825D",
            // color: `${theme.hv.palette.semantic.sema1}`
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
            paddingLeft: "4%"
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
            minWidth: "100px",
            padding: "5px 10px",
            borderRadius: "4px",
            backgroundColor: `${data.status === projectStatus.ACTIVE ? "#D3E9F6"
                // `${theme.hv.palette.semantic.sema7}`
                : data.status === projectStatus.COMPLETED ? "#E5F4EE"
                    // `${theme.hv.palette.semantic.sema8}`
                    : data.status === projectStatus.DRAFT ? "#FBFCFC"
                        // `${theme.hv.palette.atmosphere.atmo1}`
                        : "#E8E8E8"
                // `${theme.hv.palette.atmosphere.atmo3}`
                }`,
            border: `${data.status === projectStatus.DRAFT ? "1px solid #CCCED0"
                // `${theme.hv.palette.atmosphere.atmo4}` 
                : ""}`,
            pointerEvents: "none"
        },
        buttonPadding: {
            padding: `15% ${data.status === projectStatus.ON_HOLD ? '0%' : '15%'} 15% 0%`
        }
    }));

    const { unPinnningProject, pinningProject, goToExpertGroup, goToTender, goToExecution } = useProjectCard();
    const { t } = useTranslation();

    const pageStyles = useStyles();

    return (
        <HvCard className={pageStyles.cardStyle}>
            <HvContainer className={pageStyles.container}>
                <HvContainer className={pageStyles.topContainer}>
                    <HvAvatar size='MD'>{data.short_name}</HvAvatar>
                    <HvContainer className={pageStyles.containerLeftPadding} key={data.project_name}>
                        <HvContainer className={pageStyles.topContainerElements}>
                            <HvTypography variant='sTitle' className={pageStyles.textStyles}>{data.project_name}</HvTypography>
                            <HvContainer className={pageStyles.topContainerElements}>
                                <HvButton icon >{data.pinned ? <PinSelected onClick={() => unPinnningProject(data)} /> : < Pin onClick={() => pinningProject(data)} />}</HvButton>
                                <HvButton icon><MoreOptionsHorizontal /></HvButton>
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
                    {data.status === projectStatus.DRAFT ? <HvButton className={pageStyles.bottomContainerRight}><HvBadge icon={<DraftCircle />} className={pageStyles.buttonPadding} /><HvTypography>{projectStatus.DRAFT}</HvTypography></HvButton> :
                        data.status === projectStatus.ACTIVE ? <HvButton className={pageStyles.bottomContainerRight}><HvBadge icon={<ActiveCircle />} className={pageStyles.buttonPadding} /><HvTypography className={pageStyles.activeTextStyles}>{projectStatus.ACTIVE}</HvTypography></HvButton> :
                            data.status === projectStatus.COMPLETED ? <HvButton className={pageStyles.bottomContainerRight}><HvBadge icon={<CompletedTick />} className={pageStyles.buttonPadding} /><HvTypography className={pageStyles.completedTextStyles}>{projectStatus.COMPLETED}</HvTypography></HvButton> :
                                <HvButton className={pageStyles.bottomContainerRight}><HvBadge icon={<Pause />} className={pageStyles.buttonPadding} /><HvTypography>{projectStatus.ON_HOLD}</HvTypography></HvButton>}
                </HvContainer>
            </HvContainer>
        </HvCard>
    )
}
ProjectCard.propTypes = {

}

ProjectCard.defaultProps = {

}

export default ProjectCard