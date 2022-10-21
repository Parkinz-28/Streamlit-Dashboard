import {
    HvDialog,
    HvDialogTitle,
    HvDialogContent,
    HvDialogActions,
    HvTextArea,
    HvButton,
    HvLabel,
    HvSnackbar,
    HvInput
} from "@hitachivantara/uikit-react-core";
import { Level2Alt } from "@hitachivantara/uikit-react-icons";
import { HvGrid } from "@hitachivantara/uikit-react-core";
import { TagsView } from "../../../../../components";
import { Controller } from "react-hook-form";
import useCreateEditStudy from "./useCreateEditStudy";
import { useTranslation } from 'react-i18next';
import { makeStyles } from "@mui/styles";
import { NAME_SCHEMA, SHORT_NAME_SCHEMA, SNACKBAR_AUTO_HIDE_DURATION, SNACKBAR_TRANSITION_DURATION, DESCRIPTION } from "../../../../../core/constants";
import ShortNameIconView from "../../../../../components/shortNameIcon/ShortNameIconView";

const useStyles = makeStyles((theme) => ({
    dialogHeight: {
        height: 720
    },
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
    },
    inputUnderLineStyle: {
        "& .HvBaseInput-inputRoot": {
            border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
            "&:hover": {
                border: `1px solid ${theme.hv.palette.base.base2}`,
            }
        },
        "& .HvBaseInput-inputBorderContainer": {
            display: "none"
        },
    },

}))

const CreateEditStudyView = (props) => {
    const { loading, error,
        data, onSubmit, listOfTags,
        parseStatus,
        parseStatusMessage, onAddTag,
        onDeleteTag, handleSubmit,
        control, setValue, handleSnackClose, openSnack, variant,
        snackMessage,
        handleCloseStudyDialog } = useCreateEditStudy(props);



    const { t } = useTranslation();
    const classes = useStyles();

    return (
        <>
            <HvDialog open={true} onClose={handleCloseStudyDialog} className={classes.dialogHeight} firstFocusable={"create-edit-study_name"} disableBackdropClick>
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
                                            inputProps={{ maxLength: 60 }}
                                            className={classes.inputUnderLineStyle}
                                            disableClear
                                            placeholder={t('TextAreaPlaceHolder')}
                                            statusMessage={parseStatusMessage(name)}
                                            defaultValue={props.selectedStudyData.name}
                                            onChange={(evt, value) =>
                                                setValue(name, value, { shouldValidate: false })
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
                                            id={"create-edit-study_short-name"}
                                            placeholder={t("TextAreaPlaceHolder")}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            inputProps={{ maxLength: 4 }}
                                            className={classes.inputUnderLineStyle}
                                            disableClear
                                            defaultValue={props.selectedStudyData.short_name}
                                            onChange={(evt, value) =>
                                                setValue(name, value, { shouldValidate: false })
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
                                            inputProps={{ maxLength: 500 }}
                                            statusMessage={parseStatusMessage(name)}
                                            defaultValue={props.selectedStudyData.description}
                                            onChange={(evt, value) =>
                                                setValue(name, value, { shouldValidate: false })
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
            <HvSnackbar transitionDuration={SNACKBAR_TRANSITION_DURATION} autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION} open={openSnack} onClose={handleSnackClose} offset={0} variant={variant} showIcon label={snackMessage} />
        </>
    );
};
export default CreateEditStudyView;
