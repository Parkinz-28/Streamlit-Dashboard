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
import Divider from '@mui/material/Divider';
import { Deploy } from "@hitachivantara/uikit-react-icons"
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import { Controller } from "react-hook-form";
import ConfirmationDialogView from "../../../../components/confirmationDialog/ConfimationDialogView";

const useStyles = makeStyles((theme) => ({

    dialogPopUp: {
        overflow: "hidden",
        "& .HvDialog-paper": {
            width: "700px"
        },
    },
    dialogActions: {
        flex: "none !important",
        margin: "0 20px",
        padding: "20px 0",
        borderTop: "none"
    },
    dialogStyles: {
        display: "flex",
        alignItems: "center",
    },
    toggleStyle: {
        display: "flex",
        alignItems: "center",
        marginTop: "10px",
        paddingBottom: 12,
        "&.HvDialogContent-root": {
            paddingTop: 9
        }
    },
    outputToggle: {
        marginRight: "10px",
        display: "flex",
    },
    publishPreliminary: {
        backgroundColor: theme.hv.palette.semantic.sema1,
        "&:hover": {
            backgroundColor: theme.hv.palette.semantic.sema1,
        },
        "&:active":{
            backgroundColor: theme.hv.palette.semantic.sema1
        },
        "&:focus":{
            backgroundColor: theme.hv.palette.semantic.sema1
        }
    }
}))


const PublishDialogView = (props) => {
    const { onPublishCloseClick, handleSwitch, getReleaseNotes, control, onSubmit, parseStatusMessage, parseStatus, handleSubmit, openConfirmationDialog, setConfirmationDialog, onConfirmationClick} = usePublishDialog(props);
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
                 <form onSubmit={handleSubmit(onSubmit)} mode="onBlur" autoComplete="off">
                <HvDialogTitle>
                    <div className={styling.dialogStyles}><Deploy />{t("Publish")}</div>
                </HvDialogTitle>

                <Divider className={styling.divider}></Divider>
                <HvDialogContent>              
               
                    <div className={styling.toggleStyle} >
                        <HvSwitch className={styling.outputToggle} onChange={handleSwitch} />
                        <HvTypography >{t("ResultApprove")}</HvTypography>
                    </div>
                    <Controller
                        name={"releaseNotes"}
                        control={control}
                        render={({ field: { name } }) => (
                            <HvTextArea
                                hideCounter
                                blockMax
                                className={styling.textArea}
                                defaultValue={props.releaseNotes}
                                onBlur={(e) => getReleaseNotes(e)}
                                label={t("ReleaseNotes")}
                                status={parseStatus(name)}
                                statusMessage={parseStatusMessage(name)}
                                placeholder={t("DescriptionAreaPlaceHolder")}
                                rows={4} />
                        )}
                    />
                </HvDialogContent>
                <Divider className={styling.divider}></Divider>
                <HvDialogActions className={styling.dialogActions}>
                    <HvButton id="cancel" category="ghost" onClick={onPublishCloseClick}>{t("Cancel")}</HvButton>
                    <HvButton id="Submit" type="submit" className={styling.publishPreliminary} category="primary" onClick={(e) => onSubmit(e)}><Deploy color={'atmo1'} />{!props.outputToggle ? t("PublishPreliminary") : t("publishApproved")}</HvButton>
                </HvDialogActions>
                </form>
            </HvDialog>
            {openConfirmationDialog && <ConfirmationDialogView onConfirmation={onConfirmationClick} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} />}
        </>
    )
}


export default PublishDialogView;