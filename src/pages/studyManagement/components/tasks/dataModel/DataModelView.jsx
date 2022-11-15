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
    HvBadge
} from "@hitachivantara/uikit-react-core";
import { ArchiveNew, Add } from "@hitachivantara/uikit-react-icons"
import { Controller } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";
import useDataModel from "../dataModel/useDataModel";
import { TagsView } from "../../../../../components";
import {
    DESCRIPTION, NAME_SCHEMA,
    STATE_SCHEMA
} from "../../../../../core/constants";
import { ICONS } from "../../../../../assets/icons/icons";
import ConfirmationDialogView from "../../../../../components/confirmationDialog/ConfimationDialogView";
import StateDropDownView from "../../../../../components/stateDropDown/StateDropDownView";
import DataModelParameters from "./components/dataModelParameters/DataModelParameters";

const useStyles = makeStyles((theme) => ({
    dialogHeaderBorder: {
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        paddingBottom: "6px",
        paddingTop: "10px",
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
    rootCss: {
        border: "1px solid",
        borderColor: theme.hv.palette.atmosphere.atmo4,
        marginTop: "1px",
        width: "540px",
        height: "300px",
        marginLeft: "0px"
    },
    newGroupBtn: {
        width: "112px"
    }
}));

const DataModelView = (props) => {
    const {
        dataModelState, onSubmit, listOfTags,
        parseStatus, setDataModelState,
        parseStatusMessage, onAddTag,
        onDeleteTag, handleSubmit,
        control, setValue,
        openConfirmationDialog,
        setConfirmationDialog, handleDataModelDialog, handleCreateNewGroup, newGroupState, handleClose } = useDataModel(props);
    const { t } = useTranslation();
    const classes = useStyles();
    const appStyles = defaultAppStyles();
    return (
        <>
            <HvDialog open={props.dataModel} onClose={handleDataModelDialog} className={appStyles.dialogHeight} firstFocusable={"datamodel_task_name"} disableBackdropClick>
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
                        <HvTypography variant="xsTitle" className={classes.dialogHeaderBorder}>{t("DataModelParameters")}</HvTypography>
                        <HvGrid container className={classes.rootCss}>
                            <HvGrid item style={{
                                display: 'flex', justifyContent: "flex-end", marginLeft: "90px",
                                paddingTop: "6px"
                            }}>
                                <HvGrid container spacing={1} >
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
                                                onClick={e => { '' }}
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
            {newGroupState && <DataModelParameters closeDialog={handleClose}/>}
        </>
    );
};
export default DataModelView;