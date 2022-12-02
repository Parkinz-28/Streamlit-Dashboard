import {
    HvDialog,
    HvDialogTitle,
    HvDialogContent,
    HvDialogActions,
    HvTextArea,
    HvButton,
    HvLabel,
    HvInput,
    HvTypography,
    HvDropdown,
    HvCheckBox,
    HvGrid,
    HvTooltip,
    HvPanel,
    HvLoading
} from "@hitachivantara/uikit-react-core";
import { Controller } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";
import useComputingTask from "./useComputingTask";
import { SnackBarView, TagsView } from "../../../../../components";
import {
    DESCRIPTION, NAME_SCHEMA, OS_SCHEMA, STATE_SCHEMA, APPLICATION_TYPE_SCHEMA, INPUT_MODEL_SCHEMA,
    INPUT_CHECK_SCHEMA, OUTPUT_MODEL_SCHEMA, OUTPUT_CHECK_SCHEMA, TIMEOUT_SCHEMA, MEASURE_SCHEMA,
    DEFAULT_TIMEOUT_VALUE, EXECUTION
} from "../../../../../core/constants";
import { ICONS } from "../../../../../assets/icons/icons";
import ConfirmationDialogView from "../../../../../components/confirmationDialog/ConfimationDialogView";
import { Info, Doc } from "@hitachivantara/uikit-react-icons";
import StateDropDownView from "../../../../../components/stateDropDown/StateDropDownView";
import FileUploaderView from "../../../../../components/fileUploader/FileuploaderView";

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
    },
    fileUploaderTitleStyle: {
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        paddingTop: "10px",
        marginTop: "10px"
    },
    fileUploaderError: {
        '& #HvFileUploaderDropZone-dropZoneContainer': {
            borderTop: `3px solid ${theme.hv.palette.accent.acce3}`
        }
    },
    editFileUploadStyle: {
        display: "flex",
        alignItems: "center",
        paddingLeft: "0px"
    },
    loaderContainer: {
        display: "flex",
        justifyContent: "center",
        top: "50%",
        left: "50%",
        textAlign: "center",
        position: "absolute",
    },
    modal: {
        display: "flex", /* Hidden by default */
        justifyContent: "center",
        textAlign: "center",
        position: "fixed", /* Stay in place */
        zIndex: 1, /* Sit on top */
        paddingTop: "150px", /* Location of the box */
        left: 0,
        top: 0,
        width: "100%", /* Full width */
        height: "100%", /* Full height */
        overflow: 'hidden', /* Enable scroll if needed */
        backgroundColor: 'rgb(0, 0, 0)', /* Fallback color */
        backgroundColor: 'rgba(0, 0, 0, 0.4)', /* Black w/ opacity */
        // "& .HvTable-root": {
        //     ba
        // }
    }

}));

const ComputingTaskView = (props) => {
    const {
        computingState, onSubmit, listOfTags,
        parseStatus, setComputingState,
        parseStatusMessage, onAddTag, measureList,
        onDeleteTag, handleSubmit, inputModel, outputModel,
        control, setValue, handleSnackClose, openSnack, variant, setIsDirty,
        snackMessage, osListData, appTypeData, openConfirmationDialog, defaultValues, isLoading, setIsLoading,
        setConfirmationDialog, handleComputingDialog, setFileData, setIsFileError, isFileError, fileData } = useComputingTask(props);
    const { t } = useTranslation();
    const classes = useStyles();
    const appStyles = defaultAppStyles();
    return (
        <>
            {/* {isLoading ? <div className={classes.modal}><HvLoading className={classes.loaderContainer} /></div> : */}
            < HvDialog open={props.computingTask} onClose={handleComputingDialog} className={appStyles.dialogHeight} firstFocusable={"computing_task_name"} disableBackdropClick>
                <div>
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
                                                defaultValue={props.computingSelectedRowData.task_name}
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
                                            <StateDropDownView
                                                name={name}
                                                stateValues={computingState}
                                                parseStatus={parseStatus}
                                                parseStatusMessage={parseStatusMessage}
                                                setStateValues={setComputingState}
                                                setValue={setValue}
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
                                                defaultValue={props.computingSelectedRowData?.description}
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
                            <HvTypography variant="xsTitle" className={classes.fileUploaderTitleStyle}>{EXECUTION}</HvTypography>
                            {Object.keys(props.computingSelectedRowData).length === 0 ?
                                <FileUploaderView
                                    className={classes.fileUploaderError}
                                    fileNumberLimit={1}
                                    fileExtensions={[".zip"]}
                                    maxFileSize={20}
                                    setFileData={setFileData}
                                    setIsFileError={setIsFileError}
                                    isFileError={isFileError}
                                    setIsDirty={setIsDirty}
                                />
                                : <HvPanel className={classes.editFileUploadStyle}>
                                    <Doc></Doc>
                                    <HvTypography>{defaultValues.fileName?.split('/')[1]}</HvTypography>
                                </HvPanel>
                            }
                            <HvGrid container>
                                <HvGrid item xs={6} >
                                    <Controller
                                        name={OS_SCHEMA}
                                        control={control}
                                        render={({ field: { name } }) => (
                                            <HvDropdown
                                                label={t('OsLabel')}
                                                required
                                                values={osListData}
                                                status={parseStatus(name)}
                                                statusMessage={parseStatusMessage(name)}
                                                onChange={(selection) => {
                                                    const value = selection?.label;
                                                    setValue(name, value, { shouldValidate: true });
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
                                                    setValue(name, value, { shouldValidate: true });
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
                                                    setValue(name, value, { shouldValidate: true });
                                                }}
                                            />
                                        )}>
                                    </Controller>
                                    <Controller
                                        name={INPUT_CHECK_SCHEMA}
                                        control={control}
                                        render={({ field: { name } }) => (
                                            <HvCheckBox
                                                label={t('InputCheckInfo')}
                                                defaultChecked={props.computingSelectedRowData?.is_multi_input}
                                                onChange={(e, select) => {
                                                    setValue(name, select, { shouldValidate: false });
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
                                                    setValue(name, value, { shouldValidate: true });
                                                }}
                                            />
                                        )}>
                                    </Controller>
                                    <Controller
                                        name={OUTPUT_CHECK_SCHEMA}
                                        control={control}
                                        render={({ field: { name } }) => (
                                            <HvCheckBox
                                                label={t('OutputCheckInfo')}
                                                defaultChecked={props.computingSelectedRowData?.is_multi_output}
                                                onChange={(e, select) => {
                                                    setValue(name, select, { shouldValidate: false });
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
                                                defaultValue={props.computingSelectedRowData?.computing_timeout ? props.computingSelectedRowData?.computing_timeout.toString() : DEFAULT_TIMEOUT_VALUE}
                                                status={parseStatus(name)}
                                                statusMessage={parseStatusMessage(name)}
                                                onBlur={(evt, value) =>
                                                    setValue(name, value, { shouldValidate: true })
                                                }
                                                onChange={(evt, value) => {
                                                }}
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
                                                required
                                                status={parseStatus(name)}
                                                statusMessage={parseStatusMessage(name)}
                                                values={measureList}
                                                onChange={(selection) => {
                                                    const value = selection?.label;
                                                    setValue(name, value, { shouldValidate: true });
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
                            <HvButton type="submit" id={"computing_task_submit"} category="primary" onClick={(e) => {
                                if (fileData.name === undefined || fileData.status !== "success") {
                                    setIsFileError(true);
                                }
                            }}>
                                {t('SubmitBtnLabel')}
                            </HvButton>
                        </HvDialogActions>
                    </form>
                    {isLoading && <div className={classes.modal}><HvLoading className={classes.loaderContainer} /></div>}
                </div>
            </HvDialog>
            {openConfirmationDialog && <ConfirmationDialogView handleCreateStudyDialog={props.setComputingTask} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} />}
            <SnackBarView
                openSnack={openSnack}
                handleSnackClose={handleSnackClose}
                snackMessage={snackMessage}
                variant={variant}
            />
        </>
    );
};
export default ComputingTaskView;
