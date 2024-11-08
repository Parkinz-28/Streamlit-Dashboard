import { ESCAPE } from "@core/constants";
import { useSelector } from "react-redux";

const useProfilepopup = (props) => {
    const appRoles = useSelector((store) => store.permissionsStore?.appRole);
    const handleClose = () => {
        props?.setAnchorEl(null);
    };
    const keydownHandler = (event) => {
        if (event.key === ESCAPE) {
            handleClose();
        }
    };
    const openReportIssueWindow = () => {
        const url = import.meta.env.REACT_APP_REPORT_ISSUE_URL;
        window.open(url, "_blank");
    }
    const openAccessWindow = () => {
        const url = import.meta.env.REACT_APP_CHANGE_ACCESS_URL;
        window.open(
            url,
            "_blank"
        )
    }
    const openDocumentationWindow = () => {
        const url = import.meta.env.REACT_APP_DOCUMENTATION_URL;
        window.open(
            url,
            "_blank"
        )
    }
    const openWhatsNewWindow = () => {
        const url = import.meta.env.REACT_APP_WHATS_NEW_URL;
        window.open(
            url,
            "_blank"
        );
    };

    return {
        handleClose,
        keydownHandler,
        openReportIssueWindow,
        openAccessWindow,
        openDocumentationWindow,
        openWhatsNewWindow,
        appRoles
    }
}

export default useProfilepopup;