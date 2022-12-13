import { HvBadge, HvGrid, HvStack, HvTypography } from "@hitachivantara/uikit-react-core";
import StateIconView from '../../../../../components/StateIcon/StateIconView';
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import { ICONS } from "../../../../../assets/icons/icons"
import { Pause, Archives } from "@hitachivantara/uikit-react-icons";
import { projectStatus } from "../../../../../core/enums"

function ProjectStatus(props) {
    const { t } = useTranslation();
    const useStyles = makeStyles((theme) => ({
        commonStyles: {
            display: "flex",
            alignContent: "center",
            borderRadius: "4px",
            backgroundColor: `${props.data.status === projectStatus.ACTIVE ? theme.hv.palette.semantic.sema7
                : props.data.status === projectStatus.COMPLETED ? theme.hv.palette.semantic.sema8
                    : props.data.status === projectStatus.DRAFT ? theme.hv.palette.atmosphere.atmo1
                        : theme.hv.palette.atmosphere.atmo4}`,
            border: `${props.data.status === projectStatus.DRAFT ? `1px solid ${theme.hv.palette.atmosphere.atmo3}` : ""}`,
            padding: `${props.data.status === projectStatus.ON_HOLD || props.data.status === projectStatus.ARCHIVED
                ? "0px 10px 0px 0px" : "7.5px 10px"}`
        },
        activeTextStyles: {
            color: theme.hv.palette.accent.acce2,
            marginLeft: "8px"
        },
        completedTextStyles: {
            color: theme.hv.palette.semantic.sema1,
            marginLeft: "8px"
        },
        draftTextStyles: {
            marginLeft: "8px"
        },
        badgeStyles: {
            paddingTop: "1px"
        },
        archiveLabel: {
            marginTop: '8px'
        },
    }));
    const containerStyles = useStyles();

    return (
        <>
            {props.data.status === projectStatus.DRAFT ?
                <HvGrid className={containerStyles.commonStyles}>
                    <HvBadge icon={<StateIconView type={t("Draft")} />} className={containerStyles.badgeStyles} />
                    <HvTypography id={"draft_"+[props.data.project_name]} className={containerStyles.draftTextStyles}>{t("Draft")}</HvTypography>
                </HvGrid>
                : props.data.status === projectStatus.ACTIVE ?
                    <HvGrid className={containerStyles.commonStyles}>
                        <HvBadge icon={<StateIconView type={t("Active")} />} className={containerStyles.badgeStyles} />
                        <HvTypography id={"active_"+[props.data.project_name]} className={containerStyles.activeTextStyles}>{t("Active")}</HvTypography>
                    </HvGrid>
                    :
                    props.data.status === projectStatus.COMPLETED ?
                        <HvGrid className={containerStyles.commonStyles}>
                            <HvBadge icon={<img src={ICONS.COMPLETED} />} className={containerStyles.badgeStyles} />
                            <HvTypography id={"completed_"+[props.data.project_name]} className={containerStyles.completedTextStyles}>{t("Completed")}</HvTypography>
                        </HvGrid> :
                        props.data.status === projectStatus.ARCHIVED ?
                            <HvGrid className={containerStyles.commonStyles}>
                                <HvBadge icon={<Archives />} />
                                <HvTypography id={"archived_"+[props.data.project_name]} className={containerStyles.archiveLabel}>{t("ArchivedLabel")}</HvTypography>
                            </HvGrid> :
                            props.data.status === projectStatus.ON_HOLD ?
                                <HvGrid className={containerStyles.commonStyles}>
                                    <HvBadge icon={<Pause />} />
                                    <HvTypography id={"onhold_"+[props.data.project_name]} className={containerStyles.archiveLabel} > {t("OnHold")}</HvTypography>
                                </HvGrid> :
                                ""
            }
        </>
    )
}

export default ProjectStatus