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
    tagLabel: {
        margin: "0px 4px 0px 0px",
    },
    seperatorLineStyles: {
        marginTop: "28px"
    },
    buttonStyles:{
        marginBottom: "5px"
    },
    textStyles:{
        overflow: "hidden",
        textOverflow: "ellipsis",
        width:'400px'
    },
    topContainer:{
        padding:"3% 5%",
        background: "#FBFCFC",
    },
    activeTextStyles : {
        color: "#2064B4"
    },
    completedTextStyles : {
        color: "#2D825D"
    }
}));
function UseGridView({data}) {
    const { unPinnningProject, pinningProject, goToExpertGroup, goToTender, goToExecution } = useProjectView();
    const { t } = useTranslation();

    const pageStyles = useStyles();

    return (
            <HvCard>
                <HvContainer className={pageStyles.topContainer}>
                    <HvContainer style={{padding:"0% 0%", display:"flex", opacity:`${data.status === "ON-HOLD" ? "0.4" : 1}`, pointerEvents:`${data.status === "ON-HOLD" ? "none" : 1}`}}>
                        <HvAvatar size='MD'>{data.short_name}</HvAvatar>
                        <HvContainer style={{padding:"0% 0%", }}>
                                <HvContainer style={{padding:"0% 0%", display:"flex", justifyContent:"flex-end"}}>
                                    <HvTypography variant='sTitle' className={pageStyles.textStyles}>{data.project_name}</HvTypography>
                                    <HvContainer style={{padding:"0% 0%", display:"flex", justifyContent:"flex-start"}}>
                                        <HvButton icon >{data.pinned ? <PinSelected onClick={() => unPinnningProject()} /> : < Pin onClick={() => pinningProject()} />}</HvButton>
                                        <HvButton icon><MoreOptionsHorizontal /></HvButton>
                                    </HvContainer>
                                </HvContainer>
                                <HvContainer style={{padding:"0% 0%"}}>
                                    {data.tags.length >= 3 ? <><HvTag label={data.tags[0]} className={pageStyles.tagLabel}></HvTag><HvTag label={data.tags[1]} className={pageStyles.tagLabel}></HvTag><HvTag label="..." className={pageStyles.tagLabel}></HvTag></> :
                                        data.tags.length === 2 ? <><HvTag label={data.tags[0]} className={pageStyles.tagLabel}></HvTag><HvTag label={data.tags[1]} className={pageStyles.tagLabel}></HvTag></> : <HvTag label={data.tags[0]} className={pageStyles.tagLabel}></HvTag>}
                                </HvContainer>
                        </HvContainer>
                    </HvContainer>
                    <HvContainer style={{padding:"0% 0%", display:"flex", flexDirection:"column", marginTop:"25px"}}>
                        <HvButton category="secondary" className={pageStyles.buttonStyles} onClick={() => goToExpertGroup()}>{t("ExpertGroup")}</HvButton>
                        <HvButton category="secondary" className={pageStyles.buttonStyles} onClick={() => goToTender()}>{t("Tender")}</HvButton>
                        <HvButton category="secondary" className={pageStyles.buttonStyles} onClick={() => goToExecution()}>{t("Execution")}</HvButton>
                    </HvContainer>
                    <hr className={pageStyles.seperatorLineStyles} />
                    <HvContainer style={{display:"flex", justifyContent :"space-between", padding:"0% 0%"}}>
                        <HvContainer style={{display:"flex", justifyContent:"flex-start", padding:"0% 0%", alignItems:"center"}}>
                            <Reset /><HvTypography><ReactTimeAgo date={`${data.created_at}`} locale="en-US"/></HvTypography>
                        </HvContainer>
                        <HvContainer style={{display:"flex", justifyContent:"space-evenly", padding:"0% 0%", alignItems:"center", borderRadius: "4px",
                            backgroundColor: `${data.status === t("Active") ? "#D3E9F6" : data.status === t("Completed") ? "#E5F4EE" : data.status === t("Draft") ? "#FFFFFF" : "#E8E8E8"}`,
                            border: `${data.status === t("Draft") ? "1px solid #CCCED0" : ""}`,
                            padding : "10px"}}>
                        {data.status === t("Draft") ? <><DraftCircle /><HvTypography>{projectStatus.Draft}</HvTypography></> :
                            data.status === t("Active") ? <><ActiveCircle /><HvTypography className={pageStyles.activeTextStyles}>{projectStatus.Active}</HvTypography></> :
                                data.status === t("Completed")? <><CompletedTick /><HvTypography className={pageStyles.completedTextStyles}>{projectStatus.Completed}</HvTypography></> :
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