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
        padding: "10px !important",
        borderTop: `10px solid ${theme.hv.palette.atmosphere.atmo1}`,
        borderBottom: `10px solid ${theme.hv.palette.atmosphere.atmo1}`
    },
    dialogTitle: {
        paddingTop: "20px"
    },
    dialogSubTitle: {
        padding: "0px 0 10px 0",
        margin: "0px 20px 0px 20px",
        borderBottom: `3px solid ${theme.hv.palette.atmosphere.atmo2}`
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
        color: "white"
    }
}))


const ExportToCSV = (props) => {
    const { onDownloadCloseClick, data, dataExport, downloadTime, getTimeandDate } = useExportToCSV(props);
    const styling = useStyles();
    const { t } = useTranslation();

    const headers = [
        { label: t("Parameter"), key: 'parameter' },
        { label: t("Unit"), key: 'guiunit' },
        { label: t("Value(s)"), key: 'value' }
    ]

    const checkedObject = Array.isArray(data) && data.filter(obj => obj.checked);
    const csvData = Array.isArray(checkedObject) && checkedObject.map((v) => {
        return {
            parameter: v[0],
            guiunit: v[1].guiunit,
            value: v[1].VALUE
        };
    });

    const taskName = props.taskName;

    const csvLink = {
        filename: `${taskName}_${downloadTime}.csv`,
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
                onClose={onDownloadCloseClick}
            >
                <HvDialogTitle className={styling.dialogTitle}>
                    <HvTypography variant="xxsTitle">{t("ExportToCSV")}</HvTypography>
                </HvDialogTitle>
                <HvDialogTitle className={styling.dialogSubTitle}>
                    <HvTypography >{t("ExportToCSVSubTitle")}</HvTypography>
                </HvDialogTitle>

                <HvDialogContent className={styling.dialogBorder}>
                    {Array.isArray(data) && data.map((item, index) => {
                        return <div><input type="checkbox" checked={item.checked} onChange={(e) => dataExport(e, item)} value={item[0]} className={styling.checkBox} />{item[0]}</div>
                    })}
                </HvDialogContent>

                <HvDialogActions className={styling.dialogAction}>
                    <HvButton id="cancel" category="ghost" onClick={onDownloadCloseClick}>{t("Cancel")}</HvButton>
                    <CSVLink {...csvLink} separator={";"} className={styling.csvLinkButton} onClick={() => getTimeandDate()}>
                    <HvButton id="Export" category="primary">{t("Export")}</HvButton>
                    </CSVLink>
                </HvDialogActions>
            </HvDialog>
        </>
    )
}


export default ExportToCSV;