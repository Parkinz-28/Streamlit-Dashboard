import React from "react";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { Handle } from "reactflow";
import AggNodeSvg from "./AggNodeSvg";
import IntNodeSvg from "./IntNodeSvg";
import useAggIntNodes from "./useAggIntNodes";
import { integratorStatus } from "@core/enums";
import { AGGREGATOR, INTEGRATOR } from "@core/constants";
import { css } from "@emotion/css";
import { HvTooltip, HvTypography, theme } from "@hitachivantara/uikit-react-core";


const AggIntNodes = (props) => {
  const { t } = useTranslation();
  const { statusData, gatorId } = useAggIntNodes(props);
  const invalidGator = statusData?.get_aggregator_table_instance_data[0]?.invalid_gator;
  const pulledStatus = statusData?.get_aggregator_table_instance_data[0]?.pulled_status;

  const styles = {
    notExecutedStyle: css({
      position:"relative",
      width: "60px",
      lineHeight: 0,
      fontSize: "6px",
      textAlign: "center",
      backgroundColor: theme.colors.secondary,
      borderRadius: "10%",
      "&:hover": {
        backgroundColor: theme.colors.secondary,
      },
      "& $labelWrapper": {
        marginTop: "4px",
      },
    }),
    iconWrapper: css({
      width: "35px",
      verticalAlign: "middle",
    }),
    rightHandleWrapper: css({
      width: "10px !important",
      height: "10px !important",
      right: "-7px !important",
    }),
    leftHandleWrapper: css({
      width: "7px !important",
      height: "14px !important",
      borderRadius: "inherit !important",
    }),
    labelWrapper: css({
      position: "absolute",
      width: "190%",
      top: "62px",
      left: "-28px",
      textAlign: "center",
      backgroundColor: "transparent",
      resize: "none",
      border: "none",
      outline: "none",
      fontSize: "12px",
      fontWeight: "600",
      lineHeight: "16px",
      fontFamily: "unset",
      overflow: "hidden",
      height: "110%"
    }),
    selectedNotExecutedNode: css({
      boxShadow: `rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(65, 65, 65,0.5) 0px 0px 0px 5px`,
      "& $labelWrapper": {
        marginTop: "4px",
      },
    }),
    selectedExecutedNode:css({
      boxShadow: `rgba(60, 132, 13, 1) 0px 1px 4px, rgba(60, 132, 13, 0.45) 0px 0px 0px 5px`,
      "& $labelWrapper": {
        marginTop: "4px",
      },
    }),
    outdatedSelectedNode:css({
      boxShadow: `rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(65, 65, 65, 0.5) 0px 0px 0px 5px;`,
      "& $labelWrapper": {
        marginTop: "4px",
      },
    }),
    inputBorder: css({
      border: `1px solid${theme.colors.secondary_60}`,
    }),
    borderNone: css({
      border: "none",
    }),
  
    nodeWrapper: css({
      position: "relative",
    }),
    activeStatus: css({
      backgroundColor: theme.colors.positive,
      "&:hover": {
        backgroundColor: theme.colors.positive,
      },
    }),
    notActiveStatus: css({
      backgroundColor: theme.colors.warning,
      "&:hover": {
        backgroundColor: theme.colors.warning,
      },
    }),

    tagStyle:css({
      top: "42px",  
      position: "absolute",
      borderRadius: "2px",
      minWidth: "16px",
      height: "16px",
      textAlign: "center",
      fontSize: "10px",
      left: "2px"
    }),

    commonTagStyleAggrigator:css({
      color: theme.colors.atmo1,
      backgroundColor: "rgba(252,252,252,0.2)"
    }),

    commonTagStyleIntegrator:css({
      color: theme.colors.atmo1,
      backgroundColor: "rgba(252,252,252,0.2)"
    }),
    
    stationTagTextstyle:css({
      position:"relative",  
      lineHeight:`${statusData && invalidGator !== null ? "13px" : "16px"}`
    }),
    invalidNode:css({
      border: `2px solid ${theme.colors.negative}`,
    }),
    outdatedNodeCircle: css({
      position: "absolute",
      backgroundColor: theme.colors.warning,
      height: "12px",
      width: "12px",
      top: "-4px",
      right: "-4px",
      borderRadius: "50%",
    }),
    outdatedToolTipMsg: css({
      width: "245px"
    }),
    outdatedMsgHeading: css({
      color: theme.colors.warning_120,
      marginBottom: "5px"
    })
  };

  const classes = styles;
  const isSelected = props?.data?.id === gatorId;
  const checkClassesIfPublished = props?.data?.isPublished ? classes.selectedExecutedNode : classes.selectedNotExecutedNode;

  const checkPulledStatusApplyClass = () => {
    const isSelected = props?.data?.id === gatorId;
    if (isSelected) {
      if (pulledStatus === integratorStatus.Outdated || pulledStatus === integratorStatus.Available) {
        return classes.outdatedSelectedNode
      } else if (pulledStatus === integratorStatus.Latest ||
        (pulledStatus !== integratorStatus.NotAvailable)) {
        return classes.selectedExecutedNode;
      } else {
        return classes.selectedNotExecutedNode
      }
    } else {
      return '';
    }
  };

  const getNodeColor = (pulledStatus, isPublished) => {
    let nodeColor = classes.notExecutedStyle;
    if( pulledStatus === undefined || pulledStatus === integratorStatus.NotAvailable ){
      return nodeColor;
    }
    if(
      pulledStatus === integratorStatus.Latest || isPublished 
    ) {
      nodeColor = classes.activeStatus;
    } else {
      nodeColor = classes.notExecutedStyle;
    }
    return nodeColor;
  };

  const outdatedTooltipMessage = (
    <div className={classes.outdatedToolTipMsg}>
      <HvTypography className={classes.outdatedMsgHeading} variant="caption1">{t("NewDataAvailable")}</HvTypography>
      <HvTypography variant="caption2">{t("PublishedNewData")}</HvTypography>
    </div>
  );

  return (
    <>
      <>
        {props?.type === AGGREGATOR[0] && (
          <>
            <div
              className={`${classes.notExecutedStyle} ${classes.nodeWrapper} ${
                props?.data?.isPublished 
                  ? classes.activeStatus
                  : ""
              }
              ${
                isSelected ? checkClassesIfPublished : ""
              }` 
            }
            >
              <AggNodeSvg
                nodeType={props?.type}
                className={classes.iconWrapper}
              />
            
              <Handle
                className={classes.leftHandleWrapper}
                type="target"
                position="left"
                onClick={(e) => e.stopPropagation()}
              />
              <div className={`${classes.commonTagStyleAggrigator} ${classes.tagStyle} ${statusData && invalidGator !== null ? classes.invalidNode : ''}`}>
                <span className={classes.stationTagTextstyle}>{props?.data?.station}</span>
              </div>
            </div>
          </>
        )}
        {props?.type === INTEGRATOR[0] && (
        
          <>
            <div
              className={`${classes.notExecutedStyle} ${classes.nodeWrapper} ${ getNodeColor(pulledStatus, props?.data?.isPublished)
              }
              ${
                checkPulledStatusApplyClass()
              }`
            }
            >
              {
                (pulledStatus === integratorStatus.Outdated || pulledStatus === integratorStatus.Available) &&
                <HvTooltip title={outdatedTooltipMessage}>
                  <span className={classes.outdatedNodeCircle}></span>
                </HvTooltip>
              }
              <IntNodeSvg
                nodeType={props?.type}
                className={classes.iconWrapper}
              />
              <Handle
                className={classes.rightHandleWrapper}
                type="source"
                position="right"
                onClick={(e) => e.stopPropagation()}
              />
              <div className={`${classes.commonTagStyleIntegrator} ${classes.tagStyle} ${statusData && invalidGator !== null ? classes.invalidNode : ''}`}>
                <span className={classes.stationTagTextstyle}>{props?.data?.station}</span>
              </div>
            </div>
          </>
        )}
        <textarea
          className={`${classes.labelWrapper} ${classes.borderNone}`}
          value={props.data.label}
          disabled={true}
        />
      </>
    </>
  );
};
AggIntNodes.propTypes = {
  data: PropTypes.shape({
    isPublished: PropTypes.bool,
    id: PropTypes.string
  }),
  type: PropTypes.string
};
export default React.memo(AggIntNodes);
