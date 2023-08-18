import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import useSnackBarService from "core/utilities/useSnackBarService";

function ErrorNotifier({ children }) {
  const { displayErrorSnackBar } = useSnackBarService();
  const [doShowError, setDoShowError] = useState(false);
  const showError = useCallback(() => {
    setDoShowError(true);
    if(doShowError){
      displayErrorSnackBar(t("UNAUTHORISED_ACCESS"))
    }
  }, [doShowError]);
  const { t } = useTranslation();

  return (
    <>
      {children(showError)}
    </>
  );
}

export default ErrorNotifier;
