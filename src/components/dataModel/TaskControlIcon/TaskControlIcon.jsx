import React from 'react';
import { ICONS } from "@assets/icons/icons";
import { css } from "@emotion/css";
import PropTypes from "prop-types";
import { HvOverflowTooltip, HvTooltip, HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { integratorStatus, taskNodeTypes } from "@core/enums";
import { NO_TAG,   MARK_SUCCESS } from "@core/constants";
import { useTranslation } from "react-i18next";

const TaskControlIcon = ({ Status, label, type, disabledTask, id ,station}) => {
    const { t } = useTranslation();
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
            minWidth:"30px",
            minHeight:"30px"
        }),
        tooltipValue: css({
            maxHeight: "250px",
            overflow: "auto",
        }),
        taskInputLabel: css({
            padding: "6px 0px 5px 5px",
            maxWidth:'280px'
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
    const status = Status !== undefined ? Status : '';
    const latestStatusStyle = `${status === integratorStatus.Latest ? classes.greenNodeStyle : classes.transparentNodeStyle}`;
    const nodeExcutionStyle = `${(status === integratorStatus.Outdated || status === integratorStatus.Available || status === integratorStatus.NotAvailable) ?
        classes.darkGreyStyle :
        latestStatusStyle}`;
    const isDisabled = disabledTask ? classes.disablingText : ""
    return (

        <HvTooltip title={disabledTask ? t("Global.CircularReferenceDetectedTaskInstance") : ''}>
            <div className={classes.parentBox}>
                <span
                    className={`${Status === MARK_SUCCESS
                            ? classes.blueNodeStyle
                            : nodeExcutionStyle
                        } ${isDisabled}`}
                > </span>
                    <span className={`${classes.inputIcon} ${isDisabled}`}>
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
                    <span className={isDisabled}>
                        {station === null || station !== NO_TAG  && station !== undefined && <HvTypography className= {classes.stationDisplay}>  {station}</HvTypography>}     
                    </span>
                    {!disabledTask ? (
                        <HvOverflowTooltip
                        data={label}
                        className={`${classes.taskInputLabel} taskNameLabel`}
                        ></HvOverflowTooltip>
                    ) : (
                        <HvTypography className={`${classes.taskInputLabel} ${isDisabled}`}>
                            {label}
                        </HvTypography>
                    )}
            </div>
        </HvTooltip>
    );
};

TaskControlIcon.propTypes = {
    label: PropTypes.string
};

export default React.memo(TaskControlIcon);