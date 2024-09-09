import React from "react";
import {
    HvLoading, HvDialogContent, HvTypography
} from "@hitachivantara/uikit-react-core";
import { HvTimeAgo } from '@hitachivantara/uikit-react-lab';
import { makeStyles } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import { Tool, Add } from "@hitachivantara/uikit-react-icons";
import StageHistoryView from "./StageHistoryView";
import TitleHistoryView from "./TitleHistoryView";
import AddedStationHistoryView from "./AddedStationHistoryView";
import AddedDeletedMemberHistoryView from "./AddedDeletedMemberHistoryView";
import AddedStudiesHistoryView from "./AddedStudiesHistoryView";
import StatusHistoryView from "./StatusHistoryView";
import CreatedHistoryView from "./CreatedHistoryView";
import UpdatedStationHistoryView from "./UpdatedStationHistoryView";
import ShortNameHistoryView from "./ShortNameHistoryView";
import UpdatedMemberHistoryView from "./UpdatedMemberHistoryView";
import { PROJECT_CREATED, DUPLICATE_PROJECT_CREATED, MEMBERS_LIST_UPDATED, MEMBER_LEFT, APPROVAL_VISIBILITY_ACTIONS } from "@core/constants";
import DeletedStationHistoryView from "./DeletedStationHistoryView";
import VisibilityHistoryView from "./VisibilityHistoryView";
import ApprovalVisibilityHistoryView from "./ApprovalVisibilityHistoryView";
import { useTranslation } from "react-i18next";
import useHistoryDialog from "../useHistoryDialog";

const useStyles = makeStyles((theme) => ({
    dialogPopUp: {
        overflow: "hidden",
        "& .HvDialog-paper": {
            width: "500px",
            height: "80%"
        }
    },
    dialogTitle: {
        paddingTop: "20px",
        marginBottom: "20px",
        borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
    },
    timeStyle: {
        margin: "-37px 0px 4px 350px",
        display: "flex"
    },
    toolStyle: {
        display: "flex"
    },
    sectionStyle: {
        margin: "10px 0px 0px 0px"
    },
    lastSeenStyle: {
        marginTop: "10px"
    },
    borderStyle: {
        display: "flex",
        flexDirection: "row",
        borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
    },
    loader: {
        width: 500,
        height: 395,
    },
    toolIconStyle: {
        margin: "-32px 0px 20px 44px",
    },
    timeStamp: {
        fontSize: "10px",
        color: theme.hv.palette.atmosphere.atmo5
    },
    deleteIcon: {
        margin: "0px 0px 0px 0px"
    },
    emptyHistory: {
        padding: "4px 20px 0px 20px",
        lineHeight: "21px"
    },
    stateStyle: {
        margin: "0px 0px 20px 45px",
    },
    memberLeftStyle: {
        backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
        marginLeft: "5px"
    },
    memberIconStyle: {
        width: "18px",
        height: "22px" ,
        marginLeft:"8px"
    }
}));

const ProjectHistoryView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();
    const {
        auditResponse,
        auditData,
        auditInitialData,
        auditLastSeen,
        nullUndefinedCheck
    } = useHistoryDialog(props);

    const renderAuditContent = (audit, auditDate, projectCreate, memberListUpdated) => {
        const auditVisibility = audit?.updated_values?.visibility;
        return (
            <>
                {audit?.updated_values && (Object.keys(audit?.updated_values).length !== 0 || audit?.note !== null) &&
                    <>
                        <div className={styling.sectionStyle}>
                            <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                            {audit.action === MEMBER_LEFT 
                                ? <img alt="user-info" className={styling.memberIconStyle} src={ICONS.MEMBERS} /> 
                                : (projectCreate ? <Add /> : <Tool />)}
                            </HvTypography>
                            <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                {audit.changed_by?.given_name}  {audit.changed_by?.family_name}
                            </HvTypography>
                            <HvTypography className={styling.timeStyle} variant="vizTextDisabled" >
                                <HvTimeAgo className={styling.timeStamp} timestamp={auditDate} id="lastactive-time" />
                            </HvTypography>
                            {audit.action == MEMBER_LEFT && <HvTypography className={styling.stateStyle}>
                                 { t("MemberLeft")}
                            </HvTypography>}               
                        </div>
                        {nullUndefinedCheck(projectCreate, audit?.updated_values?.project_name?.old, audit?.updated_values?.project_name?.old) && (
                            <TitleHistoryView
                                auditTracingData={audit}
                            />
                        )}
                        {nullUndefinedCheck(projectCreate, audit?.updated_values?.short_name?.old, audit?.updated_values?.short_name?.old) && (
                            <ShortNameHistoryView
                                auditTracingData={audit}
                            />
                        )}
                        {!projectCreate && audit?.note !== null && (
                            <StageHistoryView
                                auditTracingData={audit}
                            />
                        )}
                        {nullUndefinedCheck(projectCreate, audit?.updated_values?.AddedStudies, audit?.updated_values?.AddedStudies) && (
                            <AddedStudiesHistoryView
                                auditTracingData={audit}
                            />
                        )}
                        {nullUndefinedCheck(projectCreate, audit?.updated_values?.AddedStation , audit?.updated_values?.AddedStation) && (
                            <AddedStationHistoryView
                                auditTracingData={audit}
                            />
                        )}
                        {!projectCreate && memberListUpdated && (audit?.updated_values?.AddedMembers !== null || audit?.updated_values?.DeletedMembers !== null) &&
                         (audit?.updated_values?.AddedMembers !== undefined || audit?.updated_values?.DeletedMembers !== undefined) && (
                            <AddedDeletedMemberHistoryView
                                auditTracingData={audit}
                            />
                        )}
                         {memberListUpdated && nullUndefinedCheck(projectCreate, audit?.updated_values?.UpdatedMembers, audit?.updated_values?.UpdatedMembers) && (
                            <UpdatedMemberHistoryView
                                auditTracingData={audit}
                            />
                        )}
                        {nullUndefinedCheck(projectCreate, audit?.updated_values?.DeletedStation, audit?.updated_values?.DeletedStation) && (
                            <DeletedStationHistoryView
                                auditTracingData={audit}
                            />
                        )}
                        {nullUndefinedCheck(projectCreate, audit?.updated_values?.UpdatedStation, audit?.updated_values?.UpdatedStation) && (
                            <UpdatedStationHistoryView
                                auditTracingData={audit}
                            />
                        )}
                        {nullUndefinedCheck(projectCreate, audit?.updated_values?.status?.old, audit?.updated_values?.status?.old) && (
                            <StatusHistoryView
                                auditTracingData={audit}
                            />
                        )}
                        {nullUndefinedCheck(projectCreate, audit?.updated_values?.visibility?.old, audit?.updated_values?.visibility?.old) && !(APPROVAL_VISIBILITY_ACTIONS.includes(audit?.action)) && (
                            <VisibilityHistoryView
                                auditTracingData={audit}
                            />
                        )}
                        {!projectCreate &&
                            auditVisibility?.old !== null &&
                            auditVisibility?.old !== undefined &&
                            auditVisibility?.new !== null &&
                            auditVisibility?.new !== undefined &&
                            APPROVAL_VISIBILITY_ACTIONS.includes(audit?.action) &&
                            <ApprovalVisibilityHistoryView
                                auditTracingData={audit}
                            />
                        }
                        {projectCreate && audit?.updated_values?.project_name?.old === null && (
                            <CreatedHistoryView
                                auditTracingData={audit}
                            />)}
                    </>
                }
            </>
        )
    };

    return (
        <>  
            {auditResponse &&
                <HvLoading className={styling.loader} />
            }
            {auditData?.length === 0 && !auditResponse &&
                <HvTypography className={styling.emptyHistory}>{t("EmptyHistoryMsg")}</HvTypography>
            }
            {!auditResponse && auditInitialData > 0 &&
                <HvDialogContent>
                    {auditData?.filter(audit => auditLastSeen < audit?.audit_id)?.map((audit) => {
                        const auditDate = audit.updated_at + "+00:00";
                        const projectCreate = audit?.action?.includes(PROJECT_CREATED) || audit?.action?.includes(DUPLICATE_PROJECT_CREATED)
                        const memberListUpdated = audit?.action?.includes(MEMBERS_LIST_UPDATED)
                        return (
                            <>
                               {renderAuditContent(audit, auditDate, projectCreate, memberListUpdated)}
                            </>
                        );
                    })}
                    {auditData?.filter(audit => auditLastSeen < audit?.audit_id).length > 0 && (
                        <img alt="" className={styling.lastSeenStyle} src={ICONS.LASTSEEN}></img>
                    )}
                    {auditData?.filter(audit => auditLastSeen >= audit?.audit_id)?.map((audit) => {
                        const auditDate = audit.updated_at + "+00:00";
                        const projectCreate = audit?.action?.includes(PROJECT_CREATED) || audit?.action?.includes(DUPLICATE_PROJECT_CREATED)
                        const memberListUpdated = audit?.action?.includes(MEMBERS_LIST_UPDATED)
                        return (
                            <>
                                {renderAuditContent(audit, auditDate, projectCreate, memberListUpdated)}
                            </>
                        );
                    })}
                </HvDialogContent>}
            {!auditResponse && auditInitialData === 0 &&
                <HvDialogContent>
                    {auditData?.map((audit) => {
                        const auditDate = audit.updated_at + "+00:00";
                        const projectCreate = audit?.action?.includes(PROJECT_CREATED) || audit?.action?.includes(DUPLICATE_PROJECT_CREATED)
                        const memberListUpdated = audit?.action?.includes(MEMBERS_LIST_UPDATED)
                         return (
                            <>
                            {renderAuditContent(audit, auditDate, projectCreate, memberListUpdated)}
                            </>
                            );
                    })}
                </HvDialogContent>
            }
        </>
    );
};

  export default React.memo(ProjectHistoryView);
