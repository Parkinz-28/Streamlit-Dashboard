import { React } from "react";
import { HvDialog, HvDialogTitle, HvButton, HvDialogActions, HvDialogContent, HvTextArea } from "@hitachivantara/uikit-react-core";
import { Archive } from "@hitachivantara/uikit-react-icons"
import { makeStyles } from "@mui/styles";
import { Controller } from "react-hook-form";
import useCreateEditStudyGroup from "./useCreateEditStudyGroup";
import { useTranslation } from 'react-i18next';


const useStyles = makeStyles((theme) => ({
    studyGroupDialog: {
        width: "600px",
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
    },

    textAreaText: {
        height: "105px",
        paddingTop: "20px"
    }
}));

function CreateEditStudyGroupView(props) {
    const {closeDialog, studyId} = props;
    const classes = useStyles();
    const { t } = useTranslation();

    const {
        onSubmit,
        setValue,
        control,
        parseStatusMessage,
        parseStatus,
        handleSubmit,
        handleClose
    } = useCreateEditStudyGroup({ closeDialog,studyId });

    return (
        <>
            <HvDialog
                disableBackdropClick
                open={true}
                onClose={handleClose}
            >
                <form onSubmit={handleSubmit(onSubmit)} mode="onBlur">
                    <HvDialogTitle customIcon={<Archive iconSize="S" />} >
                        {t('StudyGroupDialogTitle')}
                    </HvDialogTitle>
                    <HvDialogContent className={classes.studyGroupDialog}>
                        <Controller
                            name="name"
                            control={control}
                            render={({ field: { name } }) => (
                                <HvTextArea
                                    name={name}
                                    label={t('Name')}
                                    inputProps={{ maxLength: 60 }}
                                    placeholder={t('TextAreaPlaceHolder')}
                                    className={classes.textAreaText}
                                    status={parseStatus(name)}
                                    statusMessage={parseStatusMessage(name)}
                                    onChange={(evt, value) => setValue(name, value, { shouldValidate: true })}
                                />
                            )}
                        />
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
                                    inputProps={{ maxLength: 500 }}
                                    onChange={(evt, value) =>
                                        setValue(name, value, { shouldValidate: true })
                                    }
                                />
                            )}
                        />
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
                    </>
    )
}

export default CreateEditStudyGroupView;