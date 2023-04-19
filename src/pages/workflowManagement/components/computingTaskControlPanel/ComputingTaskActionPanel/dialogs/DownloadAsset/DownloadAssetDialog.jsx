import {
    HvDialog,
    HvDialogActions,
    HvButton,
    HvDialogTitle,
    HvTypography,
    HvLoading,
    HvDialogContent
} from "@hitachivantara/uikit-react-core";
import useDownloadAssetDialog from "./useDownloadAssetDialog";
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import { SnackBarView } from "../../../../../../../components";
const useStyles = makeStyles((theme) => ({

    dialogPopUp: {
        overflow: "hidden",
        "& .HvDialog-paper": {
            width: "600px",
            height: "600px",
        },
    },
    dialogActions: {
        flex: "none !important",
        margin: "0 20px",
        padding: "20px 0"
    },
    dialogBorder: {
        padding: "10px !important",
        borderTop: `10px solid ${theme.hv.palette.atmosphere.atmo1}`,
        borderBottom: `10px solid ${theme.hv.palette.atmosphere.atmo1}`,
        minHeight: "202px"
    },
    dialogTitle: {
        flex: "none !important",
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
    }
}))


const DownloadAssetDialog = (props) => {
    const { onDownloadCloseClick, onDownloadClick, assetList, fileExport, selectedAssets, isLoading, setIsLoading, snackMessage, setSnackMessage, variant, openSnack, setOpenSnack, handleSnackClose } = useDownloadAssetDialog(props);
    const styling = useStyles();
    const { t } = useTranslation();

    return (
        <>
            <HvDialog
                disableBackdropClick
                id="assetDialog"
                open={props.openDialog}
                className={styling.dialogPopUp}
                onClose={isLoading ? null : onDownloadCloseClick}
            >
                <HvDialogTitle className={styling.dialogTitle}>
                    <HvTypography variant="xxsTitle">{t("DownloadAssets")}</HvTypography>
                </HvDialogTitle>
                <HvTypography className={styling.dialogSubTitle}>{t("DownloadAssetsSubTitle")}</HvTypography>

                <HvDialogContent className={styling.dialogBorder}>
                    {assetList.map((asset, index) => (
                        <div key={index}>
                            <input type="checkbox" className={styling.checkBox} checked={selectedAssets.includes(asset)} onChange={(e) => fileExport(e, asset)} disabled={isLoading} />
                            <span>{asset}</span>
                        </div>
                    ))}
                </HvDialogContent>

                <HvDialogActions className={styling.dialogActions}>
                    <HvButton id="cancel" category="ghost" disabled={isLoading} onClick={onDownloadCloseClick}>{t("Cancel")}</HvButton>
                    <HvButton id="download" category="primary" disabled={selectedAssets.length == 0 ? true : false} onClick={() => {
                        if (selectedAssets.length > 0) {
                              setIsLoading(true);
                              onDownloadClick(selectedAssets[0]);
                        }
                    }}>{isLoading ? t("DownloadingFiles") : t("Download")}</HvButton>
                </HvDialogActions>
            </HvDialog>

            <SnackBarView
                openSnack={openSnack}
                handleSnackClose={handleSnackClose}
                snackMessage={snackMessage}
                variant={variant}
            />
        </>
    )
}


export default DownloadAssetDialog;