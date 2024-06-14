import React from 'react';
import { ICONS } from "@assets/icons/icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { HvTooltip, HvTypography } from "@hitachivantara/uikit-react-core";
import { integratorStatus, taskNodeTypes } from "@core/enums";
import { MAX_TASK_NAME , NO_TAG , MARK_SUCCESS } from "@core/constants";

const TaskControlIcon = ({ Status, label, type, disabledTask, id ,station}) => {
    const useStyles = makeStyles((theme) => ({
        outdatedStyle: {
            borderLeft: `3px solid ${theme.hv.palette.semantic.sema3}`,
            paddingLeft: 5,
            display: "flex",
            height: "20px",
        },
        latestStatus: {
            borderLeft: `3px solid ${theme.hv.palette.semantic.sema1}`,
            paddingLeft: 5,
            display: "flex",
            height: "20px",
        },
        stationDisplay: {
            backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
            height: "15px",
            width: "17px",
            lineHeight: "12px",
            fontSize: "8px",
            textAlign:"center",
            border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
            borderRadius: 1,
            marginTop: "10px",
            marginLeft: "2px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
        },
        NotAvailableStyle: {
            borderLeft: `3px solid ${theme.hv.palette.accent.acce1}`,
            paddingLeft: 5,
            display: "flex",
            height: "20px",
        },
        notExecutedNode: {
            paddingLeft: 5,
            display: "flex",
            height: "31px",
        },
        excutedNode: {
            paddingLeft: 5,
            display: "flex",
            height: "31px",
        },
        disablingText: {
            opacity: 0.4,
        },
        allInputIcon: {
            width: "24px",
            height:'24px',
            paddingBottom: "2px",
            marginTop:"2px"
        },
        tooltipValue: {
            maxHeight: "250px",
            overflow: "auto",
        },
        taskInputLabel: {
            padding: "10px 0px 5px 4px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
        },
        inputIcon: {
            paddingTop: '4px'
        },
        lContainer:{
            borderLeft: `3px solid ${theme.hv.palette.atmosphere.atmo4}`,
            height: "20px",
            margin: "6px 0px 0px 0px",
            paddingLeft: "5px",
            display: "flex",
            marginBottom: "5px"
        },
        lContainer1:{
                borderLeft: `3px solid ${theme.hv.palette.accent.acce2}`,
                height: "20px",
                margin: "6px 0px 0px 0px",
                paddingLeft: "5px",
                display: "flex",
                marginBottom: "5px"
        }
    }));
    const classes = useStyles();
    const { t } = useTranslation();
    const status = Status !== undefined ? Status[id - 1] : '';
    const nodeExcutionStyle = `${(status === integratorStatus.Outdated ||
        status === integratorStatus.Available)
        ? classes.outdatedStyle
        : status === integratorStatus.Latest
            ? classes.latestStatus
            : status === integratorStatus.NotAvailable
                ? classes.NotAvailableStyle
                : classes.notExecutedNode}`;

    return (
        <div>
            <div
                className={`${Status === t("Success")
                        ? classes.excutedNode
                        : nodeExcutionStyle
                    } ${disabledTask ? classes.disablingText : ""}`}
            >
            <span className={`${Status === MARK_SUCCESS
                        ? classes.lContainer1 
                        : classes.lContainer}`}></span>
                <span className={classes.inputIcon}>
                    {
                        <img
                            alt=""
                            src={
                                type === taskNodeTypes.integrator
                                    ? ICONS.INTEGRATERNODES
                                    : ICONS.COMPUTINGTASK
                            }
                            className={classes.allInputIcon}
                        />
                    }
                </span>
                <span>
                    {station !== NO_TAG  && station !== undefined && <HvTypography className= {classes.stationDisplay}>  {station}</HvTypography>}     
                </span>
                <HvTooltip
                    title={
                        label.length >= MAX_TASK_NAME && (
                            <div className={classes.tooltipValue}>
                                <HvTypography>{label}</HvTypography>
                            </div>
                        )
                    }
                >
                    <HvTypography className={classes.taskInputLabel}>
                        {label}
                    </HvTypography>
                </HvTooltip>
            </div>
        </div>
    );
};

export default React.memo(TaskControlIcon);