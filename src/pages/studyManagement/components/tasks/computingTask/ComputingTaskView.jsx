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
    HvCheckBox
} from "@hitachivantara/uikit-react-core";
import { HvGrid } from "@hitachivantara/uikit-react-core";
import { Controller } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";
import useComputingTask from "./useComputingTask";
import { TagsView } from "../../../../../components";
import { DESCRIPTION, NAME_SCHEMA, SNACKBAR_AUTO_HIDE_DURATION, SNACKBAR_TRANSITION_DURATION } from "../../../../../core/constants";
import { ICONS } from "../../../../../assets/icons/icons";
import DraftCircle from "../../../../projectManagement/components/projects/projectCard/DraftCircle";
import ActiveCircle from "../../../../projectManagement/components/projects/projectCard/ActiveCircle";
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
        width: 22,
        height: 22,
    },
    labelStyle: {
        margin: 5
    }
}));

const ComputingTaskView = (props) => {
    const {
        computingState, onSubmit, listOfTags,
        parseStatus,
        parseStatusMessage, onAddTag,
        onDeleteTag, handleSubmit, inputModel, outputModel,
        control, setValue, handleSnackClose, openSnack, variant,
        snackMessage, osListData, appTypeData, openConfirmationDialog,
        setConfirmationDialog, handleCloseComputingDialog } = useComputingTask(props);
    const { t } = useTranslation();
    const classes = useStyles();
    const appStyles = defaultAppStyles();
    const PriorityIcon = ({ Icon, label }) => (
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
                label: <PriorityIcon Icon={getStateIcons(data.label)} label={data.label} />,
                selected: data.selected
            }
        });
    }

    return (
        <>
            <HvDialog open={props.computingTask} onClose={handleCloseComputingDialog} className={appStyles.dialogHeight} firstFocusable={"computing_task_name"} disableBackdropClick>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <HvDialogTitle customIcon={<img src={ICONS.COMPUTINGTASK} />} >
                        <HvTypography variant="xxsTitle">Computing Task</HvTypography>
                        <HvTypography>Enter the computing task details before saving</HvTypography>
                    </HvDialogTitle>
                    <HvDialogContent>
                        <div className={classes.dialogHeaderBorder}></div>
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
                                            status={parseStatus(name)}
                                            className={appStyles.inputDefaultStyle}
                                            placeholder={'eg.Precalc'}
                                            disableClear
                                            statusMessage={parseStatusMessage(name)}
                                            //defaultValue={props.selectedStudyData.name}
                                            onBlur={(evt, value) =>
                                                setValue(name, value, { shouldValidate: true })
                                            }
                                        />
                                    )}
                                />
                            </HvGrid>
                            <HvGrid item xs={4} >
                                {computingState && <Controller
                                    name="state"
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvDropdown
                                            name={name}
                                            label={'State'}
                                            variableWidth={true}
                                            values={getStateList(computingState)}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            onChange={(selection) => {
                                                let value = selection.label.props.label;
                                                computingState = computingState.map((data, index) => {
                                                    data.selected = (value == data.label);
                                                    return data;
                                                });
                                                setValue(name, value, { shouldValidate: false });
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
                                            //defaultValue={props.selectedStudyData.description}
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
                                    name="operatingSystem"
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvDropdown
                                            label={'Operating System*'}
                                            values={osListData}
                                            onChange={(selection) => {
                                                const value = selection.label;
                                                setValue(name, value, { shouldValidate: false })
                                            }}
                                        />
                                    )}>
                                </Controller>
                            </HvGrid>
                            <HvGrid item xs={6} >
                                <Controller
                                    name="applicationType"
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvDropdown
                                            label={'Application Type*'}
                                            values={appTypeData}
                                            onChange={(selection) => {
                                                const value = selection.label;
                                                setValue(name, value, { shouldValidate: false })
                                            }}
                                        />
                                    )}>
                                </Controller>
                            </HvGrid>
                            <HvGrid item xs={6} >
                                <Controller
                                    name="InputModel"
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvDropdown
                                            label={'Input Data Model*'}
                                            values={inputModel}
                                            onChange={(selection) => {
                                                const value = selection.id;
                                                setValue(name, value, { shouldValidate: false })
                                            }}
                                        />
                                    )}>
                                </Controller>
                                <Controller
                                    name="InputCheck"
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvCheckBox label="Add multiple Input Data Model" onChange={(e, select) => {
                                            setValue(name, select, { shouldValidate: false })
                                        }} />
                                    )}>
                                </Controller>
                            </HvGrid>
                            <HvGrid item xs={6} >
                                <Controller
                                    name="OutputModel"
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvDropdown
                                            label={'Output Data Model*'}
                                            aria-label="Dropdown With Icons"
                                            values={outputModel}
                                            onChange={(selection) => {
                                                const value = selection.id;
                                                setValue(name, value, { shouldValidate: false })
                                            }}
                                        />
                                    )}>
                                </Controller>
                                <Controller
                                    name="OutputCheck"
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvCheckBox label="Add multiple Output Data Model" onChange={(e, select) => {
                                            setValue(name, select, { shouldValidate: false })
                                        }} />
                                    )}>
                                </Controller>
                            </HvGrid>
                            <HvGrid item xs={6}>
                                <Controller
                                    name="timeout"
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvInput
                                            label={'Timeout'}
                                            className={appStyles.inputDefaultStyle}
                                            disableClear
                                            type="number"
                                            placeholder={t('TextAreaPlaceHolder')}
                                            onBlur={(evt, value) =>
                                                setValue(name, value, { shouldValidate: true })
                                            }
                                        />
                                    )}>
                                </Controller>
                            </HvGrid>
                            <HvGrid item xs={6} >
                                <Controller
                                    name="measure"
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvDropdown
                                            label={'Measure*'}
                                            values={[
                                                { label: "Seconds" },
                                                { label: "Minutes" },
                                            ]}
                                            onChange={(selection) => {
                                                const value = selection.label;
                                                setValue(name, value, { shouldValidate: false })
                                            }}
                                        />
                                    )}>
                                </Controller>
                            </HvGrid>
                        </HvGrid>
                    </HvDialogContent>
                    <HvDialogActions className={classes.dialogFooterBorder}>
                        <HvButton category="ghost" id={"computing_task_cancel"} onClick={handleCloseComputingDialog}>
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
