import {
    HvDialog,
    HvDialogTitle,
    HvDialogContent,
    HvDialogActions,
    HvTextArea,
    HvButton,
    HvLabel,
    HvSnackbar,
    HvInput,
    HvTypography,
    HvDropdown,
    HvCheckBox,
    HvGrid,
    HvTooltip
} from "@hitachivantara/uikit-react-core";
import { Controller } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";
import useComputingTask from "./useComputingTask";
import { TagsView } from "../../../../../components";
import {
    DESCRIPTION, NAME_SCHEMA, SNACKBAR_AUTO_HIDE_DURATION, SNACKBAR_TRANSITION_DURATION,
    OS_SCHEMA, STATE_SCHEMA, APPLICATION_TYPE_SCHEMA, INPUT_MODEL_SCHEMA, INPUT_CHECK_SCHEMA,
    OUTPUT_MODEL_SCHEMA, OUTPUT_CHECK_SCHEMA, TIMEOUT_SCHEMA, MEASURE_SCHEMA, DEFAULT_TIMEOUT_VALUE
} from "../../../../../core/constants";
import { ICONS } from "../../../../../assets/icons/icons";
import DraftCircle from "../../../../projectManagement/components/projects/projectCard/DraftCircle";
import ActiveCircle from "../../../../projectManagement/components/projects/projectCard/ActiveCircle";
import ConfirmationDialogView from "../../../../../components/confirmationDialog/ConfimationDialogView";
import { Info } from "@hitachivantara/uikit-react-icons";

const useStyles = makeStyles((theme) => ({
    dialogHeaderBorder: {
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        paddingBottom: "12px",
        "&.HvDialogContent-root": {
            paddingTop: "9px"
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
        marginTop: "20px",
        marginBottom: "16px"
    },
    tagViewStyle: {
        paddingLeft: 0
    },
    descriptionStyle: {
        paddingTop: "20px"
    },
    root: {
        lineHeight: "32px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "5px"
    },
    icon: {
        float: "left",
        width: "22px",
        height: "22px",
    },
    labelStyle: {
        margin: "5px"
    },
    timeOutLabel: {
        display: "flex",
        alignItems: "center",
        gap: "5px",
        "& .HvIconBase-s": {
            width: "16px",
            height: "16px"
        }
    }
}));

const ComputingTaskView = (props) => {
    const {
        computingState, onSubmit, listOfTags,
        parseStatus, setComputingState, setIsDirty,
        parseStatusMessage, onAddTag, measureList,
        onDeleteTag, handleSubmit, inputModel, outputModel,
        control, setValue, handleSnackClose, openSnack, variant,
        snackMessage, osListData, appTypeData, openConfirmationDialog,
        setConfirmationDialog, handleComputingDialog } = useComputingTask(props);
    const { t } = useTranslation();
    const classes = useStyles();
    const appStyles = defaultAppStyles();
    const TaskStatusIcon = ({ Icon, label }) => (
        <span className={classes.root}>
            <Icon className={classes.icon} />
            <HvTypography className={classes.labelStyle}>{label}</HvTypography>
        </span>
    );

    const getStateIcons = (state) => {
        switch (state) {
            case "Draft":
                return DraftCircle;
            case "Active":
                return ActiveCircle;
            case "Disabled":
                return DraftCircle;
        }
        return DraftCircle;
    }

    const getStateList = (state) => {
        return state?.map((data, index) => {
            return {
                label: <TaskStatusIcon Icon={getStateIcons(data.label)} label={data.label} />,
                selected: data.selected
            }
        });
    }
    return (
        <>
            <HvDialog open={props.computingTask} onClose={handleComputingDialog} className={appStyles.dialogHeight} firstFocusable={"computing_task_name"} disableBackdropClick>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <HvDialogTitle customIcon={<img src={ICONS.COMPUTINGTASK} />} >
                        <HvTypography variant="xxsTitle">{t('ComputingTask')}</HvTypography>
                        <HvTypography>{t('ComputingSubTitle')}</HvTypography>
                    </HvDialogTitle>
                    <HvDialogContent className={classes.dialogHeaderBorder} >
                        <HvGrid container>
                            <HvGrid item xs={8}>
                                <Controller
                                    name={NAME_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvInput
                                            name={name}
                                            label={t('Name')}
                                            id={"computing_task_name"}
                                            className={appStyles.inputDefaultStyle}
                                            placeholder={t('TextAreaPlaceHolder')}
                                            disableClear
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            onBlur={(evt, value) =>
                                                setValue(name, value, { shouldValidate: true })
                                            }
                                        />
                                    )}
                                />
                            </HvGrid>
                            <HvGrid item xs={4} >
                                {computingState && <Controller
                                    name={STATE_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvDropdown
                                            name={name}
                                            label={t('State')}
                                            variableWidth={true}
                                            values={getStateList(computingState)}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            onChange={(selection) => {
                                                let value = selection?.label.props.label;
                                                setComputingState(computingState.map((data, index) => {
                                                    data.selected = (value == data.label);
                                                    return data;
                                                }));
                                                setValue(name, value, { shouldValidate: false });
                                                setIsDirty(true);
                                            }}
                                        />
                                    )}>
                                </Controller>}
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
                                            id={"computing_task_description"}
                                            status={parseStatus(name)}
                                            rows={4}
                                            statusMessage={parseStatusMessage(name)}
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
                        <HvTypography variant="xsTitle" className={classes.dialogHeaderBorder}>Execution Settings</HvTypography>
                        <HvGrid container>
                            <HvGrid item xs={6} >
                                <Controller
                                    name={OS_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvDropdown
                                            label={t('OsLabel')}
                                            values={osListData}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            onChange={(selection) => {
                                                const value = selection?.label;
                                                setValue(name, value, { shouldValidate: false });
                                                setIsDirty(true);
                                            }}
                                        />
                                    )}>
                                </Controller>
                            </HvGrid>
                            <HvGrid item xs={6} >
                                <Controller
                                    name={APPLICATION_TYPE_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvDropdown
                                            label={t('ComputingApplicationLabel')}
                                            values={appTypeData}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            onChange={(selection) => {
                                                const value = selection?.label;
                                                setValue(name, value, { shouldValidate: false });
                                                setIsDirty(true);
                                            }}
                                        />
                                    )}>
                                </Controller>
                            </HvGrid>
                            <HvGrid item xs={6} >
                                <Controller
                                    name={INPUT_MODEL_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvDropdown
                                            label={t('InputModelLabel')}
                                            values={inputModel}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            onChange={(selection) => {
                                                const value = selection?.id;
                                                setValue(name, value, { shouldValidate: false });
                                                setIsDirty(true);
                                            }}
                                        />
                                    )}>
                                </Controller>
                                <Controller
                                    name={INPUT_CHECK_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvCheckBox label={t('InputCheckInfo')} onChange={(e, select) => {
                                            setValue(name, select, { shouldValidate: false });
                                            setIsDirty(true);
                                        }} />
                                    )}>
                                </Controller>
                            </HvGrid>
                            <HvGrid item xs={6} >
                                <Controller
                                    name={OUTPUT_MODEL_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvDropdown
                                            label={t('OutputModelLabel')}
                                            values={outputModel}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            onChange={(selection) => {
                                                const value = selection?.id;
                                                setValue(name, value, { shouldValidate: false });
                                                setIsDirty(true);
                                            }}
                                        />
                                    )}>
                                </Controller>
                                <Controller
                                    name={OUTPUT_CHECK_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvCheckBox label={t('OutputCheckInfo')} onChange={(e, select) => {
                                            setValue(name, select, { shouldValidate: false });
                                            setIsDirty(true);
                                        }} />
                                    )}>
                                </Controller>
                            </HvGrid>
                            <HvGrid item xs={6}>
                                <Controller
                                    name={TIMEOUT_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvInput
                                            label={<HvTooltip placement="top-start" useSingle={false} title={
                                                <HvTypography>
                                                    {t('TimeoutTooltipLabel')}
                                                </HvTypography>
                                            }><div className={classes.timeOutLabel}>{t('TimeoutLabel')}<Info /></div>
                                            </HvTooltip>}
                                            className={appStyles.inputDefaultStyle}
                                            disableClear
                                            type="number"
                                            defaultValue={DEFAULT_TIMEOUT_VALUE}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            onBlur={(evt, value) =>
                                                setValue(name, value, { shouldValidate: true })
                                            }
                                        />
                                    )}>
                                </Controller>
                            </HvGrid>
                            <HvGrid item xs={6} >
                                <Controller
                                    name={MEASURE_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvDropdown
                                            label={t('MeasureLabel')}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            values={measureList}
                                            onChange={(selection) => {
                                                const value = selection?.label;
                                                setValue(name, value, { shouldValidate: false });
                                                setIsDirty(true);
                                            }}
                                        />
                                    )}>
                                </Controller>
                            </HvGrid>
                        </HvGrid>
                    </HvDialogContent>
                    <HvDialogActions className={classes.dialogFooterBorder}>
                        <HvButton category="ghost" id={"computing_task_cancel"} onClick={handleComputingDialog}>
                            {t('CancelBtnLabel')}
                        </HvButton>
                        <HvButton type="submit" id={"computing_task_submit"} category="primary">
                            {t('SubmitBtnLabel')}
                        </HvButton>
                    </HvDialogActions>
                </form>
            </HvDialog>
            {openConfirmationDialog && <ConfirmationDialogView handleCreateStudyDialog={props.setComputingTask} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} />}
            <HvSnackbar transitionDuration={SNACKBAR_TRANSITION_DURATION} autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION} open={openSnack} onClose={handleSnackClose} offset={0} variant={variant} showIcon label={snackMessage} />
        </>
    );
};
export default ComputingTaskView;
