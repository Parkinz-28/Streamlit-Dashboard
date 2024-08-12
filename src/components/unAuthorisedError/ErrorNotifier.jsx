import React, { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";

import { ERROR, SNACKBAR_AUTO_HIDE_DURATION } from "@core/constants";
import SnackBarView from "../snackBar/SnackBarView";
import useErrorNotifier from "./useErrorNotifier";

function ErrorNotifier({ children }) {
  const [doShowError, setDoShowError] = useState(false);
  const showError = useCallback(() => setDoShowError(true), [doShowError]);
  const { openSnack, handleSnackClose } = useErrorNotifier();
  const { t } = useTranslation();

  return (
    <>
      {doShowError ? (
        <SnackBarView
          customized={true}
          variant={ERROR}
          snackMessage={t("UNAUTHORISED_ACCESS")}
          openSnack={openSnack}
          handleSnackClose={handleSnackClose}
          autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION}
        />
      ) : null}
      {children(showError)}
    </>
  );
}

export default React.memo(ErrorNotifier);
