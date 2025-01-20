import { ESCAPE } from "@core/constants";
import { useSelector } from "react-redux";
import { useSubscription } from "@apollo/client";
import { SETTINGS_LINKS } from "@core/constants";
import { GET_GENERAL_SETTINGS_DETAILS } from "@core/services/dataService/workSpace/subscription";

const useProfilepopup = (props) => {
    const appRoles = useSelector((store) => store.permissionsStore?.appRole);

    const { data: settingsDetails } = useSubscription(GET_GENERAL_SETTINGS_DETAILS);
    const urls = settingsDetails?.general_settings || [];

    const urlMap = urls.reduce((acc, setting) => {
      acc[setting.setting_name] = setting.setting_value;
      return acc;
    }, {});

    const handleClose = () => {
        props?.setAnchorEl(null);
    };
    const keydownHandler = (event) => {
        if (event.key === ESCAPE) {
            handleClose();
        }
    };
    const openReportIssueWindow = () => {
        const url = urlMap[SETTINGS_LINKS.REPORT_ISSUE];
        window.open(url, "_blank");
    };

    const openAccessWindow = () => {
        const url = urlMap[SETTINGS_LINKS.CHANGE_ACCESS];
        window.open(url, "_blank");
    };

    const openDocumentationWindow = () => {
        const url = urlMap[SETTINGS_LINKS.DOCUMENTATION];
        window.open(url, "_blank");
    };

    const openWhatsNewWindow = () => {
        const url = urlMap[SETTINGS_LINKS.WHATS_NEW];
        window.open(url, "_blank");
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
