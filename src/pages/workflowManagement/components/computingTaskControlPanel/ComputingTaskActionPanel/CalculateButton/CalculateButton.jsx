import React, { Fragment } from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import {
    HvButton,
} from "@hitachivantara/uikit-react-core";
import { Download, Play } from "@hitachivantara/uikit-react-icons";
import useCalculateButton from "./useCalculateButton";
import ConfirmationDialogView from "../../../../../../components/confirmationDialog/ConfimationDialogView";

function CalculateButton(props) {
    const { t } = useTranslation();
    const { handleCalculate, calutating, handleCancelCalculate, openConfirmationDialog, setConfirmationDialog, handleSaveConfirmation } = useCalculateButton(props);
    return (
        <>
            <HvButton category="ghost" startIcon={<Download />} aria-label="Download">
                {t("Download")}
            </HvButton>
            {!calutating &&
                <HvButton category="ghost" startIcon={<Play />} aria-label="Play" onClick={handleCalculate}>
                    {t("Calculate")}
                </HvButton>
            }
            {calutating &&
                <><HvButton category="semantic">
                    {t("Calculating")}
                </HvButton>
                <HvButton category="ghost" aria-label="Play" onClick={handleCancelCalculate}>
                        {t("Cancel")}
                </HvButton></>
            }
            {openConfirmationDialog && <ConfirmationDialogView onConfirmation={handleSaveConfirmation} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} messageId={t("UnSavedCanvas")}/>}
        </>
    )
}
export default CalculateButton;