import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import useSnackBarService from "@core/utilities/useSnackBarService";

function ErrorNotifier({ children }) {
  const [doShowError, setDoShowError] = useState(false);
  const showError = useCallback(() => {
      setDoShowError(true)
  }, [doShowError]);
  const { t } = useTranslation();
  const { displayErrorSnackBar } = useSnackBarService();

  useEffect(() => {
    if(doShowError){
      displayErrorSnackBar(t("SnackBar.UNAUTHORISED_ACCESS"));
    };
  }, [doShowError]);


  return (
    <>
      {children(showError)}
    </>
  );
}

export default React.memo(ErrorNotifier);
