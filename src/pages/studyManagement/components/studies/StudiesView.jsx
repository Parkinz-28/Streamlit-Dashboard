import React from "react";
import PropTypes from "prop-types";
import { makeStyles, useTheme } from "@mui/styles";
import { Edit, People, Add } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from 'react-i18next';
import { HvBadge, HvPanel, HvTag, HvGrid, HvStack, HvTypography, HvButton, HvLoading, HvSnackbar } from "@hitachivantara/uikit-react-core";
import ShortNameIconView from "../../../../components/shortNameIcon/ShortNameIconView";
import PlusIcon from "../../components/PlusIcon";
import { ICONS } from "../../../../assets/icons/icons"
import useStudies from "./useStudies";
import CreateEditStudyGroupView from "../dialogs/createEditStudyGroup/CreateEditStudyGroupView";
import StudyGroupsView from "../studyGroups/StudyGroupsView";
import { SNACKBAR_AUTO_HIDE_DURATION, SNACKBAR_TRANSITION_DURATION } from "../../../../core/constants";
const useStyles = makeStyles((theme) => ({
    panelCss: {
        borderRadius: "0px",
        marginRight: "2px",
        marginTop: "1px",
    },
    groupPanelCss: {
        borderRadius: "0px",
        marginTop: "1px",
        height: "100%",
    },
    chip: {
        height: "20px",
        marginRight: "3px",
        marginTop: "4px"
    },
    textStyle: {
        padding: "5px"
    },
    studyMembersStyle: {
        marginTop: "9px"
    },
    textPadding: {
        paddingBottom: "1%",
    },
    leftPanelCss: {
        marginRight: "2px",
        marginTop: "1px",
        minHeight: "562px",
        height: "100%",
        paddingLeft: "12px",
        paddingRight: "12px"
    },
    iconAndText: {
        height: "32px",
        borderRadius: "2px",
        margin: "2px",
        padding: "4px",
        '&:hover': {
            background: theme.hv.palette.atmosphere.atmo3,
            cursor: "pointer",
        }
    },
    paper: {
        padding: theme.hvSpacing(1),
        textAlign: "center",
        ...theme.hv.typography.normalText,
        color: theme.hv.palette.base.base2,
        display: "flex",
        alignItems: "center",
    },
    studyTextStyle: {
        padding: "4px",
        textOverflow: "ellipsis",
        marginLeft: "9px"
    },
    content: {
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        textAlign: "center",
        padding: "16% 0% ",
        height: "95vh",
        overflow: "hidden"
    },
    imagePadding: {
        padding: '15px'
    },
    textPadding: {
        padding: '10px'
    },
}));

function StudiesView(props) {
    const {
        data,
        loading,
        error,
        handleStudy,
        selectedStudy,
        openDialog,
        setOpenDialog,
        openSnack,
        variant,
        snackMessage,
        handleClose,
        handleSnackClose
    } = useStudies(props);
    const theme = useTheme();
    const classes = useStyles();
    const { t } = useTranslation();
    let studyData = props.study ? props.study?.map((study) => {
        return (
            <HvGrid key={study.study_id} container spacing={0} style={{ background: study.study_id === selectedStudy?.study_id ? theme.hv.palette.atmosphere.atmo2 : "" }} className={classes.iconAndText} onClick={() => handleStudy(study)}>
                <HvGrid item xs={1} sm={1} md={1} lg={1} xl={1}>
                    <ShortNameIconView selected={study.study_id === selectedStudy?.study_id ? true : false} iconType="Light" shortTitle={study.short_name ? study.short_name : undefined}></ShortNameIconView>
                </HvGrid>
                <HvGrid item xs={3} sm={7} md={11} lg={11} xl={11}>
                    <HvTypography style={{
                        color: study.study_id === selectedStudy?.study_id ? theme.hv.palette.accent.acce2
                            : ""
                    }} className={classes.studyTextStyle}>{study.name}</HvTypography>
                </HvGrid>
            </HvGrid>)
    }) : null;
    let tagsData = selectedStudy?.tags?.map((tag) => {
        return (
            <HvTag className={classes.chip} label={tag.name + ": " + tag.value}></HvTag>
        )
    });
    return (
        <>
            <HvGrid container spacing={0}>
                <HvGrid item xs={1} sm={1} md={3} lg={3} xl={3}>
                    <HvPanel className={classes.leftPanelCss}>
                        <HvGrid container spacing={0}>
                            <HvGrid item xs={3} sm={7} md={11} lg={11} xl={11}>
                                <HvTypography className={classes.paper}>{t('StudiesLabel')}</HvTypography>
                            </HvGrid>
                            <HvGrid item xs={1} sm={1} md={1} lg={1} xl={1}>
                                <HvBadge icon={<PlusIcon />} onClick={() => {
                                    props.handleCreateStudyDialog(true);
                                }
                                } />
                            </HvGrid>
                            <HvGrid item xs={4} sm={4} md={12} lg={12} xl={12}>
                                {studyData}
                            </HvGrid>
                        </HvGrid>
                    </HvPanel>
                </HvGrid>
                <HvGrid item xs={3} sm={7} md={9} lg={9} xl={9}>
                    <HvPanel className={classes.panelCss}>
                        <HvGrid container spacing={0}>
                            <HvGrid item xl={10} lg={10} md={10} sm={7} xs={2}>
                                <HvStack direction="row" spacing={"xs"}>
                                    <ShortNameIconView iconType="Light" shortTitle={selectedStudy?.short_name ? selectedStudy?.short_name : undefined}></ShortNameIconView>
                                    <HvTypography className={classes.textStyle} variant="highlightText" component='h5'>
                                        {selectedStudy?.name ? selectedStudy?.name : '--'}
                                    </HvTypography>
                                    {tagsData}
                                    <Edit onClick={() => {
                                        props.handleCreateStudyDialog(true, false, selectedStudy);
                                    }
                                    }></Edit>
                                </HvStack>
                            </HvGrid>
                            <HvGrid item xl={2} lg={2} md sm={3} xs={3}>
                                <HvStack direction="row" spacing="3px">
                                    <People></People>
                                    <HvTypography className={classes.studyMembersStyle}>{t('StudyMembersLabel')}</HvTypography>
                                </HvStack>
                            </HvGrid>
                        </HvGrid>
                        <HvTypography variant="vizText" component='h5'>
                            {selectedStudy?.description}
                        </HvTypography>
                    </HvPanel>
                    {!loading ? data?.study_resource_group?.length === 0 ?
                        <HvPanel className={classes.groupPanelCss}>
                            <div className={classes.content}>
                                <img className={classes.imagePadding} src={ICONS.NOGROUPIMAGE} alt={`${t('NoStudiesAvailable')}`} />
                                <HvTypography className={classes.textPadding} variant="disabledText" >
                                    {t('NoGroupLabel')}
                                </HvTypography>
                                <HvButton
                                    startIcon={<Add />}
                                    category="secondary"
                                    onClick={e => { setOpenDialog(true) }}
                                >
                                    {" "}
                                    {t('NewGroupLabel')}{" "}
                                </HvButton>
                            </div>
                        </HvPanel>
                        : <StudyGroupsView /> : <HvLoading className={classes.content} />}
                </HvGrid>
            </HvGrid>
            {openDialog && <CreateEditStudyGroupView closeDialog={handleClose} studyId={selectedStudy.study_id} />}
            <HvSnackbar transitionDuration={SNACKBAR_TRANSITION_DURATION} autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION} open={openSnack} onClose={handleSnackClose} offset={0} variant={variant} showIcon label={snackMessage} />
        </>
    )
};

/**
 * Prop Type and Default props are must for all the components going to be implemented in Gridstar
 * @Param 
 **/

StudiesView.propTypes = {
    study: PropTypes.array,
}

StudiesView.defaultProps = {

}

export default StudiesView;