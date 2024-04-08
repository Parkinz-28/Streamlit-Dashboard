import { useEffect, useState } from "react";
import { useParams } from 'react-router-dom';
import { useLazyQuery, useMutation } from "@apollo/client";
import { AUDIT_TRACING } from "@core/services/dataService/projects/mutations.js";
import { GET_LAST_AUDIT_SEEN } from "@core/services/dataService/projects/queries";

const useHistoryDialog = (props) => {
    const { urlProjectId } = useParams();
    const [auditTracing] = useMutation(AUDIT_TRACING);
    const [GetLastAuditSeen] = useLazyQuery(GET_LAST_AUDIT_SEEN, { fetchPolicy: 'no-cache' })
    const [auditLastSeen, setAuditLastSeen] = useState();
    const [auditInitialData, setAuditInitialData] = useState();
    const [auditResponse, setAuditResponse] = useState(true);
    const [lastSeenResponse, setLastSeenResponse] = useState(true);
    const [auditData, setAuditData] = useState();
    const closeHistoryViewDialog = () => {
        props?.closeHistoryDialog();
    }

    useEffect(() => {
        GetLastAuditSeen({
            variables: {
                projectId: urlProjectId
            },
            fetchPolicy: 'network-only'
        }).then((res) => {
            setAuditInitialData(res?.data?.project_audit_seen?.length)
            setAuditLastSeen(res?.data?.project_audit_seen[0].last_audit_id_seen)
            setLastSeenResponse(false)
        }).catch((error) => { });
        auditTracing({
            variables: {
                "p_project_id": urlProjectId
            },
            fetchPolicy: 'network-only'
        }).then((res) => {
            setAuditData(res?.data?.fn_get_project_audit)
            setAuditResponse(false)
        }).catch((error) => { });
    }, [])

    return {
        closeHistoryViewDialog,
        auditData,
        auditLastSeen,
        auditInitialData,
        auditResponse,
        lastSeenResponse
    };
}

export default useHistoryDialog;