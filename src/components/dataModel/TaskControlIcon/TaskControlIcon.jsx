import React from 'react';
import { ICONS } from "@assets/icons/icons";
import { css } from "@emotion/css";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { HvTooltip, HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { integratorStatus, taskNodeTypes } from "@core/enums";
import { MAX_TASK_NAME_LENGTH , NO_TAG } from "@core/constants";

const TaskControlIcon = ({ Status, label, type, disabledTask, id ,station}) => {
    const styles = {
        // latestStatus
        greenNodeStyle: css({
            borderLeft: `3px solid ${theme.colors.positive}`,
            display: "flex",
            height: "20px",
            margin: "6px 4px"
        }),
        stationDisplay: css({
            backgroundColor: theme.colors.atmo3,
            height: "16px",
            width: "16px",
            lineHeight: "12px",
            fontSize: "8px",
            textAlign:"center",
            border: `1px solid ${theme.colors.atmo3}`,
            borderRadius: 1,
            marginTop: "9px",
            marginLeft: "2px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
        }),
        // NotAvailableStatus
        darkGreyStyle: css({
            borderLeft: `3px solid ${theme.colors.secondary}`,
            display: "flex",
            height: "20px",
            margin: "6px 4px"
        }),
        // notExecutedNodeStatus
        transparentNodeStyle: css({
            paddingLeft: 3,
            display: "flex",
            height: "20px",
            borderLeft: `3px solid ${theme.colors.atmo2}`,
            margin: "6px 0 0 3px"
        }),
        // excutedNodeStatus
        blueNodeStyle: css({
            paddingLeft: 3,
            display: "flex",
            height: "20px",
            borderLeft: `3px solid ${theme.colors.primary}`,
            margin: "6px 0 0 3px"
        }),
        disablingText: css({
            opacity: 0.4,
        }),
        allInputIcon: css({
            width: "30px",
            height:'30px',
        }),
        tooltipValue: css({
            maxHeight: "250px",
            overflow: "auto",
        }),
        taskInputLabel: css({
            padding: "10px 0px 5px 5px",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
        }),
        taskInputLabelEllipsis: css({
            padding: "10px 0px 5px 5px",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            width:'280px',
            overflow:'hidden'
        }),
        inputIcon: css({
            marginTop: '1px',
            height: "20px"
        }),
        lContainer:css({
            borderLeft: `3px solid ${theme.colors.atmo4}`,
            height: "20px",
            margin: "6px 0px 0px 0px",
            paddingLeft: "5px",
            display: "flex",
            marginBottom: "5px"
        }),
        lContainer1:css({
                borderLeft: `3px solid ${theme.colors.primary}`,
                height: "20px",
                margin: "6px 0px 0px 0px",
                paddingLeft: "5px",
                display: "flex",
                marginBottom: "5px"
        }),
        parentBox:css({
           display: 'flex'
        })
    };
    const classes = styles;
    const { t } = useTranslation();
    const status = Status !== undefined ? Status : '';
    const latestStatusStyle = `${status === integratorStatus.Latest ? classes.greenNodeStyle : classes.transparentNodeStyle}`;
    const nodeExcutionStyle = `${(status === integratorStatus.Outdated || status === integratorStatus.Available || status === integratorStatus.NotAvailable) ?
        classes.darkGreyStyle :
        latestStatusStyle}`;

    return (
        <div className={classes.parentBox}>
            <span
                className={`${Status === t("Success")
                        ? classes.blueNodeStyle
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