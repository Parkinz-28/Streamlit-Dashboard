import { React } from "react";
import { HvDialog, HvDialogTitle, HvButton, HvDialogActions, HvDialogContent, HvInput, HvGrid } from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { Controller } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import { defaultAppStyles } from "../../../../../../../../core/themes/defaultAppStyles";
import { CLOSE, ERROR } from "../../../../../../../../core/constants";
import ConfirmationDialogView from "../../../../../../../../components/confirmationDialog/ConfimationDialogView";
import useCreateGroupDialog from "./useCreateGroupDialog";
import { SnackBarView } from "../../../../../../../../components";
const useStyles = makeStyles((theme) => ({
    studyGroupDialog: {
        width: "600px",
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        "& .HvInput-labelContainer": {
            paddingTop: "20px",
        },
    },

    studyNameStyle: {
        height: "105px",
    }
}));

function CreateGroupDialog(props) {
    const { closeDialog, modelData } = props;
    const classes = useStyles();
    const { t } = useTranslation();
    const appStyles = defaultAppStyles();
    const {
        onSubmit,
        setValue,
        control,
        parseStatusMessage,
        parseStatus,
        handleClose,
        openConfirmationDialog,
        setConfirmationDialog,
        handleSubmit,
        handleSnackClose,
        setOpenSnack,
        openSnack
    } = useCreateGroupDialog({ closeDialog, modelData });

    return (
        <>
            <HvDialog
                disableBackdropClick
                open={true}
                onClose={handleClose}
                firstFocusable={"createGroupInput"}
                className={appStyles.dialogHeight}
            >
                <form onSubmit={handleSubmit(onSubmit)}>
                    <HvDialogTitle>
                        {t('NewGroupLabel')}
                    </HvDialogTitle>
                    <HvDialogContent className={classes.studyGroupDialog}>
                        <HvGrid container>
                            <HvGrid item xs={12} className={classes.studyNameStyle}>
                                <Controller
                                    name="name"
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvInput
                                            id="groupInput"
                                            name={name}
                                            disableClear
                                            label={t('Name')}
                                            placeholder={t('TextAreaPlaceHolder')}
                                            className={appStyles.inputDefaultStyle}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            onBlur={(evt, value) => setValue(name, value, { shouldValidate: true })}
                                        />
                                    )}
                                />
                            </HvGrid>
                        </HvGrid>
                    </HvDialogContent>
                    <HvDialogActions>
                        <HvButton category="ghost" onClick={handleClose} removeButton={true}>
                            {t('CancelBtnLabel')}
                        </HvButton>
                        <HvButton type="submit" category="primary">
                            {t('SubmitBtnLabel')}
                        </HvButton>
                    </HvDialogActions>
                </form>
            </HvDialog>
            <SnackBarView
                openSnack={openSnack}
                handleSnackClose={handleSnackClose}
                snackMessage={t('DataModelParametersDuplicateGroup')}
                variant={ERROR}
            />
            {openConfirmationDialog && <ConfirmationDialogView handleCreateStudyDialog={() => { closeDialog(CLOSE) }} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} />}
        </>
    )
}

export default CreateGroupDialog;