import { useTranslation } from "react-i18next";
import { sourceTypes } from "@core/enums";

const useAutoBindUtils = () => {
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
  
export const isNotATask = (sourceType) => {
  return sourceType === sourceTypes.integrator || sourceType === sourceTypes.mmnt
}
 
export default useAutoBindUtils;
