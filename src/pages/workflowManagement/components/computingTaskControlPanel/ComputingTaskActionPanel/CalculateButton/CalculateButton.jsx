import React, { Fragment } from "react";
import { useTranslation } from 'react-i18next';
import { HvButton } from "@hitachivantara/uikit-react-core";
import { Download, Play } from "@hitachivantara/uikit-react-icons";
import useCalculateButton from "./useCalculateButton";
import ConfirmationDialogView from "../../../../../../components/confirmationDialog/ConfimationDialogView";
import { taskExecutionStatus, taskNodeStates } from "../../../../../../core/enums";
import ExportToCSV from "../ExportToCSV/ExportToCSV";
import { SnackBarView } from "../../../../../../components";
import styled, { keyframes } from 'styled-components';
import { useTheme } from "@mui/styles";

function CalculateButton(props) {
    const { t } = useTranslation();

    const { 
        handleCalculate, 
        calculating, 
        openConfirmationDialog, 
        setConfirmationDialog, 
        handleSaveConfirmation, 
        executionStatus, 
        isDownloadDialogOpened, 
        onDownloadClick, 
        closeDownload, 
        openSnack, 
        variant, 
        snackMessage, 
        handleSnackClose } = useCalculateButton(props);
    
    const theme = useTheme();
    
    const SpinnerAnimation = keyframes`
        to {
            transform: rotate(360deg);
        }
    `;

    const Spinner = styled.div`
        position: relative;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 2px solid ${theme.hv.palette.atmosphere.atmo4};
        animation: ${SpinnerAnimation} 0.8s linear infinite;
        &::after {
            content: "";
            box-sizing: box-border;
            position: absolute;
            left: 0;
            top: 0;
            background: ${theme.hv.palette.accent.acce1};
            width: 10px;
            height: 10px;
            transform: translate(-50%, 50%);
            border-radius: 50%;
        }
        &::before {
            content: "";
            position: absolute;
            background: ${theme.hv.palette.accent.acce1};
            width: 8px;
            height: 8px;
            left: 50%;
            top: 50%;
            transform: translate(-50%,-50%);
            border-radius: 50%;
        }
    `;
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
                {executionStatus == taskExecutionStatus.Success && <HvButton category="ghost" startIcon={<Download />} aria-label="Download" onClick={onDownloadClick}>
                    {t("Download")}
                </HvButton>}
                <HvButton category="ghost" startIcon={<Play />} aria-label="Play" onClick={handleCalculate}>
                    {t("Calculate")}
                </HvButton>
            </>
            }
            {calculating &&
                <>
                {executionStatus == taskExecutionStatus.Calculating && <Spinner />}
                <HvButton category="semantic">
                    {getExecutionMessage(executionStatus)}
                </HvButton>
                </>
            }
            {openConfirmationDialog && <ConfirmationDialogView defaultButton={true} onConfirmation={handleSaveConfirmation} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} messageId={t("UnSavedCanvas")} />}
            {isDownloadDialogOpened && <ExportToCSV modelData={props.modelData} taskName={props.taskName} openDialog={isDownloadDialogOpened} closeDialog={closeDownload} />}
            <SnackBarView
                openSnack={openSnack}
                handleSnackClose={handleSnackClose}
                snackMessage={snackMessage}
                variant={variant}
            />
        </>
    )
}
export default CalculateButton;