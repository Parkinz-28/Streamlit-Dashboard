import { theme } from '@hitachivantara/uikit-react-core';
import React from 'react';
import { getBezierPath } from 'reactflow';
import 'reactflow/dist/style.css';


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
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition
  });

  const style = { stroke: theme.colors.primary ,strokeWidth:"1px",opacity:"30%"}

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