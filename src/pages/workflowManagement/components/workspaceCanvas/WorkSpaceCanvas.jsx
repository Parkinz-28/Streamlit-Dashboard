import ReactFlow, { Controls, Background, useNodesState } from "reactflow";
import "reactflow/dist/style.css";
import PropTypes from "prop-types";
import TaskNode from "../workspaceNodes/taskNode/TaskNode";
import WorkspaceHeaderView from "../workspaveHeader/WorkspaceHeaderView";

const nodeTypes = {
  taskNode: TaskNode,
};

const proOptions = {
  hideAttribution: true,
};


const WorkSpaceCanvas = (props) => {
  const [nodes, setNodes, onNodesChange] = useNodesState(props.intialNode);

  return (
    <>
      <WorkspaceHeaderView />
      <ReactFlow
        nodes={nodes}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        proOptions={proOptions}
      >
        <Background />
        <Controls showInteractive={props.ableLock} position="bottom-right" />
      </ReactFlow>
    </>
  );
};

WorkSpaceCanvas.propTypes = {
  ableLock: PropTypes.bool,
};
WorkSpaceCanvas.defaultProps = {
  ableLock: true,
};

export default WorkSpaceCanvas;
