import React, { Fragment } from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import {
    HvButton, HvDropDownMenu
} from "@hitachivantara/uikit-react-core";
import { Download, Play, Report } from "@hitachivantara/uikit-react-icons";
import useCalculateButton from "./useCalculateButton";
import ConfirmationDialogView from "../../../../../../components/confirmationDialog/ConfimationDialogView";
import { taskExecutionStatus, taskNodeStates } from "../../../../../../core/enums";
import { Export_To_CSV, Download_Assets } from "../../../../../../core/constants";
import ExportToCSV from "../dialogs/ExportToCSV/ExportToCSV";
import DownloadAssetDialog from "../dialogs/DownloadAsset/DownloadAssetDialog";

function CalculateButton(props) {
    const { t } = useTranslation();
    const { handleCalculate, calculating, handleCancelCalculate, openConfirmationDialog, setConfirmationDialog, handleSaveConfirmation, executionStatus, isDownloadDialogOpened, setIsDownloadDialogOpened, onDownloadClick, onDownloadCloseClick, closeDownload, selectOption, setSelectOption, isAssetDialogOpened, setIsAssetDialogOpened, closeAsset } = useCalculateButton(props);
    const useStyles = makeStyles((theme) => ({
        splitter: {
            borderLeft: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
            margin: "0 5px",
            padding: 0,
            minWidth: 2
        }
    }));
    const classes = useStyles();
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
                <HvButton category="ghost" startIcon={<Play />} aria-label="Play" onClick={handleCalculate}>
                    {t("Calculate")}
                </HvButton>
                <HvButton category="semantic" className={classes.splitter}>
                </HvButton>
                {executionStatus === taskExecutionStatus.Success && <HvDropDownMenu
                    keepOpened={false}
                    dataList={[{ label: t("ExportToCSV"), name: Export_To_CSV, icon: <Report /> }, { label: t("DownloadAssets"), name: Download_Assets, icon: <Download  />, disabled: true}]}
                    value={selectOption}
                    onClick={(e, item) => {
                        onDownloadClick(item)
                    }}
                />
                }
            </>
            }
            {calculating &&
                <><HvButton category="semantic">
                    {getExecutionMessage(executionStatus)}
                </HvButton>
                </>
            }
            {openConfirmationDialog && <ConfirmationDialogView defaultButton={true} onConfirmation={handleSaveConfirmation} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} messageId={t("UnSavedCanvas")} />}
            {isDownloadDialogOpened && <ExportToCSV modelData={props.modelData} taskName={props.taskName} openDialog={isDownloadDialogOpened} closeDialog={closeDownload} />}
            {isAssetDialogOpened && <DownloadAssetDialog openDialog={isAssetDialogOpened} closeDialog={closeAsset} />}
        </>
    )
}
export default CalculateButton;