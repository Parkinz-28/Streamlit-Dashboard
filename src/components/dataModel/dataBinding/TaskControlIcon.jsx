  import React, { useEffect } from "react";
  import PropTypes from "prop-types";
  import { HvTypography, HvTooltip, HvTag,theme } from "@hitachivantara/uikit-react-core";
  import { MAX_TASK_NAME_LENGTH, NO_TAG, MARK_SUCCESS } from "@core/constants";
  import { integratorStatus } from "@core/enums";
  import { getNodeIcon } from "@pages/Utilities/getNodeIcon";
  import styles from "./styles";

  const TaskControlIcon = ({Status, label, type, disabledTask, id, nodeIcon, workSpaceSliceInfo, version = null}) => {
    const classes = styles;
    const status = Status;
    const latestStatusStyle = `${ status === integratorStatus.Latest ? classes.greenNodeStyle : classes.transparentNodeStyle }`;
    const nodeExcutionStyle = `${ status === integratorStatus.Outdated || status === integratorStatus.Available || status === integratorStatus.NotAvailable ? classes.darkGreyStyle : latestStatusStyle }`;

    useEffect(() => {
      // Setting autocomplete attributes dynamically
      const taskInput = document.getElementById("nodeTask-values-search-input");
      const parameterInput = document.getElementById(
        "taskParameter-values-search-input"
      );

      if (taskInput) taskInput.setAttribute("autocomplete", "off");
      if (parameterInput) parameterInput.setAttribute("autocomplete", "off");
    }, []);

    const stationShortName = workSpaceSliceInfo?.reactFlowInstance?.getNode(id)?.data?.station;
    return (
      <div>
        <div
          className={`${
            Status === MARK_SUCCESS ? classes.blueNodeStyle : nodeExcutionStyle
          } ${disabledTask ? classes.disablingText : ""}`}
        >
          <span>
            <img
              alt=""
              src={getNodeIcon(nodeIcon, type)}
              className={classes.allInputIcon}
            />
          </span>
          <span>
            {stationShortName !== null && stationShortName !== undefined && stationShortName !== NO_TAG && (
              <HvTypography className={classes.stationDisplay} variant="body">
                {stationShortName}
              </HvTypography>
            )}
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
            <HvTypography className={classes.taskInputLabel}>
              <span>{label}</span> {version &&  <HvTag className={classes.versionLabel} label={`v ${version}`} color={theme.colors.atmo3} />}
            </HvTypography>
          </HvTooltip>
        </div>
      </div>
    );
  };

  TaskControlIcon.propTypes = {
    Status: PropTypes.string,
    label: PropTypes.string,
    type: PropTypes.string,
    disabledTask: PropTypes.bool,
    id: PropTypes.number,
    nodeIcon: PropTypes.string,
    workSpaceSliceInfo: PropTypes.object,
    version: PropTypes.string
  };

  export default React.memo(TaskControlIcon);
