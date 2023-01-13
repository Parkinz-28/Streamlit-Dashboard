import ReactFlow, { Controls, Background, useNodesState, ReactFlowProvider } from "reactflow";
import 'reactflow/dist/style.css';
import PropTypes from "prop-types";
import TaskNode from "../workspaceNodes/taskNode/TaskNode";
import WorkspaceHeaderView from "../workspaceHeader/WorkspaceHeaderView";
import { Add } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "../../../../assets/icons/icons";
import { useState } from "react";
import { makeStyles } from "@mui/styles";
import WorkspaceDrawer from "../workspaceDrawer/WorkspaceDrawer";
import Fab from '@mui/material/Fab';

const nodeTypes = {
  taskNode: TaskNode,
};

const useStyles = makeStyles((theme) => ({
  fabStyle: {
    float: "right",
    marginRight: "20px",
    marginTop: "30px",
    marginBottom: "5px",
    background: theme.hv.palette.atmosphere.atmo1,
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
  },
  
  flowTxtBtnStyle: {
    float: "right",
    marginRight: "10px",
    marginTop: "39px",
    marginBottom: "5px",
    width: "36px",
    height: "36px",
    background: theme.hv.palette.atmosphere.atmo1,
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
  },
  gridStyle: {
    height: '100%'
  },
  wrapperStyle: {
    height: "calc(100vh - 100px)",
    width: "100%",
    display: "flex",
    flexDirection: "row",
    flexGrow: 1,
  },
  flowStyle: {
    flexGrow: 1,
    height: "100%",
    width: "100%"
  },
}));
const proOptions = {
  hideAttribution: true,
};

const WorkSpaceCanvas = (props) => {
  const [openDrawer, setOpenDrawer] = useState(false);
  const [nodes, setNodes, onNodesChange] = useNodesState(props.intialNode);
  const [studyId, setStudyId] = useState(null);
  const classes = useStyles();
  const handleOpenDrawer = () => {
    setOpenDrawer(true);
    props.nodeSelection(null);
  }
  return (
    <>
      <WorkspaceHeaderView setStudyId={setStudyId} />
      <ReactFlowProvider >
        <div className={classes.wrapperStyle}>
          <div className={classes.flowStyle}>
            <ReactFlow
              onNodeClick={(event, node) => {
                props.nodeSelection(node);
                setOpenDrawer(false);
              }}
              nodes={nodes}
              nodeTypes={nodeTypes}
              onNodesChange={onNodesChange}
              proOptions={proOptions}
            >
              <Background />
              <Controls showInteractive={props.ableLock} position="bottom-right" />
              {!openDrawer && <Fab onClick={handleOpenDrawer} className={classes.fabStyle}>
                <Add />
              </Fab>}
              <Fab className={classes.flowTxtBtnStyle}>
                <img src={ICONS.FLOW} />
              </Fab>
              <Fab className={classes.flowTxtBtnStyle}>
                <img src={ICONS.TEXT} />
              </Fab>
            </ReactFlow>
          </div>
          {openDrawer && <WorkspaceDrawer setOpenDrawer={setOpenDrawer} studyId={studyId} />}
        </div>
      </ReactFlowProvider>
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
