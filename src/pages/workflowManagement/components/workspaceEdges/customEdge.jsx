// import React from 'react'
// import { useNodes, BezierEdge } from 'reactflow'
// import { getSmartEdge,svgDrawSmoothLinePath,pathfindingJumpPointNoDiagonal } from '@tisoap/react-flow-smart-edge'
// import { useTheme } from "@mui/styles";

// export default function CustomEdge(props) {

// 	const theme = useTheme();

// 	const {
// 		id,
// 		sourcePosition,
// 		targetPosition,
// 		sourceX,
// 		sourceY,
// 		targetX,
// 		targetY,
// 		markerStart,
// 		markerEnd
// 	} = props

// 	const nodes = useNodes()

// 	const getSmartEdgeResponse = getSmartEdge({
// 		sourcePosition,
// 		targetPosition,
// 		sourceX,
// 		sourceY,
// 		targetX,
// 		targetY,
// 		nodes,
// 		options: {
// 			drawEdge: svgDrawSmoothLinePath,
// 			generatePath: pathfindingJumpPointNoDiagonal,
// 		},
// 	})

// 	// If the value returned is null, it means "getSmartEdge" was unable to find
// 	// a valid path, and you should do something else instead
// 	if (getSmartEdgeResponse === null) {
// 		return <BezierEdge {...props} />
// 	}

// 	const { svgPathString } = getSmartEdgeResponse

//   const style = { stroke: theme.hv.palette.accent.acce1 ,strokeWidth:"1px"}

// 	return (
// 		<>
// 			<path
// 				style={style}
// 				className='react-flow__edge-path'
// 				d={svgPathString}
// 				markerEnd={markerEnd}
// 				markerStart={markerStart}
// 			/>
// 		</>
// 	)
// }


import { BaseEdge, getSmoothStepPath } from 'reactflow';

import { useTheme } from "@mui/styles"
 
export default function CustomEdge({ id, sourceX, sourceY, targetX, targetY,markerEnd }) {
  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
	markerEnd
  });

  const theme = useTheme();
  const style = { stroke: theme.hv.palette.accent.acce1 ,strokeWidth:"1px"}
  
  return (
    <>
      <BaseEdge id={id} style={style}
	  markerEnd={markerEnd} 
	  //markerStart={markerStart} 
	  path={edgePath} />
    </>
  );
}