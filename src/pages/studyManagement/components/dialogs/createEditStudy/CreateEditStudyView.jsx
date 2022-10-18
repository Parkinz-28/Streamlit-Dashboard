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

const useStyles = makeStyles((theme) => ({
    dialogHeaderBorder: {
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        paddingTop: 17,
        paddingBottom: 0
    },
    dialogFooterBorder: {
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        textAlign: 'right',
        paddingBottom: 0,
        marginTop: 10
    },
    tagLabelStyle: {
        display: 'block',
        marginTop: 20,
        marginBottom: 16
    }
}))

const CreateEditStudyView = (props) => {
    const { loading, error,
        data, onSubmit, listOfTags,
        parseStatus,
        parseStatusMessage, onAddTag,
        onDeleteTag, handleSubmit,
        control, setValue, handleSnackClose, openSnack, variant,
        snackMessage, showCreateEditStudy,
        handleCloseStudyDialog, handleCancelBtn } = useCreateEditStudy(props);



    const { t } = useTranslation();
    const classes = useStyles();

    return (
        <>
            <HvDialog open={props.openDialog} onClose={handleCloseStudyDialog} disableBackdropClick>
                <HvDialogTitle customIcon={<Level2Alt />}>{t('studyLabel')}</HvDialogTitle>
                <form onSubmit={handleSubmit(onSubmit)} mode="onBlur">
                    <HvDialogContent>
                        <HvPanel className={classes.dialogHeaderBorder}></HvPanel>
                        <HvGrid container>
                            <HvGrid item xs={8} sm={8} md={8} lg={8} xl={8}>
                                <Controller
                                    name={t('NameSchema')}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvTextArea
                                            name={name}
                                            label={t('Name')}
                                            status={parseStatus(name)}
                                            inputProps={{ maxLength: 60 }}
                                            placeholder={t('TextAreaPlaceHolder')}
                                            statusMessage={parseStatusMessage(name)}
                                            onChange={(evt, value) =>
                                                setValue(name, value, { shouldValidate: true })
                                            }
                                        />
                                    )}
                                />
                            </HvGrid>
                            <HvGrid item xs={4} sm={4} md={4} lg={4} xl={4}>
                                <Controller
                                    name={t('ShortNameSchema')}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvTextArea
                                            name={name}
                                            label={t('ShortName')}
                                            placeholder={t("TextAreaPlaceHolder")}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            inputProps={{ maxLength: 4 }}
                                            onChange={(evt, value) =>
                                                setValue(name, value, { shouldValidate: true })
                                            }
                                        />
                                    )}
                                />
                            </HvGrid>
                            <HvGrid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ paddingTop: 20 }}>
                                <Controller
                                    name="description"
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvTextArea
                                            name={name}
                                            label={t("DescriptionAreaLabel")}
                                            placeholder={t("DescriptionAreaPlaceHolder")}
                                            status={parseStatus(name)}
                                            inputProps={{ maxLength: 500 }}
                                            statusMessage={parseStatusMessage(name)}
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
                        <TagsView listOfTags={listOfTags} onAddTagCallback={onAddTag} onDeleteTagCallback={onDeleteTag} style={{ paddingLeft: 0 }} />
                        <HvPanel className={classes.dialogFooterBorder}>
                            <HvButton type="cancel" category="ghost" onClick={handleCancelBtn}>
                                {t('CancelBtnLabel')}
                            </HvButton>
                            <HvButton type="submit" category="primary">
                                {t('SubmitBtnLabel')}
                            </HvButton>
                        </HvPanel>
                    </HvDialogContent>
                </form>
            </HvDialog>
            <HvSnackbar transitionDuration={300} autoHideDuration={3000} open={openSnack} onClose={handleSnackClose} offset={0} variant={variant} showIcon label={snackMessage} />
        </>
    );
};
export default CreateEditStudyView;
