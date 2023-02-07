import React, { Fragment } from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import {
    HvButton,
} from "@hitachivantara/uikit-react-core";
import { Download, Play } from "@hitachivantara/uikit-react-icons";
import useCalculateButton from "./useCalculateButton";
import ConfirmationDialogView from "../../../../../../components/confirmationDialog/ConfimationDialogView";
import { taskExecutionStatus } from "../../../../../../core/enums";

function CalculateButton(props) {
    const { t } = useTranslation();
    const { handleCalculate, calculating, handleCancelCalculate, openConfirmationDialog, setConfirmationDialog, handleSaveConfirmation, executionStatus } = useCalculateButton(props);

    const getExecutionMessage = (executionStatus) => {
        let message = "";
        switch (executionStatus) {
            case taskExecutionStatus.Initiated:
                message = t('Initiated');
                break;
            case taskExecutionStatus.FailedToInitiate:
                message = t('FailedToInitiate');
                break;
            case taskExecutionStatus.Queued:
                message = t('Queued');
                break;
            case taskExecutionStatus.Calculating:
                message = t('Calculating');
                break;
            case taskExecutionStatus.Success:
                message = t('ExecutationSuccess');
                break;
            case taskExecutionStatus.Failed:
                message = t('ExecutationFailed');
                break;
        }
        return message;
    };

    return (
        <>
            {!calculating && <>
                <HvButton category="ghost" startIcon={<Download />} aria-label="Download">
                    {t("Download")}
                </HvButton>
                <HvButton category="ghost" startIcon={<Play />} aria-label="Play" onClick={handleCalculate}>
                    {t("Calculate")}
                </HvButton>
            </>
            }
            {calculating &&
                <><HvButton category="semantic">
                    {getExecutionMessage(executionStatus)}
                </HvButton>
                    {/* <HvButton category="ghost" aria-label="Play" onClick={handleCancelCalculate}>
                        {t("Cancel")}
                    </HvButton> */}
                    </>
            }
            {openConfirmationDialog && <ConfirmationDialogView defaultButton={true} onConfirmation={handleSaveConfirmation} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} messageId={t("UnSavedCanvas")} />}
        </>
    )
}
export default CalculateButton;