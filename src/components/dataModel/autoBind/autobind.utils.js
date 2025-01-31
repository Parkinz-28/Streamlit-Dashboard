import { useTranslation } from "react-i18next";

const useDisplayMessage = () => {
    const { t } = useTranslation();
    const getDisplayMessage = (applied, skipped) => {
    if (applied === 0) {
        return `${t("Autobind.No")} ${t("Autobind.ParametersBoundedMessage")}`;
    }
    if (skipped === 0) {
        return `${applied} ${t("Autobind.ParametersBoundedMessage")}`;
    }
    return `${applied} ${t("Autobind.ParametersBoundedMessage")}, ${skipped} ${t("Skipped")}`;
   }
   return {getDisplayMessage}
}

export default useDisplayMessage;