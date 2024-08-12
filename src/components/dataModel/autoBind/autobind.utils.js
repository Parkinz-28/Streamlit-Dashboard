import { useTranslation } from "react-i18next";

const useDisplayMessage = () => {
    const { t } = useTranslation();
    const getDisplayMessage = (applied, skipped) => {
    if (applied === 0) {
        return `${t("No")} ${t("ParametersBoundedMessage")}`;
    }
    if (skipped === 0) {
        return `${applied} ${t("ParametersBoundedMessage")}`;
    }
    return `${applied} ${t("ParametersBoundedMessage")}, ${skipped} ${t("Skipped")}`;
   }
   return {getDisplayMessage}
}

export default useDisplayMessage;