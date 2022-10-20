import {
    HvDialog,
    HvDialogTitle,
    HvDialogContent,
    HvTextArea,
    HvButton,
    HvLabel,
    HvPanel,
    HvSnackbar
} from "@hitachivantara/uikit-react-core";
import { Level2Alt } from "@hitachivantara/uikit-react-icons";
import { HvGrid } from "@hitachivantara/uikit-react-core";
import { TagsView } from "../../../../../components";
import { Controller } from "react-hook-form";
import useCreateEditStudy from "./useCreateEditStudy";
import { useTranslation } from 'react-i18next';
import { makeStyles } from "@mui/styles";
import { NAME_SCHEMA, SHORT_NAME_SCHEMA, SNACKBAR_AUTO_HIDE_DURATION, SNACKBAR_TRANSITION_DURATION, DESCRIPTION } from "../../../../../core/constants";

const useStyles = makeStyles((theme) => ({
    dialogHeight: {
        height: 720
    },
    dialogHeaderBorder: {
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        paddingTop: 17,
        paddingBottom: 0
    },
    dialogFooterBorder: {
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        textAlign: 'right',
        paddingBottom: 0,
        paddingRight: 0,
        marginTop: 10
    },
    tagLabelStyle: {
        display: 'block',
        marginTop: 20,
        marginBottom: 16
    },
    tagViewStyle: {
        paddingLeft: 0
    },
    descriptionStyle: {
        paddingTop: 20
    }


}))

const CreateEditStudyView = (props) => {
    const { loading, error,
        data, onSubmit, listOfTags,
        parseStatus,
        parseStatusMessage, onAddTag,
        onDeleteTag, handleSubmit,
        control, setValue, handleSnackClose, openSnack, variant,
        snackMessage,
        handleCloseStudyDialog, handleCancelBtn } = useCreateEditStudy(props);



    const { t } = useTranslation();
    const classes = useStyles();

    return (
        <>
            <HvDialog open={props.openDialog} onClose={handleCloseStudyDialog} className={classes.dialogHeight} disableBackdropClick>
                <form onSubmit={handleSubmit(onSubmit)} mode="onBlur">
                    <HvDialogTitle customIcon={<Level2Alt iconSize="M" />}>{t('studyLabel')}</HvDialogTitle>
                    <HvDialogContent>
                        <HvPanel className={classes.dialogHeaderBorder}></HvPanel>
                        <HvGrid container>
                            <HvGrid item xs={8}>
                                <Controller
                                    name={NAME_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvTextArea
                                            name={name}
                                            label={t('Name')}
                                            status={parseStatus(name)}
                                            inputProps={{ maxLength: 60 }}
                                            placeholder={t('TextAreaPlaceHolder')}
                                            statusMessage={parseStatusMessage(name)}
                                            defaultValue={props.selectedStudyData.name}
                                            onChange={(evt, value) =>
                                                setValue(name, value, { shouldValidate: true })
                                            }
                                        />
                                    )}
                                />
                            </HvGrid>
                            <HvGrid item xs={4} >
                                <Controller
                                    name={SHORT_NAME_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvTextArea
                                            name={name}
                                            label={t('ShortName')}
                                            placeholder={t("TextAreaPlaceHolder")}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            inputProps={{ maxLength: 4 }}
                                            rows={1}
                                            defaultValue={props.selectedStudyData.short_name}
                                            onChange={(evt, value) =>
                                                setValue(name, value, { shouldValidate: true })
                                            }
                                        />
                                    )}
                                />
                            </HvGrid>
                            <HvGrid item xs={12} className={classes.descriptionStyle}>
                                <Controller
                                    name={DESCRIPTION}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvTextArea
                                            name={name}
                                            label={t("DescriptionAreaLabel")}
                                            placeholder={t("DescriptionAreaPlaceHolder")}
                                            status={parseStatus(name)}
                                            inputProps={{ maxLength: 500 }}
                                            statusMessage={parseStatusMessage(name)}
                                            defaultValue={props.selectedStudyData.description}
                                            rows={3}
                                            onChange={(evt, value) =>
                                                setValue(name, value, { shouldValidate: true })
                                            }
                                        />
                                    )}
                                />
                            </HvGrid>
                        </ HvGrid >
                        <HvLabel label={t("TagsLabel")} className={classes.tagLabelStyle} />
                        <TagsView listOfTags={listOfTags} onAddTagCallback={onAddTag} onDeleteTagCallback={onDeleteTag} className={classes.tagViewStyle} />
                        <HvPanel className={classes.dialogFooterBorder}>
                            <HvButton type="cancel" category="ghost" onClick={handleCloseStudyDialog}>
                                {t('CancelBtnLabel')}
                            </HvButton>
                            <HvButton type="submit" category="primary">
                                {t('SubmitBtnLabel')}
                            </HvButton>
                        </HvPanel>
                    </HvDialogContent>
                </form>
            </HvDialog>
            <HvSnackbar transitionDuration={SNACKBAR_TRANSITION_DURATION} autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION} open={openSnack} onClose={handleSnackClose} offset={0} variant={variant} showIcon label={snackMessage} />
        </>
    );
};
export default CreateEditStudyView;
