import React from "react";
import { useTheme } from "@mui/styles";
import PropTypes from "prop-types";
import { ICONS } from "@assets/icons/icons";
import { useQuery } from "@apollo/client";
import { GET_NODEICON_BY_STUDYID } from "@core/services/dataService/workSpace/queries.js";
import { taskNodeStates, taskNodeTypes, taskExecutionStatus } from "@core/enums";
import { WHITE, NODE_ICON_PREFIX } from "@core/constants";

const TaskNodeSvg = (props) => {
  const theme = useTheme();
  let iconPrefix = "";
  const { data } = useQuery(GET_NODEICON_BY_STUDYID, {
    variables: { study_id: props?.selectedStudyId },
  });

  const color =
    props.nodeType === taskNodeTypes.intAggNode
      ? theme.hv.palette.atmosphere.atmo1
      : props.taskState === taskNodeStates.Executed
        ? theme.hv.palette.atmosphere.atmo1
        : props.taskState === taskExecutionStatus.Success || props.taskState === taskExecutionStatus.Failed
          ? theme.hv.palette.atmosphere.atom6
          : theme.hv.palette.accent.acce1;
  iconPrefix = data?.view_study_groups[0]?.tasks[0]?.node_icons ? data?.view_study_groups[0]?.tasks[0]?.node_icons : NODE_ICON_PREFIX;
  const iconSrcPath = color === WHITE ? `${iconPrefix}WHITE` : `${iconPrefix}BLUE`;
  return <img alt="Icon" src={ICONS[iconSrcPath]} className={props.className}></img>;
};

TaskNodeSvg.propTypes = {
  className: PropTypes.string,
  nodeType: PropTypes.string,
  taskState: PropTypes.string,
  selectedStudyId: PropTypes.number,
};

export default TaskNodeSvg;

