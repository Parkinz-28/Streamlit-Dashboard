import React from 'react';
import { ICONS } from "@assets/icons/icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { HvTooltip, HvTypography } from "@hitachivantara/uikit-react-core";
import { integratorStatus, taskNodeTypes } from "@core/enums";
import { MAX_TASK_NAME } from "@core/constants";

const TaskControlIcon = ({ Status, label, type, disabledTask, id }) => {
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
        NotAvailableStyle: {
            borderLeft: `3px solid ${theme.hv.palette.accent.acce1}`,
            paddingLeft: 5,
            display: "flex",
            height: "20px",
        },
        notExecutedNode: {
            borderLeft: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
            paddingLeft: 5,
            display: "flex",
            height: "31px",
        },
        excutedNode: {
            borderLeft: `3px solid ${theme.hv.palette.accent.acce2}`,
            paddingLeft: 5,
            display: "flex",
            height: "31px",
        },
        disablingText: {
            opacity: 0.4,
        },
        allInputIcon: {
            width: "22px",
            paddingBottom: "2px",
        },
        tooltipValue: {
            maxHeight: "250px",
            overflow: "auto",
        },
        taskInputLabel: {
            padding: "4px 0px 5px 4px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
        },
        inputIcon: {
            paddingTop: '4px'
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