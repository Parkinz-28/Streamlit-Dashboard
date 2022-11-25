import { React } from "react";
import { HvTooltip, HvStack, HvDropDownMenu, HvTypography, HvTextArea, HvDialog, HvDialogTitle, HvButton, HvDialogActions, HvDialogContent, HvInput, HvGrid } from "@hitachivantara/uikit-react-core";
import { Info, CloseXS, Add, Drag } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "../../../../../../../../assets/icons/icons";
import { makeStyles, useTheme } from "@mui/styles";
import { Controller } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import { defaultAppStyles } from "../../../../../../../../core/themes/defaultAppStyles";
import { DROPDOWN, NAME_SCHEMA, CLOSE, DESCRIPTION, DISPLAY_NAME_SCHEMA, SYSTEM_NAME_SCHEMA } from "../../../../../../../../core/constants";
import ConfirmationDialogView from "../../../../../../../../components/confirmationDialog/ConfimationDialogView";
import useCreateParameterDialog from "./useCreateParameterDialog";
import PropertiesSelectDropDown from "./PropertiesSelectDropDown";
const useStyles = makeStyles((theme) => ({
    dialogHeaderBorder: {
        paddingBottom: "6px",
        paddingTop: "10px",
        marginLeft: "28px",
    },
    studyGroupDialog: {
        height: "45vh",
        overflowY: "scroll",
        overflowX: "hidden",
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        "& .HvInput-labelContainer": {
            paddingTop: "20px",
        },
    },
    studyNameStyle: {
        height: "105px",
    },
    content: {
        minHeight: "60vh",
        overflow: "hidden",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        padding: "18% 18% ",
        paddingBottom: "6px",
        paddingTop: "160px",
    },
    imagePadding: {
        padding: '15px',
        marginLeft: "27px"
    },
    textPadding: {
        padding: '10px'
    },
    propertiesDataStyle: {
        padding: "0px",
        marginLeft: "29px",
        marginTop: "10px",
        width: "560px",
        height: "72px",
        background: theme.hv.palette.atmosphere.atmo2,
        display: 'flex',
        flexDirection: 'row'
    },
    dropdownStyle: {
        marginLeft: '10px'
    },
    divStyle: {
        padding: "10px",
        marginLeft: "19px"
    },
    hvInputlabelContainer: {
        '& .HvInput-labelContainer': {
            paddingTop: "8px"
        },
        "& .HvBaseInput-inputRoot": {
            border: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
            "&:hover": {
                border: `1px solid ${theme.hv.palette.base.base2}`,
            }
        },
        "& .HvBaseInput-inputBorderContainer": {
            display: "none",
        },
        "& .HvBaseInput-invalid": {
            "& .HvBaseInput-inputRoot": {
                border: `1px solid ${theme.hv.palette.semantic.sema4}`,
                "&:hover": {
                    border: `1px solid ${theme.hv.palette.semantic.sema4}`,
                }
            },
        }
    },
    dragStyle: {
        margin: '8px',
        paddingTop: "12px"
    },
    propTextStyle: {
        width: '55px',
        margin: '8px',
        paddingTop: "20px"
    },
    propNameStyle: {
        marginLeft: '21px',
    },
    propOptionStyle: {
        marginLeft: '10px',
        width: "180px"
    },
    closeXStyle: {
        paddingTop: "19px",
    },
    optionsLabel: {
        display: "flex",
        alignItems: "center",
        gap: "5px",
        "& .HvIconBase-s": {
            width: "16px",
            height: "16px"
        }
    },
    parameterDialog: {
        "& .HvDialog-paper": {
            maxHeight: "655px",
            maxWidth: "600px",
        },
        "& .HvDialog-paper:not(.fullscreen)": {
            maxHeight: "655px",
            maxWidth: "600px",
        },
        "& .HvDialog-closeButton": {
            minWidth: '0px'
        }
    },
    footerStyle:{
        "&.HvDialogActions-root": {
            paddingTop: 1,
            paddingBottom: 1,
            height: '67px'
        }
    },
}));

function CreateParameterDialogView(props) {
    const { closeDialog } = props;
    const classes = useStyles();
    const { t } = useTranslation();
    const appStyles = defaultAppStyles();
    const theme = useTheme();
    const {
        onSubmit,
        setValue,
        control,
        parseStatusMessage,
        parseStatus,
        handleClose,
        openConfirmationDialog,
        setConfirmationDialog,
        selectNewProperty,
        propertiesData,
        removeProperty,
        propertyDataList
    } = useCreateParameterDialog({ closeDialog });
    let propertiesInfo = propertiesData?.map((item) => {
        return (
            <HvStack direction="row" spacing={"xs"} className={classes.propertiesDataStyle}>
                <HvStack className={classes.dragStyle}><Drag /></HvStack>
                <HvStack className={classes.propTextStyle}><HvTypography variant="highlightText" component='h5'>
                    {item}
                </HvTypography></HvStack>
                <HvStack className={classes.propNameStyle}><Controller
                    name={NAME_SCHEMA}
                    control={control}
                    render={({ field: { name } }) => (
                        <HvInput
                            required
                            id="propertyNameInput"
                            name={name}
                            disableClear
                            className={classes.hvInputlabelContainer}
                            label={t('PropertyName')}
                            placeholder={t('TextAreaPlaceHolder')}
                            status={parseStatus(name)}
                            statusMessage={parseStatusMessage(name)}
                            onBlur={(evt, value) => setValue(name, value, { shouldValidate: true })}
                        />
                    )}
                /></HvStack>
                <HvStack className={classes.propOptionStyle}>{item === DROPDOWN ? <Controller
                    name={NAME_SCHEMA}
                    control={control}
                    render={({ field: { name } }) => (
                        <HvInput
                            id="optionsInput"
                            name={name}
                            disableClear
                            className={classes.hvInputlabelContainer}
                            label={<HvTooltip placement="top-start" useSingle={false}><div className={classes.optionsLabel}>{t('Options')}<Info /></div>
                            </HvTooltip>}
                            placeholder={t('TextAreaPlaceHolder')}
                            status={parseStatus(name)}
                            statusMessage={parseStatusMessage(name)}
                            onBlur={(evt, value) => setValue(name, value, { shouldValidate: true })}
                        />
                    )}
                /> : null}</HvStack>
                <HvStack className={classes.closeXStyle}><HvButton category="ghost" onClick={() => {
                    removeProperty(item)
                }}><CloseXS></CloseXS></HvButton>
                </HvStack>
            </HvStack>
        )
    });
    return (
        <>
            <HvDialog
                disableBackdropClick
                open={true}
                onClose={handleClose}
                firstFocusable={"createPramemterInput"}
                className={classes.parameterDialog}
            >
                <form onSubmit={onSubmit}>
                    <HvDialogTitle>
                        {t('NewParameter')}
                    </HvDialogTitle>
                    <HvDialogContent className={classes.studyGroupDialog}>
                        <HvGrid container>
                            <HvGrid item xs={6} className={classes.studyNameStyle}>
                                <Controller
                                    name={DISPLAY_NAME_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvInput
                                            required
                                            id="displayNameInput"
                                            name={name}
                                            disableClear
                                            label={t('DisplayName')}
                                            placeholder={t('TextAreaPlaceHolder')}
                                            className={appStyles.inputDefaultStyle}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            onBlur={(evt, value) => setValue(name, value, { shouldValidate: true })}
                                        />
                                    )}
                                />
                            </HvGrid>
                            <HvGrid item xs={6} className={classes.studyNameStyle}>
                                <Controller
                                    name={SYSTEM_NAME_SCHEMA}
                                    control={control}
                                    render={({ field: { name } }) => (
                                        <HvInput
                                            required
                                            id="systemNameInput"
                                            name={name}
                                            disableClear
                                            label={t('SystemName')}
                                            placeholder={t('TextAreaPlaceHolder')}
                                            className={appStyles.inputDefaultStyle}
                                            status={parseStatus(name)}
                                            statusMessage={parseStatusMessage(name)}
                                            onBlur={(evt, value) => setValue(name, value, { shouldValidate: true })}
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
                                            required
                                            name={name}
                                            label={t("DescriptionAreaLabel")}
                                            placeholder={t("DescriptionAreaPlaceHolder")}
                                            id={"new_prameter_description"}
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
                            <HvTypography variant="xsTitle" className={classes.dialogHeaderBorder}>{t("Properties")}</HvTypography>
                            {propertiesData.length > 0 ? <>
                                {propertiesInfo}
                                <div className={classes.divStyle}>
                                    <PropertiesSelectDropDown disabledFlag={propertiesData?.length < 6 ? false : true} getSelectedValue={selectNewProperty} propertyDataList={propertyDataList}></PropertiesSelectDropDown>
                                </div>
                            </> :
                                <div className={classes.content}>
                                    <img className={classes.imagePadding} src={ICONS.NOPROPERTIES} alt={`${t('NoStudiesAvailable')}`} />
                                    <HvTypography className={classes.textPadding} variant="disabledText" >
                                        {t('noPropertiesYet')}
                                    </HvTypography>
                                    <div className={classes.dropdownStyle}>
                                        <PropertiesSelectDropDown getSelectedValue={selectNewProperty} propertyDataList={propertyDataList}></PropertiesSelectDropDown>
                                    </div>
                                </div>}
                        </HvGrid>
                    </HvDialogContent>
                    <HvDialogActions className={classes.footerStyle}>
                        <HvButton category="ghost" onClick={handleClose} removeButton={true}>
                            {t('CancelBtnLabel')}
                        </HvButton>
                        <HvButton type="submit" category="primary">
                            {t('SubmitBtnLabel')}
                        </HvButton>
                    </HvDialogActions>
                </form>
            </HvDialog>
            {openConfirmationDialog && <ConfirmationDialogView handleCreateStudyDialog={() => { closeDialog(CLOSE) }} confirmationMsg={openConfirmationDialog} setConfirmationMsg={setConfirmationDialog} />}
        </>
    )
}

export default CreateParameterDialogView;
