import React from 'react';
import { ICONS } from "@assets/icons/icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { HvTooltip, HvTypography } from "@hitachivantara/uikit-react-core";
import { integratorStatus, taskNodeTypes } from "@core/enums";
import { MAX_TASK_NAME_LENGTH , NO_TAG } from "@core/constants";

const TaskControlIcon = ({ Status, label, type, disabledTask, id ,station}) => {
    const useStyles = makeStyles((theme) => ({
        outdatedStyle: {
            borderLeft: `3px solid ${theme.hv.palette.semantic.sema3}`,
            display: "flex",
            height: "20px",
            margin: "6px 4px"
        },
        latestStatus: {
            borderLeft: `3px solid ${theme.hv.palette.semantic.sema1}`,
            display: "flex",
            height: "20px",
            margin: "6px 4px"
        },
        stationDisplay: {
            backgroundColor: `${theme.hv.palette.atmosphere.atmo3}`,
            height: "16px",
            width: "16px",
            lineHeight: "12px",
            fontSize: "8px",
            textAlign:"center",
            border: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
            borderRadius: 1,
            marginTop: "9px",
            marginLeft: "2px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
        },
        NotAvailableStyle: {
            borderLeft: `3px solid ${theme.hv.palette.accent.acce1}`,
            display: "flex",
            height: "20px",
            margin: "6px 4px"
        },
        notExecutedNode: {
            paddingLeft: 3,
            display: "flex",
            height: "20px",
            borderLeft: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
            margin: "6px 0 0 3px"
        },
        excutedNode: {
            paddingLeft: 3,
            display: "flex",
            height: "20px",
            borderLeft: `3px solid ${theme.hv.palette.accent.acce2}`,
            margin: "6px 0 0 3px"
        },
        disablingText: {
            opacity: 0.4,
        },
        allInputIcon: {
            width: "30px",
            height:'30px',
        },
        tooltipValue: {
            maxHeight: "250px",
            overflow: "auto",
        },
        taskInputLabel: {
            padding: "10px 0px 5px 5px",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
        },
        taskInputLabelEllipsis: {
            padding: "10px 0px 5px 5px",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            width:'280px',
            overflow:'hidden'
        },
        inputIcon: {
            marginTop: '1px',
            height: "20px"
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
        },
        parentBox:{
           display: 'flex'
        }
    }));
    const classes = useStyles();
    const { t } = useTranslation();
    const status = Status !== undefined ? Status : '';
    const nodeExcutionStyle = `${(status === integratorStatus.Outdated ||
        status === integratorStatus.Available)
        ? classes.outdatedStyle
        : status === integratorStatus.Latest
            ? classes.latestStatus
            : status === integratorStatus.NotAvailable
                ? classes.NotAvailableStyle
                : classes.notExecutedNode}`;

    return (
        <div className={classes.parentBox}>
            <span
                className={`${Status === t("Success")
                        ? classes.excutedNode
                        : nodeExcutionStyle
                    } ${disabledTask ? classes.disablingText : ""}`}
            > </span>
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
                        label?.length >= MAX_TASK_NAME_LENGTH && (
                            <div className={classes.tooltipValue}>
                                <HvTypography>{label}</HvTypography>
                            </div>
                        )
                    }
                >
                    <HvTypography className={label?.length >= MAX_TASK_NAME_LENGTH ? classes.taskInputLabelEllipsis : classes.taskInputLabel}>
                        {label}
                    </HvTypography>
                </HvTooltip>
        </div>
    );
};

TaskControlIcon.propTypes = {
    label: PropTypes.string
};

export default React.memo(TaskControlIcon);