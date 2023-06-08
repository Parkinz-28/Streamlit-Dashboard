import React from "react";
import { getSmoothStepPath } from "reactflow";
//import { useTheme } from "@mui/styles";

export default function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
}) {
  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  //const theme = useTheme();
  const style = { stroke: "transparent"};
  //const style = { stroke: theme.hv.palette.accent.acce1, strokeWidth: "1.3px" };

  return (
    <>
      <path
        id={id}
        style={style}
        className="react-flow__edge-path"
        d={edgePath}
        //markerEnd={markerEnd}
      />
    </>
  );
}
