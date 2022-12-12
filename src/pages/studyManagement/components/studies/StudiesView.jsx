import React from "react";
import PropTypes from "prop-types";
import { makeStyles, useTheme } from "@mui/styles";
import { Edit, People, Add } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from 'react-i18next';
import { HvBadge, HvPanel, HvTag, HvGrid, HvStack, HvTypography, HvButton, HvLoading } from "@hitachivantara/uikit-react-core";
import ShortNameIconView from "../../../../components/shortNameIcon/ShortNameIconView";
import PlusIcon from "../../components/PlusIcon";
import { ICONS } from "../../../../assets/icons/icons"
import useStudies from "./useStudies";
import CreateEditStudyGroupView from "../dialogs/createEditStudyGroup/CreateEditStudyGroupView";
import StudyGroupsView from "../studyGroups/StudyGroupsView";
import { defaultAppStyles } from "../../../../core/themes/defaultAppStyles";
import { SnackBarView } from "../../../../components";
import StudyMembersView from "../dialogs/studyMembers/StudyMembersView";
import { PRIVILEGES } from "../../../../core/constants";

const useStyles = makeStyles((theme) => ({
    panelCss: {
        borderRadius: "0px",
        borderTop: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
        borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`
    },
    groupPanelCss: {
        borderRadius: "0px",
        marginLeft: "1px"
    },
    chip: {
        height: "20px",
        marginRight: "3px",
        marginTop: "4px"
    },
    textStyle: {
        padding: "5px"
    },
    leftPanelCss: {
        minHeight: "555px",
        height: "100%",
        paddingLeft: "12px",
        paddingRight: "12px",
        borderTop: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
        borderRight: `2px solid ${theme.hv.palette.atmosphere.atmo3}`
    },
    iconAndText: {
        height: "32px",
        borderRadius: "2px",
        margin: "5px",
        padding: "4px",
        '&:hover': {
            background: theme.hv.palette.atmosphere.atmo3,
            cursor: "pointer",
            border: 'none',
        }
    },
    paper: {
        padding: theme.hvSpacing(1),
        textAlign: "center",
        ...theme.hv.typography.normalText,
        color: theme.hv.palette.base.base2,
        display: "flex",
        alignItems: "center",
        fontSize: "14px",
        fontWeight: "600"
    },
    studyTextStyle: {
        padding: "4px",
        overflow: "hidden",
        textOverflow: "ellipsis",
        marginLeft: "9px",
        fontSize: "12px",
        fontWeight: "600",
        whiteSpace: "nowrap"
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
    gridCss: {
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
    },
    tagsCss: {
        width: 'auto',
    },
    descTextStyle: {
        overflowWrap: "break-word"
    }
}));

function StudiesView(props) {
    const {
        data,
        loading,
        error,
        handleStudy,
        selectedStudyData,
        openDialog,
        setOpenDialog,
        openSnack,
        variant,
        snackMessage,
        handleClose,
        handleSnackClose,
        studyGroups,
        editStudyGroup,
        editGroup,
        selectedStudyGroup,
        openStudyMembersDialog,
        setOpenStudyMembersDialog,
        cancelStudyMembersDialog,
        applicationRoles,
        editStudyRoles,
        newGroupsRoles
    } = useStudies(props);
    const theme = useTheme();
    const classes = useStyles();
    const { t } = useTranslation();
    const appStyles = defaultAppStyles();
    let studyData = props.study ? props.study?.map((study) => {
        return (
            <HvGrid key={study.study_id} container spacing={0} style={{ background: study.study_id === selectedStudyData?.study_id ? theme.hv.palette.semantic.sema7 : "" }} className={classes.iconAndText} onClick={() => handleStudy(study)}>
                <HvGrid item xs={1} sm={2} md={1} lg={1} xl={1}>
                    <ShortNameIconView selected={study.study_id === selectedStudyData?.study_id ? true : false} iconType="Light" shortTitle={study.short_name ? study.short_name : undefined}></ShortNameIconView>
                </HvGrid>
                <HvGrid item xs={3} sm={6} md={11} lg={11} xl={11}>
                    <HvTypography style={{
                        color: study.study_id === selectedStudyData?.study_id ? theme.hv.palette.accent.acce2
                            : ""
                    }} className={classes.studyTextStyle} >{study.name}</HvTypography>
                </HvGrid>
            </HvGrid>)
    }) : null;
    let tagsData = selectedStudyData?.tags?.map((tag) => {
        return (
            <HvTag key={tag.name} className={classes.chip} label={tag.name + ": " + tag.value}></HvTag>
        )
    });
    return (
        <>
            <HvGrid container spacing={0}>
                <HvGrid item xs={1} sm={3} md={3} lg={2} xl={2}>
                    <HvPanel className={classes.leftPanelCss}>
                        <HvGrid container spacing={0}>
                            <HvGrid item xs={3} sm={7} md={10} lg={10} xl={10}>
                                <HvTypography className={classes.paper} >{t('StudiesLabel')}</HvTypography>
                            </HvGrid>
                            <HvGrid item xs={1} sm={1} md={2} lg={2} xl={2}>
                                {  applicationRoles?.privileges?.includes(PRIVILEGES.APPLICATION.NEW_STUDY) &&
                                    <HvButton id="addStudy" icon category="ghost" onClick={() => {
                                        props.createStudyDialog();
                                    }}>
                                        <HvBadge icon={<PlusIcon />} />
                                    </HvButton>
                                }
                            </HvGrid>
                            <HvGrid item xs={4} sm={8} md={12} lg={12} xl={12}>
                                {studyData}
                            </HvGrid>
                        </HvGrid>
                    </HvPanel>
                </HvGrid>
                <HvGrid className={classes.gridCss} item xs={3} sm={5} md={9} lg={10} xl={10}>
                    <HvGrid container spacing={0}>
                        <HvGrid item xs={4} sm={8} md={12} lg={12} xl={12}>
                            <HvPanel className={classes.panelCss}>
                                <HvGrid container spacing={0}>
                                    <HvGrid item xs={3} sm={8} md={10} lg={10} xl={10}>
                                        <HvStack direction="row" spacing={"xs"}>
                                            <HvStack><ShortNameIconView iconType="Light" shortTitle={selectedStudyData?.short_name ? selectedStudyData?.short_name : undefined}></ShortNameIconView></HvStack>
                                            <HvTypography className={classes.textStyle} variant="highlightText" component='h5'>
                                                {selectedStudyData?.name ? selectedStudyData?.name : '--'}
                                            </HvTypography>
                                            <HvStack className={classes.tagsCss}>
                                                {tagsData}
                                            </HvStack>

                                            {( applicationRoles?.privileges?.includes(PRIVILEGES.APPLICATION.EDIT_STUDY)) || editStudyRoles
                                                ?
                                                <HvButton id="editStudy" icon category="ghost"><Edit onClick={() => {
                                                    props.editStudyDialog();
                                                }
                                                }></Edit></HvButton> : ''}
                                        </HvStack>
                                    </HvGrid>
                                    <HvGrid item xs={1} sm={4} md={2} lg={2} xl={2}>
                                        <HvStack direction="row">
                                            <HvButton id="studyMember" category="ghost" onClick={() => { setOpenStudyMembersDialog(true); }}><People></People>
                                                <HvTypography>{t('StudyMembersLabel')}</HvTypography>
                                            </HvButton>
                                        </HvStack>
                                    </HvGrid>
                                </HvGrid>
                                <HvTypography className={classes.descTextStyle} variant="vizText" component='h5'>
                                    {selectedStudyData?.description}
                                </HvTypography>
                            </HvPanel>
                        </HvGrid>
                        <HvGrid item xs={4} sm={8} md={12} lg={12} xl={12}>
                            {!loading ? data?.study_resource_group?.length === 0 ?
                                <HvPanel className={classes.groupPanelCss}>
                                    <div className={classes.content}>
                                        <img className={classes.imagePadding} src={ICONS.NOGROUPIMAGE} alt={`${t('NoStudiesAvailable')}`} />
                                        <HvTypography className={classes.textPadding} variant="disabledText" >
                                            {t('NoGroupLabel')}
                                        </HvTypography>
                                        {
                                            applicationRoles?.privileges?.includes(PRIVILEGES.APPLICATION.NEW_STUDY_GROUP) ||
                                             newGroupsRoles
                                                ?
                                                <div className={appStyles.secondaryLayoutBtn}>
                                                    <HvButton
                                                        id="createNewGroup"
                                                        startIcon={<Add />}
                                                        category="secondary"
                                                        onClick={e => { setOpenDialog(true) }}
                                                    >
                                                        {" "}
                                                        {t('NewGroupLabel')}{" "}
                                                    </HvButton>
                                                </div> : ''
                                        }
                                    </div>
                                </HvPanel>
                                : <StudyGroupsView studyGroups={studyGroups} setOpenDialog={setOpenDialog} selectedGroup={selectedStudyGroup} editStudyGroup={editStudyGroup} selectedStudyData={selectedStudyData} /> : <HvLoading className={classes.content} />}
                        </HvGrid>
                    </HvGrid>
                </HvGrid>
            </HvGrid>
            {openDialog && <CreateEditStudyGroupView editGroup={editGroup} closeDialog={handleClose} studyId={selectedStudyData.study_id} />}
            {
                openStudyMembersDialog &&
                <StudyMembersView openStudyMembersDialog={openStudyMembersDialog}
                    studyId={selectedStudyData.study_id}
                    cancelStudyMembersDialog={cancelStudyMembersDialog} />
            }
            <SnackBarView
                openSnack={openSnack}
                handleSnackClose={handleSnackClose}
                snackMessage={snackMessage}
                variant={variant}
            />
        </>
    )
};
/**
 * Prop Type and Default props are must for all the components going to be implemented in Gridstar
 * @Param 
 **/

StudiesView.propTypes = {
    study: PropTypes.array,
    selectedStudyData: PropTypes.object,
}

StudiesView.defaultProps = {

}

export default StudiesView;