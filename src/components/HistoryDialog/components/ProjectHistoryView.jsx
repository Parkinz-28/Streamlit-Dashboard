import React from "react";
import {
    HvLoading, HvDialogContent, HvTypography,
} from "@hitachivantara/uikit-react-core";
import { styles } from './styles';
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
import TimeAgo from "@components/timeAgo/TimeAgo";

const ProjectHistoryView = (props) => {
    const styling = styles;
    const { t } = useTranslation();
    const {
        auditResponse,
        auditData,
        auditInitialData,
        auditLastSeen,
        nullUndefinedCheck
    } = useHistoryDialog(props);


    const renderAuditContent = (audit, auditDate, projectCreate, memberListUpdated, index) => {

        const auditVisibility = audit?.updated_values?.visibility;
        return (
            <>
                {audit?.updated_values && (Object.keys(audit?.updated_values).length !== 0 || audit?.note !== null) &&
                    <div id={"audit-action-" + index}>
                        <div id={"audit-action-" + index + "-author-name"} className={styling.projectHistorySectionStyle}>
                            <HvTypography className={styling.projectHistoryToolStyle} variant="vizTextDisabled">
                                {audit.action === MEMBER_LEFT
                                    ? <img alt="user-info" className={styling.memberIconStyle} src={ICONS.MEMBERS} />
                                    : (projectCreate ? <Add /> : <Tool />)}
                            </HvTypography>
                            <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                {audit.changed_by?.given_name}  {audit.changed_by?.family_name}
                            </HvTypography>
                            <HvTypography className={styling.projectHistoryTimeStyle} variant="vizTextDisabled" >
                                <TimeAgo className={styling.timeStamp} timestamp={auditDate} id={"audit-action-" + index + "-timestamp"} />
                            </HvTypography>
                            {audit.action == MEMBER_LEFT && <HvTypography className={styling.projectHistoryStateStyle}>
                                {t("Projects.MemberLeft")}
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
                        {nullUndefinedCheck(projectCreate, audit?.updated_values?.AddedStation, audit?.updated_values?.AddedStation) && (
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
                    </div>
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
                <HvTypography className={styling.emptyHistory}>{t("Global.EmptyHistoryMsg")}</HvTypography>
            }
            {!auditResponse && auditInitialData > 0 &&
                <HvDialogContent className={styling.contentStyle} indentContent>
                    {auditData?.filter(audit => auditLastSeen < audit?.audit_id)?.map((audit) => {
                        const auditDate = audit.updated_at + "+00:00";
                        const projectCreate = audit?.action?.includes(PROJECT_CREATED) || audit?.action?.includes(DUPLICATE_PROJECT_CREATED)
                        const memberListUpdated = audit?.action?.includes(MEMBERS_LIST_UPDATED)
                        return (
                            <>
                                {renderAuditContent(audit, auditDate, projectCreate, memberListUpdated, auditData.length - auditData.indexOf(audit))}
                            </>
                        );
                    })}
                    {
                        auditData?.filter(audit => {
                            const isUpdatedValuesNotEmpty = !!audit?.updated_values && Object.keys(audit?.updated_values).length > 0;
                            return (auditLastSeen < audit?.audit_id) && isUpdatedValuesNotEmpty;
                        }).length > 0 &&
                        (<img alt="" className={styling.projectHistoryLastSeenStyle} src={ICONS.LASTSEEN}></img>)
                    }
                    {auditData?.filter(audit => auditLastSeen >= audit?.audit_id)?.map((audit) => {
                        const auditDate = audit.updated_at + "+00:00";
                        const projectCreate = audit?.action?.includes(PROJECT_CREATED) || audit?.action?.includes(DUPLICATE_PROJECT_CREATED)
                        const memberListUpdated = audit?.action?.includes(MEMBERS_LIST_UPDATED)
                        return (
                            <>
                                {renderAuditContent(audit, auditDate, projectCreate, memberListUpdated, auditData.length - auditData.indexOf(audit))}
                            </>
                        );
                    })}
                </HvDialogContent>}
            {!auditResponse && auditInitialData === 0 &&
                <HvDialogContent className={styling.contentStyle} indentContent>
                    {auditData?.map((audit) => {
                        const auditDate = audit.updated_at + "+00:00";
                        const projectCreate = audit?.action?.includes(PROJECT_CREATED) || audit?.action?.includes(DUPLICATE_PROJECT_CREATED)
                        const memberListUpdated = audit?.action?.includes(MEMBERS_LIST_UPDATED)
                        return (
                            <>
                                {renderAuditContent(audit, auditDate, projectCreate, memberListUpdated, auditData.length - auditData.indexOf(audit))}
                            </>
                        );
                    })}
                </HvDialogContent>
            }
        </>
    );
};

export default React.memo(ProjectHistoryView);
