import React from "react";
import {
  HvTypography,
  HvTag,
} from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import { taskNodeTypes } from "@core/enums";
import { useSelector } from 'react-redux';
import { makeStyles } from '@mui/styles';
import NodeInfoTooltip from '../components/NodeInfoTooltip';
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
  title: {
    display: "flex",
    alignItems: "center",
  },
  nodeImage: {
    paddingRight: 8,
  },
  tagHeight: {
    height: "20px"
  },
  nodeTileStyle: {
    fontSize: 14,
    fontWeight: "bold",
    marginRight: "10px"
  },
}))

function PanelHeaderDetails({
  readOnly
}) {

  const classes = useStyles({});
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);

  return (
    <div className={classes.title}>
      <img
        className={classes.nodeImage}
        src={selectedTaskNodeDetails?.type === taskNodeTypes.integrator ? ICONS.INTEGRATERNODES : ICONS.AGGREGATORTASK}
        alt="tasknode"
      />
      <HvTypography
        variant="xxsTitle"
        component="p"
        classes={{
          xxsTitle: classes.nodeTileStyle,
        }}
      >
        {selectedTaskNodeDetails?.data?.label}
      </HvTypography>
      <HvTag
        className={classes.tagHeight}
        label={
          selectedTaskNodeDetails?.type === taskNodeTypes.integrator
            ? "Study Integration"
            : "Study Aggregation"
        }
      />
      <NodeInfoTooltip updateTrigger={readOnly} />
    </div>
  )
}

export default React.memo(PanelHeaderDetails);

PanelHeaderDetails.propTypes = {
  readOnly: PropTypes.bool,
}