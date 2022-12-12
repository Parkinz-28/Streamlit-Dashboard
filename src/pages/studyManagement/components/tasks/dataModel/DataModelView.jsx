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
    HvGrid,
    HvBadge,
} from "@hitachivantara/uikit-react-core";
import { ArchiveNew, Add } from "@hitachivantara/uikit-react-icons"
import { Controller } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";
import useDataModel from "./useDataModel";
import { TagsView } from "../../../../../components";
import { DESCRIPTION, NAME_SCHEMA,STATE_SCHEMA } from "../../../../../core/constants";
import { ICONS } from "../../../../../assets/icons/icons";
import ConfirmationDialogView from "../../../../../components/confirmationDialog/ConfimationDialogView";
import StateDropDownView from "../../../../../components/stateDropDown/StateDropDownView";
import CreateParameterDialogView from "./components/dialogs/createParameterDialog/CreateParameterDialogView";
import CreateGroupDialogView from "./components/dialogs/createGroupDialog/CreateGroupDialogView";
import DataModelParametersView from "./components/dataModelParameters/DataModelParametersView";

const useStyles = makeStyles((theme) => ({
    dialogHeaderBorder: {
        height: "75vh",
        overflowY: "scroll",
        overflowX: "hidden",
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        paddingBottom: "6px",
        paddingTop: "10px",
        "&.HvDialogContent-root": {
            paddingTop: "9px"
        }
    },
    dialogFooterBorder: {
        "&.HvDialogActions-root": {
            height: '65px'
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
    rootCss: {
        border: "1px solid",
        borderColor: theme.hv.palette.atmosphere.atmo4,
        width: "950px",
        height: "75vh",
        marginLeft: "0px",
        marginBottom: "15px",
        marginTop:"15px",
        overflow: "auto",
    },
    newGroupBtn: {
        width: "112px"
    },
    datModelDialog: {
        "& .HvDialog-paper": {
            maxHeight: "99vh",
            minWidth: "1000px",
        },
        "& .HvDialog-paper:not(.fullscreen)": {
            maxHeight: "99vh",
            minWidth: "1000px",
        },
        "& .HvDialog-closeButton": {
            minWidth: '0px'
        }
    },
    parametersTextStyle:{
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        marginTop:"15px",
        paddingTop: "10px"
    },
}));

const DataModelView = (props) => {
    const {
        dataModelState, onSubmit, listOfTags,
        parseStatus, setDataModelState,
        parseStatusMessage, onAddTag,
        onDeleteTag, handleSubmit,
        control, setValue,
        openConfirmationDialog,
        setConfirmationDialog, handleDataModelDialog, handleCreateNewGroup, newGroupState, handleClose, createParameter, handleCreateParameter,
        handleCloseCreateParameter,
        modelData
    } = useDataModel(props);
    const { t } = useTranslation();
    const classes = useStyles();
    const appStyles = defaultAppStyles();
    return (
        <>
            <HvDialog open={props.dataModel} onClose={handleDataModelDialog} className={classes.datModelDialog} firstFocusable={"datamodel_task_name"} disableBackdropClick>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <HvDialogTitle customIcon={<img src={ICONS.DATAMODEL} />} >
                        <HvTypography variant="xxsTitle">{t('DataModel')}</HvTypography>
                        <HvTypography>{t('DataModelSubTitle')}</HvTypography>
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
                                            id={"datamodel_task_name"}
                                            className={appStyles.inputDefaultStyle}
                                            placeholder={'eg.Precalc'}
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
                                {dataModelState && <Controller
                                    name={STATE_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <StateDropDownView
                                            name={name}
                                            stateValues={dataModelState}
                                            parseStatus={parseStatus}
                                            parseStatusMessage={parseStatusMessage}
                                            setStateValues={setDataModelState}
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
                                            placeholder={t("DescriptionAreaPlaceHolder")}
                                            id={"datamode_task_description"}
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
                        <HvTypography variant="xsTitle" className={classes.parametersTextStyle}>{t("DataModelParameters")}</HvTypography>
                        <HvGrid container className={classes.rootCss}>
                            <HvGrid item style={{
                                display: 'flex',
                                paddingTop: "6px", width: "100%", height: "50px", paddingLeft: "0px"
                            }}>
                                <HvGrid container spacing={1} >
                                    <HvGrid item xs={4} sm={4} md={12} lg={12} xl={12}>
                                        <HvGrid container spacing={1} style={{ justifyContent: "flex-end", paddingRight: "10px" }}>
                                            <HvGrid item>
                                                <HvButton className={classes.newGroupBtn} id="addStudy" icon category="ghost" onClick={handleCreateNewGroup}>
                                                    <HvBadge icon={<ArchiveNew />} />
                                                    {t("NewGroupLabel")}
                                                </HvButton>
                                            </HvGrid>
                                            <HvGrid item>
                                                <div className={appStyles.secondaryLayoutBtn}>
                                                    <HvButton
                                                        id="createNewGroup"
                                                        startIcon={<Add />}
                                                        category="secondary"
                                                        onClick={handleCreateParameter}
                                                    >
                                                        {" "}
                                                        {t('NewParameter')}
                                                    </HvButton>
                                                </div>
                                            </HvGrid>
                                            <HvGrid item>
                                                <HvInput className={appStyles.inputDefaultStyle} style={{ width: '145px', height: "32px" }} type="search" placeholder="Search" />
                                            </HvGrid>
                                        </HvGrid>
                                    </HvGrid>
                                    <HvGrid item xs={4} sm={4} md={12} lg={12} xl={12}>
                                        <DataModelParametersView modelData={modelData} handleCreateParameter={handleCreateParameter} handleCreateNewGroup={handleCreateNewGroup}/>
                                    </HvGrid>
                                </HvGrid>
                            </HvGrid>
                        </HvGrid>
                    </HvDialogContent>
                    <HvDialogActions className={classes.dialogFooterBorder}>
                        <HvButton category="ghost" id={"datamodel_task_cancel"} onClick={handleDataModelDialog}>
                            {t('CancelBtnLabel')}
                        </HvButton>
                        <HvButton type="submit" id={"datamodel_task_submit"} category="primary">
                            {t('SubmitBtnLabel')}
                        </HvButton>
                    </HvDialogActions>
                </form>
            </HvDialog>
            {openConfirmationDialog && <ConfirmationDialogView handleCreateStudyDialog={props.setDataModel} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} />}
            {newGroupState && <CreateGroupDialogView modelData={modelData} closeDialog={handleClose} />}
            {createParameter && <CreateParameterDialogView modelData={modelData} closeDialog={handleCloseCreateParameter} />}
        </>
    );
};
export default DataModelView;