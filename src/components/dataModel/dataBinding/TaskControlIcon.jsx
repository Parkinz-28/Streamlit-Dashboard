  import React, { useEffect } from "react";
  import PropTypes from "prop-types";
  import { HvTypography, HvTooltip, HvOverflowTooltip, HvTag, theme } from "@hitachivantara/uikit-react-core";
  import { NO_TAG, MARK_SUCCESS } from "@core/constants";
  import { integratorStatus } from "@core/enums";
  import { getNodeIcon } from "@pages/Utilities/getNodeIcon";
  import styles from "./styles";
  import { useTranslation } from "react-i18next";
  import { useSelector } from "react-redux";


  const TaskControlIcon = ({Status, label, type, disabledTask, id, nodeIcon, workSpaceSliceInfo, station, isCircularReference, version}) => {
    const nodeStatusInStore = useSelector((state) => state.workspaceStore.nodeStatusObject?.[id]);

    const classes = styles;
    const status = Status || nodeStatusInStore;
    const { t } = useTranslation();

    const getStatusColor = () => {
      switch (status) {
        case MARK_SUCCESS:
          return theme.colors.primary;
        case integratorStatus.Outdated:
        case integratorStatus.Available:
        case integratorStatus.NotAvailable:
          return theme.colors.secondary;
        case integratorStatus.Latest:
          return theme.colors.positive;
        default:
          return theme.colors.atmo2;
      }
    }
    
    useEffect(() => {
      // Setting autocomplete attributes dynamically
      const taskInput = document.getElementById("nodeTask-values-search-input");
      const parameterInput = document.getElementById(
        "taskParameter-values-search-input"
      );

      if (taskInput) taskInput.setAttribute("autocomplete", "off");
      if (parameterInput) parameterInput.setAttribute("autocomplete", "off");
    }, []);

    const stationShortName = station || workSpaceSliceInfo?.reactFlowInstance?.getNode(id)?.data?.station;
    return (
      <HvTooltip title={isCircularReference ? t("Global.CircularReferenceDetectedTaskInstance") : ""}>
        <div className={`${classes.taskOptionRow} ${disabledTask && classes.disablingText}`}>
          <span 
            className={classes.taskOptoinExecutionStatusBar} 
            style={{ backgroundColor: getStatusColor() }}
          />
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

          {
            // if the task is a circular reference, then instead of normal tooltip we need to let the circular reference message be shown
            !isCircularReference 
              ? <HvOverflowTooltip
                  data={label}
                  className={classes.taskInputLabel}
                />
              : <span className={classes.taskInputLabel}>{label}</span>
          }

          {version &&  <HvTag className={classes.versionLabel} label={`v ${version}`} color={theme.colors.atmo3} />}
        </div>
      </HvTooltip>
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
    isCircularReference: PropTypes.bool,
    station: PropTypes.string,
    version: PropTypes.string
  };

  export default React.memo(TaskControlIcon);
