import React from "react";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { defaultAppStyles } from "core/themes/defaultAppStyles";
import {
    HvDialog,
    HvDialogTitle,
    HvDialogContent,
    HvDialogActions,
    HvGrid,
    HvTypography,
    HvButton,
    HvLoading
} from "@hitachivantara/uikit-react-core";
import useCurrentSharing from "./useCurrentSharing";
import { SnackBarView } from "components";

const useStyles = makeStyles((theme) => ({
    dialogStyle: {
        "& .HvDialog-paper": {
            width: "100%",
            maxHeight: "100%",
            minWidth: "70%",
        },
        "& .HvDialog-closeButton": {
            minWidth: "auto",
        },
    },
    parentGridStyle: {
        display: "flex",
    },
    titleStyle: {
        height: 75,
        borderBottom: `2px solid${theme.hv.palette.atmosphere.atmo4}`,
        marginBottom: 20,
    },
    contentStyle: {
        height: 401,
        marginBottom: 5,
    },
    actionStyle: {
        height: 75,
        "& .HvDialogActions-root": {
            borderTop: "none",
        },
    },
    flexContainer: {
        display: "flex",
        flexDirection: "column",
        alignItems: "stretch",
        width: '100%',
        border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    },
    flexContainerdiv: {
        display: "flex",
        flexDirection: "row",
    },
    cellContent: {
        display: "flex",
        border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
        fontSize: '13px',
        textAlign: 'center',
        alignItems: 'center',
        color: theme.hv.palette.accent.secondary_80,
        width: '130px',
        paddingTop: '3px',
        paddingBottom: '3px',
        wordWrap: 'break-word',
        justifyContent: 'center'
    },
    textStyles: {
        fontSize: '15px',
        marginLeft: '45px'
    },
    textStylesCurrentS: {
        fontSize: '13px',
    },
    dialogBorder: {
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        padding: 15,
        marginTop: 10,
    },
    cellFirstStyle:{
        paddingTop: '3px',
        paddingBottom: '3px',
        width: '106px',
        backgroundColor: theme.hv.palette.atmosphere.atmo2
    },
    cellThirdStyle:{
        paddingTop: '3px',
        paddingBottom: '3px',
        justifyContent: 'left',
        textAlign: 'left',
        paddingLeft: '6px',
        flexGrow: 9,
        backgroundColor: theme.hv.palette.atmosphere.atmo2
    }
}));

const CurrentSharingView = (props) => {
    const { handleSnackClose,
        openSnack,
        variant,
        snackMessage, energyFactor, onYesClick } = useCurrentSharing(props);
    const { t } = useTranslation();
    const classes = useStyles();
    const theme = useTheme();
    const appStyles = defaultAppStyles();
    let DisplaytableValues = [["Current per column", "", "Open Design", "PEXLIM EXLIM *)", "EXLIM **)", "EXLIM **)", "2223", "2223"]];
    let DisplaytableValuesNextRows = [
    ["A", "No in //", "2 - 9", "2 - 120", "2 - 11", "12 - 33", "Single housing with 2-9// block col.", "Mult housing, each with 2-9// block col."],
    ["I >= 200", "", "1,1", "1,13", "1,1", "1,25", "1,1", "1,25"],
    ["200 > I >= 100", "", "", "1,18", "1,1", "1,3", "1,1", "1,3"],
    ["100 > I >= 50", "", "", "1,25", "1,12", "1,4", "1,12", "1,4"],
    ["50 > I >= 30", "", "", "1,3", "1,15", "1,5", "1,15", "1,5"]
    ];
    return (
        <>
            <HvDialog
                open={true}
                onClose={() => { props.handleCloseCurrentSharing() }}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
                disableBackdropClick
                className={`${appStyles.dialogHeight} ${classes.dialogStyle}`}
            >
                <HvDialogTitle
                    id="data-binding-title"
                    className={classes.titleStyle}
                >
                    {`${t("CurrentSharing")}`}
                </HvDialogTitle>
                <HvDialogContent className={classes.contentStyle}>
                    <HvGrid container spacing={2}>
                        <HvGrid item md={12} className={classes.parentGridStyle}>
                            <div className={classes.flexContainer}>
                                <div className={classes.flexContainerdiv}>
                                    <div className={`${classes.cellContent} ${classes.cellFirstStyle}`}></div>
                                    <div className={`${classes.cellContent} ${classes.cellFirstStyle}`}></div>
                                    <div className={`${classes.cellContent} ${classes.cellThirdStyle}`}>{"Arrester Housing Type"}</div>
                                </div>
                                {DisplaytableValues.map((value) => {
                                    return (
                                        <div className={classes.flexContainerdiv}>
                                            {
                                                value.map((e) => {
                                                    return (<div className={classes.cellContent} style={{ backgroundColor: theme.hv.palette.atmosphere.atmo2 }}>{e}</div>)
                                                })
                                            }
                                        </div>
                                    )
                                })
                                }
                                {DisplaytableValuesNextRows.map((value) => {
                                    return (
                                        <div className={classes.flexContainerdiv}>
                                            {
                                                value.map((e) => {
                                                    return (<div className={classes.cellContent}>{e}</div>)
                                                })
                                            }
                                        </div>
                                    )
                                })
                                }
                            </div>
                        </HvGrid>
                        <HvGrid item>
                            <HvTypography className={classes.textStylesCurrentS} variant="title4">{t("CurrentSubTitle")}</HvTypography>
                            <br></br>
                            <HvTypography className={classes.textStylesCurrentS} variant="title4">{t("CurrentSubTitleTwo")}</HvTypography>
                        </HvGrid>
                        <HvGrid item style={{ width: '100%' }}>
                            { props.defualtEnergyFactor != energyFactor &&
                                <> 
                                    <HvDialogTitle className={classes.dialogBorder}></HvDialogTitle>
                                    <HvTypography className={classes.textStyles} variant="highlightText" >{energyFactor ? t("SuggestedEnergyText") + " " + `${energyFactor}` + ", " + t("SuggestedEnergyTextTwo") : <HvLoading />}</HvTypography>
                                </>}
                        </HvGrid>
                    </HvGrid>
                    <SnackBarView
                        openSnack={openSnack}
                        handleSnackClose={handleSnackClose}
                        snackMessage={snackMessage}
                        variant={variant}
                    />
                </HvDialogContent>
                <HvDialogActions className={classes.actionStyle}>
                    {props.defualtEnergyFactor != energyFactor && <>
                        <HvButton
                            disabled={energyFactor ? false : true}
                            id="cancel"
                            category="ghost"
                            onClick={(e) => { props.handleCloseCurrentSharing() }}
                        >
                            {t("NoKeepCurrentValue")}
                        </HvButton>
                        <HvButton disabled={energyFactor ? false : true} id="apply" onClick={(e) => { onYesClick() }} category="primary" type="submit">
                            {t("YesChangeValue")}
                        </HvButton>
                    </>
                    }
                </HvDialogActions>
            </HvDialog>
        </>
    );
};
export default CurrentSharingView;
