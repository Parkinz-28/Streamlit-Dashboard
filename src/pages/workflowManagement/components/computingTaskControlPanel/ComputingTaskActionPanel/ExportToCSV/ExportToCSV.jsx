import { CSVLink } from "react-csv";
import {
    HvDialog,
    HvDialogActions,
    HvButton,
    HvDialogTitle,
    HvTypography,
    HvLoading,
    HvDialogContent
} from "@hitachivantara/uikit-react-core";
import useExportToCSV from "./useExportToCSV";
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import { PARAMETER, GUIUNIT, VALUE } from '../../../../../../core/constants';
import { useState } from "react";
const useStyles = makeStyles((theme) => ({

    dialogPopUp: {
        overflow: "hidden",
        "& .HvDialog-paper": {
            width: "600px",
            height: "600px",
        },
    },
    dialogAction: {
        margin: "0 20px",
        padding: "20px 0"
    },
    dialogBorder: {
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        padding: "10px"
    },
    dialogTitle: {
        paddingTop: "20px"
    },
    dialogSubTitle: {
        paddingTop: "10px"
    },
    checkBox: {
        marginLeft: "10px",
        marginRight: "10px",
        width: "20px",
        height: "20px",
        display: "inlineBlock",
        verticalAlign: "middle",
    },
    csvLinkButton: {
        textDecoration: "none",
        color: "black"
    }
}))


const ExportToCSV = (props) => {
    const { handleCancelDialog, data, listData, updatedList, dataExport } = useExportToCSV(props);
    const styling = useStyles();
    const { t } = useTranslation();

    const headers = [
        { label: t("Parameter"), key: 'parameter' },
        { label: t("Guiunit"), key: 'guiunit' },
        { label: t("Value"), key: 'value' }
    ]

    const csvData = updatedList.map(parameter => {
        return {
            parameter: parameter,
            guiunit: data[parameter].guiunit,
            value: data[parameter].value
        };
    });

    const date = new Date();
    const dateString = date.toISOString().slice(0, 19).replace(/:/g, '');
    const taskName = props.taskName;

    const csvLink = {
        filename: `${taskName}_${dateString}.csv`,
        headers: headers,
        data: csvData,
    };

    return (
        <>
            <HvDialog
                disableBackdropClick
                id="downloadDialog"
                open={props.openDialog}
                className={styling.dialogPopUp}
                onClose={handleCancelDialog}
            >
                <HvDialogTitle className={styling.dialogTitle}>
                    <HvTypography variant="xxsTitle">{t("ExportToCSV")}</HvTypography>
                </HvDialogTitle>
                <HvDialogTitle className={styling.dialogSubTitle}>
                    <HvTypography >{t("ExportToCSVSubTitle")}</HvTypography>
                </HvDialogTitle>

                <HvDialogContent className={styling.dialogBorder}>
                    {Object.entries(data).map((item) => {
                        return <div><input type="checkbox" value={item[0]} onClick={dataExport} className={styling.checkBox} />{item[0]}</div>
                    })}
                </HvDialogContent>

                <HvDialogActions className={styling.dialogAction}>
                    <HvButton id="cancel" category="ghost" onClick={handleCancelDialog}>{t("Cancel")}</HvButton>
                    <HvButton id="Export" category="ghost"><CSVLink {...csvLink} className={styling.csvLinkButton}>{t("Export")}</CSVLink></HvButton>
                </HvDialogActions>
            </HvDialog>
        </>
    )
}


export default ExportToCSV;