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
import ExportToCSV from "../ExportToCSV/ExportToCSV";

function CalculateButton(props) {
    const { t } = useTranslation();
    const { handleCalculate, calculating, handleCancelCalculate, openConfirmationDialog, setConfirmationDialog, handleSaveConfirmation, executionStatus, openDownloadDialog, setOpenDownloadDialog, openDownload, handleCancelDialog, closeDownload } = useCalculateButton(props);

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
                <HvButton category="ghost" startIcon={<Download />} aria-label="Download" onClick={openDownload} disabled={props.showValidationError}>
                    {t("Download")}
                </HvButton>
                <HvButton category="ghost" startIcon={<Play />} aria-label="Play" onClick={handleCalculate} disabled={props.showValidationError}>
                    {t("Calculate")}
                </HvButton>
            </>
            }
            {calculating &&
                <><HvButton category="semantic">
                    {getExecutionMessage(executionStatus)}
                </HvButton>
                </>
            }
            {openConfirmationDialog && <ConfirmationDialogView defaultButton={true} onConfirmation={handleSaveConfirmation} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} messageId={t("UnSavedCanvas")} />}
            {openDownloadDialog && <ExportToCSV modelData={props.modelData} taskName={props.taskName} openDialog={openDownloadDialog} closeDialog={closeDownload} />}
        </>
    )
}
export default CalculateButton;