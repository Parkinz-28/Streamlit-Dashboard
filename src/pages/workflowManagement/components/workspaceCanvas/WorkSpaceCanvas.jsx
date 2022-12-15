import ReactFlow, { Controls, Background } from "reactflow";
 import 'reactflow/dist/style.css';
 import PropTypes from "prop-types";
 import TaskNode from "../workspaceNodes/taskNode/TaskNode";

const nodeTypes = {
  taskNode: TaskNode
};

const WorkSpaceCanvas = (props) => {
  return (
      <ReactFlow 
        nodes={props.intialNode} 
        nodeTypes={nodeTypes} 
        attributionPosition="top-right">
        <Background />
        <Controls showInteractive={props.ableLock} position="bottom-right" />
      </ReactFlow>
  );
};

WorkSpaceCanvas.propTypes = {
  ableLock: PropTypes.bool,
}
WorkSpaceCanvas.defaultProps = {
  ableLock: true,
}

export default WorkSpaceCanvas;
