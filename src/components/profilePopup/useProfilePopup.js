import { ESCAPE } from "@core/constants";
import { useSelector } from "react-redux";
import { useSubscription } from "@apollo/client";
import { GET_GENERAL_SETTINGS_DETAILS } from "@core/services/dataService/workSpace/subscription"; // Replace with your subscription query

const useProfilepopup = (props) => {
    const appRoles = useSelector((store) => store.permissionsStore?.appRole);

    const { data: settingsDetails } = useSubscription(GET_GENERAL_SETTINGS_DETAILS);
    const urls = settingsDetails?.general_settings || [];

    const urlMap = settingsDetails?.general_settings.reduce((acc, setting) => {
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
        const url = urlMap["Report Issue or Suggestion"];
        window.open(url, "_blank");
    };

    const openAccessWindow = () => {
        const url = urlMap["Change Access Level"];
        window.open(url, "_blank");
    };

    const openDocumentationWindow = () => {
        const url = urlMap["Documentation"];
        window.open(url, "_blank");
    };

    const openWhatsNewWindow = () => {
        const url = urlMap["What's New"];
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
