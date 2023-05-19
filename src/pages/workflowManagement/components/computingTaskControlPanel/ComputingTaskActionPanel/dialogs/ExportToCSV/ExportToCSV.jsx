import Papa from 'papaparse';
import {
    HvDialog,
    HvDialogActions,
    HvButton,
    HvDialogTitle,
    HvTypography,
    HvDialogContent
} from "@hitachivantara/uikit-react-core";
import useExportToCSV from "./useExportToCSV";
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import { OBJECT, VALUES, BIND_PARAM, GUIUNIT } from "../../../../../../../core/constants";
import { getTimeandDate } from "../../../../../../../core/utilities/dateFormatUtilities";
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
    const { onDownloadCloseClick, data, dataExport } = useExportToCSV(props);
    const styling = useStyles();
    const { t } = useTranslation();

    let headers = [
        { label: t("Parameter"), key: BIND_PARAM },
        { label: t("Unit"), key: GUIUNIT },
        { label: t("Value(s)"), key: VALUES }
    ]

    const valArr= [];
    const checkedObject = Array.isArray(data) && data.filter(obj => obj.checked);
    const csvData = Array.isArray(checkedObject) && checkedObject.map((v, index) => {
        let temp = {};
        temp.parameter = v[0];
        temp.guiunit = v[1].guiunit;
        if (typeof v[1].VALUE === OBJECT && v[1].VALUE !== null) {
            v[1].VALUE.forEach((val, i) => {
                    temp[VALUES + i] = val;
                    if (i === 0) {
                        headers[2].key = VALUES + i;
                    } else {
                        headers.push({ label: "", key: VALUES + i });
                    }
                    valArr.push(temp);
            });
        }
        else {
            temp.values = v[1].VALUE;
            valArr.push(temp);
        }
        return temp;
    });

    const taskName = props.taskName;
    
    const downloadCsv = () => {
        const csv = Papa.unparse({
            fields: headers.map(h => h.label),
            data: csvData.map(item => headers.map(h => item[h.key]))
        },{ delimiter: ";" }); 
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `${taskName}_${getTimeandDate()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }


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
                    <HvButton id="Export" category="primary" onClick={downloadCsv}>{t("Export")}</HvButton>
                </HvDialogActions>
            </HvDialog>
        </>
    )
}


export default ExportToCSV;