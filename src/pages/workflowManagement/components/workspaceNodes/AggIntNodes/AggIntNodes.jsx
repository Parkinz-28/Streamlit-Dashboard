import React from "react";
import PropTypes from "prop-types";
import { Handle } from "reactflow";
import { makeStyles } from "@mui/styles";
import AggNodeSvg from "./AggNodeSvg";
import IntNodeSvg from "./IntNodeSvg";
import useAggIntNodes from "./useAggIntNodes";
import { integratorStatus } from "@core/enums";
import { AGGREGATOR, INTEGRATOR } from "@core/constants";


const AggIntNodes = (props) => {

  const { statusData } = useAggIntNodes(props);


  const useStyles = makeStyles((theme) => ({
    notExecutedStyle: {
      position:"relative",
      width: "60px",
      lineHeight: 0,
      fontSize: "6px",
      textAlign: "center",
      backgroundColor: `${theme.hv.palette.accent.acce1}`,
      borderRadius: "10%",
      "&:hover": {
        backgroundColor: `${theme.hv.palette.accent.acce1}`,
      },
      "& $labelWrapper": {
        marginTop: "4px",
      },
    },
    iconWrapper: {
      width: "35px",
      verticalAlign: "middle",
    },
    rightHandleWrapper: {
      width: "10px",
      height: "10px",
      right: "-7px",
    },
    leftHandleWrapper: {
      width: "7px",
      height: "14px",
      borderRadius: "inherit",
    },
    labelWrapper: {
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
    },
    selectedNotExecutedNode: {
      boxShadow: `rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(65, 65, 65,0.5) 0px 0px 0px 5px`,
      "& $labelWrapper": {
        marginTop: "4px",
      },
    },
    selectedExecutedNode:{
      boxShadow: `rgba(60, 132, 13, 1) 0px 1px 4px, rgba(60, 132, 13, 0.45) 0px 0px 0px 5px`,
      "& $labelWrapper": {
        marginTop: "4px",
      },
    },
    outdatedSelectedNode:{
      boxShadow: `rgb(253 186 6) 0px 2px 4px, rgb(241 185 37 / 48%) 0px 0px 0px 5px`,
      "& $labelWrapper": {
        marginTop: "4px",
      },
    },
    inputBorder: {
      border: `1px solid${theme.hv.palette.atmosphere.atmo5}`,
    },
    borderNone: {
      border: "none",
    },
  
    nodeWrapper: {
      position: "relative",
    },
    activeStatus: {
      backgroundColor: theme.hv.palette.semantic.sema1,
      "&:hover": {
        backgroundColor: theme.hv.palette.semantic.hover.sema1,
      },
    },
    outdatedStyle: {
      backgroundColor: theme.hv.palette.semantic.sema3,
      "&:hover": {
        backgroundColor: theme.hv.palette.semantic.hover.sema3,
      },
    },
    notActiveStatus: {
      backgroundColor: theme.hv.palette.semantic.sema3,
      "&:hover": {
        backgroundColor: theme.hv.palette.semantic.hover.sema3,
      },
    },

    tagStyle:{
      top: "40px",  
      position: "absolute",
      borderRadius: "2px",
      minWidth: "16px",
      height: "16px",
      textAlign: "center",
      fontSize: "10px",
      left: "2px",
    },

    commonTagStyleAggrigator:{
      color: `${theme.hv.palette.atmosphere.atom1}`,
      backgroundColor: `${props?.data?.isPublished? "rgba(252,252,252,0.2)" : "rgba(62,62,62,0.1)"}`
    },

    commonTagStyleIntegrator:{
      color: `${statusData?.get_aggregator_table_instance_data[0]?.pulled_status === integratorStatus.Available ? theme.hv.palette.accent.acce1 :theme.hv.palette.atmosphere.atom1}`,
      backgroundColor: `${statusData?.get_aggregator_table_instance_data[0]?.pulled_status === integratorStatus.Available ? "rgba(252,252,252,0.2)" : props?.data?.current_status === integratorStatus.Latest ? "rgba(62,62,62,0.1)" : "rgba(252,252,252,0.2)"}`
    },
    
    stationTagTextstyle:{
      position:"relative",  
      top:"8px"
    }
  }));

  const classes = useStyles();
  let { selected } = props;
  const checkPulledStatusApplyClass = (statusData) => {
    if (selected) {
      if (statusData?.get_aggregator_table_instance_data[0]?.pulled_status === integratorStatus.Outdated || statusData?.get_aggregator_table_instance_data[0]?.pulled_status === integratorStatus.Available) {
        return classes.outdatedSelectedNode
      } else {
        if (statusData?.get_aggregator_table_instance_data[0]?.pulled_status === integratorStatus.Latest ||
          (props?.data?.isPublished && statusData?.get_aggregator_table_instance_data[0]?.pulled_status !== integratorStatus.NotAvailable)) {
          return classes.selectedExecutedNode;
        } else {
          return classes.selectedNotExecutedNode
        }
      }
    } else {
      return '';
    }
  };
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
                 selected ? props?.data?.isPublished ? classes.selectedExecutedNode : classes.selectedNotExecutedNode: ""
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
                <div className={`${classes.commonTagStyleAggrigator} ${classes.tagStyle}`}>
                  <span className={classes.stationTagTextstyle}>{props?.data?.station}</span>
              </div>
            </div>
          </>
        )}
        {props?.type === INTEGRATOR[0] && (
        
          <>
            <div
              className={`${classes.notExecutedStyle} ${classes.nodeWrapper} ${
                statusData?.get_aggregator_table_instance_data[0]?.pulled_status === integratorStatus.Outdated || statusData?.get_aggregator_table_instance_data[0]?.pulled_status === integratorStatus.Available ||
                    (props?.data?.current_status &&
                      props?.data?.current_status === integratorStatus.Outdated) || ((props?.data?.isPublished && props?.type === INTEGRATOR[0] && (props?.data?.current_status === integratorStatus.Available)))
                  ? classes.outdatedStyle :
                statusData?.get_aggregator_table_instance_data[0]?.pulled_status ===
                  integratorStatus.Latest ||
                ((props?.data?.current_status &&
                  props?.data?.current_status === integratorStatus.Latest) || ((props?.data?.isPublished && props?.type === INTEGRATOR[0] && (props?.data?.current_status !== integratorStatus.NotAvailable && statusData?.get_aggregator_table_instance_data[0]?.pulled_status !== integratorStatus.Available))))
                  ? classes.activeStatus
                  : classes.notExecutedStyle
              }
              ${
                checkPulledStatusApplyClass(statusData)
              }`
            }
            >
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
               <div className={`${classes.commonTagStyleIntegrator} ${classes.tagStyle}`}>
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
  selected: PropTypes.bool,
  data: PropTypes.shape({
    isPublished: PropTypes.bool
  })
};
export default React.memo(AggIntNodes);
