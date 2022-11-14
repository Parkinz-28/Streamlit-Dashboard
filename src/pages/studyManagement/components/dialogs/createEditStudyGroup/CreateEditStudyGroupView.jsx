import { React } from "react";
import { HvDialog, HvDialogTitle, HvButton, HvDialogActions, HvDialogContent, HvTextArea, HvInput, HvGrid } from "@hitachivantara/uikit-react-core";
import { Archive } from "@hitachivantara/uikit-react-icons"
import { makeStyles } from "@mui/styles";
import { Controller } from "react-hook-form";
import useCreateEditStudyGroup from "./useCreateEditStudyGroup";
import { useTranslation } from 'react-i18next';
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";
import { CLOSE } from "../../../../../core/constants";
import ConfirmationDialogView from "../../../../../components/confirmationDialog/ConfimationDialogView";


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

function CreateEditStudyGroupView(props) {
    const { closeDialog, studyId, editGroup } = props;
    const classes = useStyles();
    const { t } = useTranslation();
    const appStyles = defaultAppStyles();

    const {
        onSubmit,
        setValue,
        control,
        parseStatusMessage,
        parseStatus,
        handleSubmit,
        handleClose,
        openConfirmationDialog,
        setConfirmationDialog
    } = useCreateEditStudyGroup({ closeDialog, studyId, editGroup });

    return (
        <>
            <HvDialog
                disableBackdropClick
                open={true}
                onClose={handleClose}
                firstFocusable={"studyGroupInput"}
                className={appStyles.dialogHeight}
            >
                <form onSubmit={handleSubmit(onSubmit)}>
                    <HvDialogTitle customIcon={<Archive iconSize="S" />} >
                        {t('StudyGroupDialogTitle')}
                    </HvDialogTitle>
                    <HvDialogContent className={classes.studyGroupDialog}>
                        <HvGrid container>
                            <HvGrid item xs={12} className={classes.studyNameStyle}>
                                <Controller
                                    name="name"
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvInput
                                            id="studyGroupInput"
                                            name={name}
                                            disableClear
                                            label={t('Name')}
                                            required
                                            placeholder={t('TextAreaPlaceHolder')}
                                            className={appStyles.inputDefaultStyle}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            defaultValue={editGroup?.name}
                                            onBlur={(evt, value) => setValue(name, value, { shouldValidate: true })}
                                        />
                                    )}
                                />
                            </HvGrid>
                            <HvGrid item xs={12}>
                                <Controller
                                    name="description"
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvTextArea
                                            name={name}
                                            label={t('DescriptionAreaLabel')}
                                            placeholder={t('DescriptionAreaPlaceHolder')}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            rows={3}
                                            className={classes.textArea}
                                            defaultValue={editGroup?.description}
                                            onBlur={(evt, value) =>
                                                setValue(name, value, { shouldValidate: true })
                                            }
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
            {openConfirmationDialog && <ConfirmationDialogView handleCreateStudyDialog={() => { closeDialog(CLOSE) }} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} />}
        </>
    )
}

export default CreateEditStudyGroupView;