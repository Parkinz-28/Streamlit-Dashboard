import React from "react";
import { makeStyles, useTheme } from "@mui/styles";
import { Edit } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from 'react-i18next';
import { HvPanel, HvGrid, HvStack, HvTypography, HvButton, HvBadge, HvInput } from "@hitachivantara/uikit-react-core";
import { ArchiveNew } from "@hitachivantara/uikit-react-icons"
import useStudieGroups from "./useStudieGroups";
import NewStudyItemView from "../newStudyItem/NewStudyItemView";
import ComputingTaskView from "../tasks/computingTask/ComputingTaskView";

const useStyles = makeStyles((theme) => ({
    studyGroupPanelCss: {
        borderRadius: "0px",
        marginRight: "2px",
        marginTop: "1px",
        height: "110px",
        width: "100%"
    },
    studyGroupViewTextStyle: {
        padding: "5px"
    },
    studyMembersStyle: {
        marginTop: "9px"
    },
    studyGroupLeftPanel: {
        marginRight: "2px",
        marginTop: "1px",
        minHeight: "562px",
        height: "100%",
        width: "220px",
        paddingLeft: "12px",
        paddingRight: "12px",
        borderRight: `3px solid ${theme.hv.palette.atmosphere.atmo3}`,

    },
    studyGroupLeftPanelContainer: {
        paddingBottom: "10px"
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
    groupDialogTitle: {
        padding: theme.hvSpacing(1),
        textAlign: "center",
        ...theme.hv.typography.normalText,
        color: theme.hv.palette.base.base2,
        display: "flex",
        alignItems: "center",
    },
}));

function StudyGroupsView(props) {
    const {
        handleStudyGroup,
        selectedStudyGroup,
        editStudyGroup,
        setOpenDialog,
        getSelectedValue,
        setComputingTask,
        computingTask
    } = useStudieGroups(props);
    const theme = useTheme();
    const classes = useStyles();
    const { t } = useTranslation();
    const styling = useStyles();
    console.log("props.studyGroups", props.studyGroups);

    let studyGroupData = props.studyGroups ? props.studyGroups?.map((studyGroup) => {
        return (
            <HvGrid container spacing={0} style={{ background: studyGroup.study_resource_group_id === selectedStudyGroup?.study_resource_group_id ? theme.hv.palette.atmosphere.atmo2 : "" }} className={classes.iconAndText} onClick={() => handleStudyGroup(studyGroup)}>
                <HvGrid>
                    <HvTypography>{studyGroup.name}</HvTypography>
                </HvGrid>
            </HvGrid>)
    }) : null;

    return (
        <>
            <HvGrid container spacing={0}>
                <HvGrid>
                    <HvPanel className={classes.studyGroupLeftPanel}>
                        <HvGrid container spacing={0} className={classes.studyGroupLeftPanelContainer}>
                            <HvGrid item xs={3} sm={6} md={10} lg={10} xl={10}>
                                <HvTypography className={classes.groupDialogTitle}>{t('StudyGroupDialogTitle')}</HvTypography>
                            </HvGrid>
                            <HvGrid item xs={1} sm={2} md={2} lg={2} xl={2}>
                                <HvButton id="addStudy" icon category="ghost" onClick={() => {
                                    props.setOpenDialog(true);
                                }}>
                                    <HvBadge icon={<ArchiveNew />} />
                                </HvButton>
                            </HvGrid>
                        </HvGrid>
                        <HvGrid item xs={4} sm={4} md={12} lg={12} xl={12}>
                            {studyGroupData}
                        </HvGrid>
                    </HvPanel>
                </HvGrid>
                <HvGrid>
                    <HvPanel className={classes.studyGroupPanelCss}>
                        <HvGrid container spacing={0} item xs={4} sm={8} md={12} lg={12} xl={12}>
                            <HvGrid item xs={12} sm={12} md={12} lg={8} xl={8}>
                                <HvStack direction="row" spacing={"xs"}>
                                    <HvTypography className={classes.studyGroupViewTextStyle} variant="highlightText" component='h5'>
                                        {selectedStudyGroup?.name}
                                    </HvTypography>
                                    <Edit onClick={() => { editStudyGroup(selectedStudyGroup) }}></Edit>
                                    <NewStudyItemView getSelectedValue={getSelectedValue} />
                                </HvStack>
                            </HvGrid>
                        </HvGrid>
                    </HvPanel>
                </HvGrid>
            </HvGrid>
            {computingTask && <ComputingTaskView computingTask={computingTask} setComputingTask={setComputingTask} selectedStudyGroup={selectedStudyGroup} />}
        </>
    )
};


export default StudyGroupsView;