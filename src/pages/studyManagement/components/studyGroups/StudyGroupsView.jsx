import React from "react";
import { makeStyles, useTheme } from "@mui/styles";
import { Edit } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from 'react-i18next';
import { HvPanel, HvGrid, HvStack, HvTypography, HvButton } from "@hitachivantara/uikit-react-core";
import { ArchiveNew } from "@hitachivantara/uikit-react-icons"
import useStudieGroups from "./useStudieGroups";


const useStyles = makeStyles((theme) => ({
    studyGroupPanelCss: {
        borderRadius: "0px",
        marginRight: "2px",
        marginTop: "1px",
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
        setOpenDialog
    } = useStudieGroups(props);
    const theme = useTheme();
    const classes = useStyles();
    const { t } = useTranslation();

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
                        <HvGrid container spacing={0}>
                            <HvGrid>
                                <HvTypography className={classes.groupDialogTitle}>{t('StudyGroupDialogTitle')}</HvTypography>
                            </HvGrid>
                            <HvGrid item xs={4} sm={4} md={12} lg={12} xl={12}>
                                {studyGroupData}
                            </HvGrid>
                        </HvGrid>
                    </HvPanel>
                </HvGrid>
                <HvGrid>
                    <HvPanel className={classes.studyGroupPanelCss}>
                        <HvGrid container spacing={0}>
                            <HvGrid>
                                <HvStack direction="row" spacing={"xs"}>
                                    <HvTypography className={classes.studyGroupViewTextStyle} variant="highlightText" component='h5'>
                                        {selectedStudyGroup?.name}
                                    </HvTypography>
                                    <Edit onClick={() => { editStudyGroup(selectedStudyGroup) }}></Edit>
                                </HvStack>
                            </HvGrid>
                        </HvGrid>
                    </HvPanel>
                </HvGrid>
            </HvGrid>
        </>
    )
};


export default StudyGroupsView;