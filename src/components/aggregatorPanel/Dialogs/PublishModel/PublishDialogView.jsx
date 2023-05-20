import {
    HvDialog,
    HvDialogActions,
    HvButton,
    HvDialogTitle,
    HvTypography,
    HvSwitch,
    HvTextArea,
    HvDialogContent
} from "@hitachivantara/uikit-react-core";
import usePublishDialog from "./usePublishDialog";
import { Deploy } from "@hitachivantara/uikit-react-icons"
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
const useStyles = makeStyles((theme) => ({

    dialogPopUp: {
        overflow: "hidden",
        "& .HvDialog-paper": {
            width: "700px",
            height: "350px",
        },
    },
    dialogActions: {
        flex: "none !important",
        margin: "0 20px",
        padding: "20px 0"
    },
    dialogStyles: {
        display: "flex",
        alignItems: "center",
    },
    toggleStyle: {
        display: "flex",
        alignItems: "center",
        marginLeft: "10px",
        borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
        paddingBottom: 12,
        "&.HvDialogContent-root": {
          paddingTop: 9
        }
    },
    outputToggle: {
        marginRight: "10px",
        display: "flex",
    },
}))


const PublishDialogView = (props) => {
    const { onPublishCloseClick, handleSwitch } = usePublishDialog(props);
    const styling = useStyles();
    const { t } = useTranslation();

    return (
        <>
            <HvDialog
                disableBackdropClick
                id="publishDialog"
                open={props.openPublishDialog}
                className={styling.dialogPopUp}
                onClose={onPublishCloseClick}
            >
                <HvDialogTitle>
                    <div className={styling.dialogStyles}><Deploy />{t("Publish")}</div>
                </HvDialogTitle>


                <HvDialogContent>
                    <div className={styling.toggleStyle} >
                        <HvSwitch className={styling.outputToggle} onChange={handleSwitch} />
                        <HvTypography >{t("ResultApprove")}</HvTypography>
                    </div>
                    <HvTextArea
                        label={t("ReleaseNotes")}
                        placeholder={t("DescriptionAreaPlaceHolder")}
                        rows={4} />
                </HvDialogContent>

                <HvDialogActions className={styling.dialogActions}>
                    <HvButton id="cancel" category="ghost" onClick={onPublishCloseClick}>{t("Cancel")}</HvButton>
                    <HvButton id="publishpreliminary" category="primary"><Deploy />{t("PublishPreliminary")}</HvButton>
                </HvDialogActions>
            </HvDialog>
        </>
    )
}


export default PublishDialogView;