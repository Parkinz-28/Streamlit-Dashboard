import {
    HvDialog,
    HvDialogTitle,
    HvDialogContent,
    HvDialogActions,
    HvTextArea,
    HvButton,
    HvLabel,
    HvInput
} from "@hitachivantara/uikit-react-core";
import { HvGrid } from "@hitachivantara/uikit-react-core";
import { SnackBarView, TagsView } from "../../../../../components";
import { Controller } from "react-hook-form";
import useCreateEditStudy from "./useCreateEditStudy";
import { useTranslation } from 'react-i18next';
import { makeStyles } from "@mui/styles";
import { NAME_SCHEMA, SHORT_NAME_SCHEMA, DESCRIPTION } from "../../../../../core/constants";
import ShortNameIconView from "../../../../../components/shortNameIcon/ShortNameIconView";
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";
import ConfirmationDialogView from "../../../../../components/confirmationDialog/ConfimationDialogView";

const useStyles = makeStyles((theme) => ({
    dialogHeaderBorder: {
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        paddingBottom: 12,
        "&.HvDialogContent-root": {
            paddingTop: 9
        }
    },
    dialogFooterBorder: {
        "&.HvDialogActions-root": {
            paddingTop: 10,
            paddingBottom: 10
        }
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
        handleCloseStudyDialog, setConfirmationDialog, openConfirmationDialog } = useCreateEditStudy(props);



    const { t } = useTranslation();
    const classes = useStyles();
    const appStyles = defaultAppStyles();

    return (
        <>
            <HvDialog open={true} onClose={handleCloseStudyDialog} className={appStyles.dialogHeight} firstFocusable={"create-edit-study_name"} disableBackdropClick>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <HvDialogTitle customIcon={<ShortNameIconView iconType="Light" iconSize="M" />}>{t('studyLabel')}</HvDialogTitle>
                    <HvDialogContent className={classes.dialogHeaderBorder}>
                        <HvGrid container>
                            <HvGrid item xs={8}>
                                <Controller
                                    name={NAME_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvInput
                                            name={name}
                                            label={t('Name')}
                                            id={"create-edit-study_name"}
                                            status={parseStatus(name)}
                                            className={appStyles.inputDefaultStyle}
                                            disableClear
                                            required
                                            placeholder={t('TextAreaPlaceHolder')}
                                            statusMessage={parseStatusMessage(name)}
                                            defaultValue={props.selectedStudyData.name}
                                            onBlur={(evt, value) =>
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
                                        <HvInput
                                            name={name}
                                            label={t('ShortName')}
                                            required
                                            id={"create-edit-study_short-name"}
                                            placeholder={t("TextAreaPlaceHolder")}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            className={appStyles.inputDefaultStyle}
                                            disableClear
                                            defaultValue={props.selectedStudyData.short_name}
                                            onBlur={(evt, value) =>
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
                                            id={"create-edit-study_description"}
                                            status={parseStatus(name)}
                                            rows={4}
                                            statusMessage={parseStatusMessage(name)}
                                            defaultValue={props.selectedStudyData.description}
                                            onBlur={(evt, value) =>
                                                setValue(name, value, { shouldValidate: true })
                                            }
                                        />
                                    )}
                                />
                            </HvGrid>
                        </ HvGrid >
                        <HvLabel label={t("TagsLabel")} className={classes.tagLabelStyle} />
                        <TagsView listOfTags={listOfTags} onAddTagCallback={onAddTag} onDeleteTagCallback={onDeleteTag} className={classes.tagViewStyle} />
                    </HvDialogContent>
                    <HvDialogActions className={classes.dialogFooterBorder}>
                        <HvButton category="ghost" id={"create-edit-study_cancel"} onClick={handleCloseStudyDialog}>
                            {t('CancelBtnLabel')}
                        </HvButton>
                        <HvButton type="submit" id={"create-edit-study_submit"} category="primary">
                            {t('SubmitBtnLabel')}
                        </HvButton>
                    </HvDialogActions>
                </form>
            </HvDialog>
            {openConfirmationDialog && <ConfirmationDialogView handleCreateStudyDialog={props.handleCreateStudyDialog} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} />}
            <SnackBarView
                openSnack={openSnack}
                handleSnackClose={handleSnackClose}
                snackMessage={snackMessage}
                variant={variant}
            />
        </>
    );
};
export default CreateEditStudyView;
