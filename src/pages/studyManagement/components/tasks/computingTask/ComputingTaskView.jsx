import {
    HvDialog, HvDialogContent, HvDialogTitle, HvTypography,
    HvInput, HvGrid, HvDropdown, HvTextArea, HvCheckBox,
    HvFileUploader, HvLabel, HvButton, HvDialogActions
} from "@hitachivantara/uikit-react-core";
import { ICONS } from "../../../../../assets/icons/icons";
import { NAME_SCHEMA } from "../../../../../core/constants";
import { useTranslation } from 'react-i18next';
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";
import { Controller } from "react-hook-form";
import { TagsView } from "../../../../../components";
import { makeStyles } from "@mui/styles";
import useComputingTask from "./useComputingTask";

const useStyles = makeStyles((theme) => ({
    tagLabelStyle: {
        display: 'block',
        marginLeft: 28,
        marginBottom: 16
    },
    tagViewStyle: {
        paddingLeft: 0
    }
}))

const ComputingTaskView = (props) => {
    const { t } = useTranslation();
    const appStyles = defaultAppStyles();
    const classes = useStyles();
    const { handleSubmit, onSubmit, control, parseStatus, parseStatusMessage, setValue } = useComputingTask();

    return (
        <HvDialog open={props.computingTask} className={appStyles.dialogHeight}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <HvDialogTitle customIcon={<img src={ICONS.COMPUTINGTASK} />} >
                    <HvTypography variant="xxsTitle">Computing Task</HvTypography>
                    <HvTypography>Enter the computing task details before saving</HvTypography>
                </HvDialogTitle>
                <HvDialogContent >
                    <HvGrid container>
                        <HvGrid item xs={8}>
                            <Controller
                                name={'NAME_SCHEMA'}
                                control={control}
                                render={({ field: { name } }) => (
                                    <HvInput
                                        name={name}
                                        label={t('Name')}
                                        id={"computing_task_name"}
                                        className={appStyles.inputDefaultStyle}
                                        disableClear
                                        placeholder={t('TextAreaPlaceHolder')}
                                        status={parseStatus(name)}
                                        statusMessage={parseStatusMessage(name)}
                                        onBlur={(evt, value) =>
                                            setValue(name, value, { shouldValidate: true })
                                        }
                                    />
                                )}>
                            </Controller>
                        </HvGrid>
                        {/* <HvGrid item xs={4} >
                            <Controller
                                name="state"
                                control={control}
                                render={({ field: { name } }) => (
                                    <HvDropdown
                                        name={name}
                                        label={'state'}
                                        disableClear
                                        aria-label="Dropdown With Icons"
                                        values={[
                                            { label: "Karnataka" },
                                            { label: "Uttar Pradesh", selected: true },
                                            { label: "Maharastra" },
                                            { label: "Madhya Pradesh" },
                                            { label: "Bihar" },
                                        ]}
                                        status={parseStatus(name)}
                                        statusMessage={parseStatusMessage(name)}
                                        onChange={(selection) => {
                                            const value = [].concat(selection || []);
                                            setValue(name, value, { shouldValidate: true });
                                        }}
                                    />
                                )}>
                            </Controller>
                        </HvGrid> */}
                        {/* <HvGrid item xs={12}>
                            <HvTextArea
                                name={'description'}
                                label={'Description'}
                                placeholder={t("DescriptionAreaPlaceHolder")}
                                rows={3} />
                        </HvGrid>
                        <HvLabel label={t("TagsLabel")} className={classes.tagLabelStyle} />
                        <TagsView className={classes.tagViewStyle} />
                        <HvGrid item xs={12}>
                            <HvFileUploader
                                id="fileuploader1"
                                aria-label="Test"
                                labels={{
                                    dropzone: "Executable file*",
                                    acceptedFiles: "should contain the executable file with its dependencies [.zip]",
                                }}
                            //acceptedFiles={["jpg", "jpeg", "png"]}
                            // labels={{ sizeWarning: "Maximum file size:" }}
                            //maxFileSize={1 * 1000 ** 2}
                            // fileList={list}
                            // onFilesAdded={(newFiles) => {
                            //     newFiles.forEach((newFile) => addFile(newFile, setList));
                            // }}
                            // onFileRemoved={(removedFile) => {
                            //     removeFile(removedFile, setList);
                            // }}
                            />
                        </HvGrid>
                        <HvGrid item xs={6} >
                            <HvDropdown
                                label={'Operating System*'}
                                disableClear
                                aria-label="Dropdown With Icons"
                                values={[
                                    { label: "Windows" },
                                    { label: "Linux", selected: true },
                                ]}
                            />
                        </HvGrid>
                        <HvGrid item xs={6} >
                            <HvDropdown
                                label={'Application Type*'}
                                disableClear
                                aria-label="Dropdown With Icons"
                                values={[
                                    { label: "Type1" },
                                    { label: "Type2" },
                                ]}
                            />
                        </HvGrid>
                        <HvGrid item xs={6} >
                            <HvDropdown
                                label={'Input Data Model*'}
                                disableClear
                                aria-label="Dropdown With Icons"
                                values={[
                                    { label: "Option1" },
                                    { label: "Option2" },
                                ]}
                            />
                            <HvCheckBox label="Add multiple Input Data Model" />
                        </HvGrid>
                        <HvGrid item xs={6} >
                            <HvDropdown
                                label={'Output Data Model*'}
                                disableClear
                                aria-label="Dropdown With Icons"
                                values={[
                                    { label: "Option1" },
                                    { label: "OPtion2" },
                                ]}
                            />
                            <HvCheckBox label="Add multiple Output Data Model" />
                        </HvGrid>
                        <HvGrid item xs={6}>
                            <HvInput
                                label={'Timeout'}
                                className={appStyles.inputDefaultStyle}
                                disableClear
                                placeholder={t('TextAreaPlaceHolder')}
                            />
                        </HvGrid>
                        <HvGrid item xs={6} >
                            <HvDropdown
                                label={'Measure*'}
                                disableClear
                                aria-label="Dropdown With Icons"
                                values={[
                                    { label: "Seconds" },
                                    { label: "Minutes" },
                                ]}
                            />
                        </HvGrid> */}
                    </HvGrid>
                </HvDialogContent>
                <HvDialogActions >
                    <HvButton category="ghost" >
                        {t('CancelBtnLabel')}
                    </HvButton>
                    <HvButton type="submit" category="primary" onClick={handleSubmit(onSubmit)}>
                        {t('SubmitBtnLabel')}
                    </HvButton>
                </HvDialogActions>
            </form>
        </HvDialog >
    )
}

export default ComputingTaskView;