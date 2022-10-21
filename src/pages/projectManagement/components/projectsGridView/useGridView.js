import { HvAvatar, HvButton, HvContainer, HvTag, HvTypography, HvCard } from '@hitachivantara/uikit-react-core'
import { Reset,  Pin, MoreOptionsHorizontal, Pause, PinSelected } from "@hitachivantara/uikit-react-icons"
import React from 'react'
import { makeStyles } from '@material-ui/styles'
import ActiveCircle from './components/ActiveCircle'
import DraftCircle from "./components/DraftCircle"
import CompletedTick from './components/CompletedTick'
import { useTranslation } from 'react-i18next'
import { projectStatus } from "../../../../core/enums"
import useProjectView from './useProjectView'
import ReactTimeAgo from 'react-time-ago'

const useStyles = makeStyles((theme) => ({
    labelStyles: {
        display: "flex", 
        alignItems: "center", 
        padding: "0% 0%", 
        borderRadius: "4px",
        height: "32px", 
        // width: `${data.status === t("Completed") ? "140px" : "110px"}`,
        justifyContent: "space-around",
        backgroundColor: `${theme.hv.palette.atmosphere.atmo5}`,
        // border: `${data.status === t("Draft") ? "1px solid #E8E8E8" : ""}`
    },
    labelTextStyles:{
        // color: `${data.status === t("Active") ? "#2064B4" : "#2D825D" }`,
    },
    tagLabel: {
        margin: "0px 4px 0px 0px",
    },
    containerStyle: {
        // padding: "20px 23px",
        width: "320px",
        backgroundColor: "#FFFFFF",
        border: "1px solid #E8E8E8",
        borderRadius: "4px"
    },
    topContainerStyles : {
        display: "flex",
        padding: "0% 0%",
        // opacity:`${data.status === t("On-Hold") ? "0.4" : "1"}`,
        // pointerEvents:`${data.status === t("On-Hold") ? "none" : ""}`
    },
    bottomContainerStyles : {
        display: "flex",
        padding: "0% 0%",
        alignContent: "space-between"
    },
    middleContainerStyles : {
        display: "flex",
        padding: "0% 0%",
        flexDirection: "column",
        marginTop: "25px"
    },
    seperatorLineStyles: {
        marginTop: "28px"
    },
    buttonStyles:{
        marginBottom: "5px"
    },
    activityLabelStyles :{
        display: "flex",
        padding: "0% 0%",
        alignItems: "center"
    },
    topSubContainerStyles:{
        display: "flex",
        padding: "0% 0%"
    },
    textStyles:{
        overflow: "hidden",
        textOverflow: "ellipsis",
        width:"80%" 
    },
    topContainerInnerContent:{
        padding: "0% 0%",
        margin:"0px 0px 0px 17.5px",
        width:"223.5px"
    }
}));
function UseGridView({data}) {
    const { unPinnningProject, pinningProject, goToExpertGroup, goToTender, goToExecution } = useProjectView();
    const { t } = useTranslation();

    const classes = useStyles();

    return (
            <HvCard>
                <HvContainer style={{padding:"5% 7%", background:"white"}}>
                    <HvContainer className={classes.topContainerStyles}>
                        <HvAvatar size='MD'>{data.short_name}</HvAvatar>
                        <HvContainer style={{padding:"0% 0%"}}>
                                <HvContainer className={classes.topContainerStyles}>
                                    <HvTypography variant='sTitle' className={classes.textStyles}>{data.project_name}</HvTypography>
                                    <HvButton icon>{data.pinned ? <PinSelected onClick={() => unPinnningProject()} /> : < Pin onClick={() => pinningProject()} />}</HvButton>
                                    <HvButton icon><MoreOptionsHorizontal /></HvButton>
                                </HvContainer>
                                <HvContainer className={classes.topContainerStyles}>
                                    {data.tags.length >= 3 ? <><HvTag label={data.tags[0]} className={classes.tagLabel}></HvTag><HvTag label={data.tags[1]} className={classes.tagLabel}></HvTag><HvTag label="..." className={classes.tagLabel}></HvTag></> :
                                        data.tags.length === 2 ? <><HvTag label={data.tags[0]} className={classes.tagLabel}></HvTag><HvTag label={data.tags[1]} className={classes.tagLabel}></HvTag></> : <HvTag label={data.tags[0]} className={classes.tagLabel}></HvTag>}
                                </HvContainer>
                        </HvContainer>
                    </HvContainer>
                    <HvContainer className={classes.middleContainerStyles}>
                        <HvButton category="secondary" className={classes.buttonStyles} onClick={() => goToExpertGroup()}>{t("ExpertGroup")}</HvButton>
                        <HvButton category="secondary" className={classes.buttonStyles} onClick={() => goToTender()}>{t("Tender")}</HvButton>
                        <HvButton category="secondary" className={classes.buttonStyles} onClick={() => goToExecution()}>{t("Execution")}</HvButton>
                    </HvContainer>
                    <hr className={classes.seperatorLineStyles} />
                    <HvContainer className={classes.bottomContainerStyles}>
                        <HvContainer className={classes.activityLabelStyles}>
                            <Reset /><HvTypography><ReactTimeAgo date={`${data.created_at}`} locale="en-US"/></HvTypography>
                        </HvContainer>
                        <HvContainer className={classes.labelStyles}>
                        {data.status === t("Draft") ? <><DraftCircle /><HvTypography>{projectStatus.Draft}</HvTypography></> :
                            data.status === t("Active") ? <><ActiveCircle /><HvTypography className={classes.labelTextStyles}>{projectStatus.Active}</HvTypography></> :
                                data.status === t("Completed")? <><CompletedTick /><HvTypography className={classes.labelTextStyles}>{projectStatus.Completed}</HvTypography></> :
                                <><Pause /><HvTypography>{projectStatus.OnHold}</HvTypography></>}
                        </HvContainer>
                    </HvContainer>
                </HvContainer>
            </HvCard>
    )
}
UseGridView.propTypes = {

}

UseGridView.defaultProps = {

}

export default UseGridView