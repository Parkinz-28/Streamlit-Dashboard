import React from 'react';
import { getSimpleBezierPath } from 'reactflow';
import { useTheme } from "@mui/styles";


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
  const [edgePath] = getSimpleBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition
  });

  const theme = useTheme();
  const style = { stroke: theme.hv.palette.accent.acce2 ,strokeWidth:"1px",opacity:"30%"}

  return (
    <>
      <path
        id={id}
        style={style}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={markerEnd}
      />
    </>
  )
}