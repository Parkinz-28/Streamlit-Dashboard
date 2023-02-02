import ReactFlow, { Controls, Background, useNodesState, ReactFlowProvider } from "reactflow";
import 'reactflow/dist/style.css';
import PropTypes from "prop-types";
import { Add } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "../../../../assets/icons/icons";
import { useState } from "react";
import { makeStyles } from "@mui/styles";
import WorkspaceDrawer from "../workspaceDrawer/WorkspaceDrawer";
import Fab from '@mui/material/Fab';
import useWorkspaceCanvas from "./useWorkspaceCanvas";
import { taskNodeTypes } from "../../../../core/enums";
import ComputingTaskControlPanelView from "../computingTaskControlPanel/ComputingTaskControlPanelView";
import WorkspaceHeaderView from "../workspaceHeader/WorkspaceHeaderView";
import { SnackBarView } from "../../../../components";
import DataBindingView from "../../../../components/dataModel/dataBinding/DataBindingView";

const useStyles = makeStyles((theme) => ({
  fabStyle: {
    float: "right",
    marginRight: "20px",
    marginTop: "15px",
    marginBottom: "5px",
    background: theme.hv.palette.atmosphere.atmo1,
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
  },

  flowTxtBtnStyle: {
    float: "right",
    marginRight: "10px",
    marginTop: "28px",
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
  controlPosition: {
    bottom: 260,
    top: "auto !important"
  }
}));

const WorkSpaceCanvas = (props) => {
  const {
    reactFlowWrapper,
    onRightClick,
    nodes,
    edges,
    onNodesChange,
    setReactFlowInstance,
    nodeTypes,
    proOptions,
    addText,
    setAddText,
    openDrawer,
    setOpenDrawer,
    handleOpenDrawer,
    onDragOver,
    onDrop,
    unSelectAllNodes,
    handleSaveClick,
    saveButton,
    setSaveButton,
    onSave,
    onNodeDrag,
    panel,
    setPanel,
    openSnack,
    variant,
    handleOpenPanel,
    handleSnackClose,
    snackMessage,
    keydownHandler
  } = useWorkspaceCanvas(props);

  const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
  const classes = useStyles();

  const openControlPanelClick = (event, node) => {
    console.log("node", node);
    if (node.type == taskNodeTypes.text) {
      return
    }
    props.nodeSelection(node);
    setOpenDrawer(false);
    handleOpenPanel();
  }
  const handleDataBinding = () => {
    setOpenDataBindingDialog(true);
  }
  return (
    <>
      <div className={classes.mainWrapper} ref={reactFlowWrapper} onKeyDown={(e) => { keydownHandler(e) }} >
        <WorkspaceHeaderView setStudyId={props.setStudyId} handleSaveClick={handleSaveClick} selectedStudies={props.selectedStudies} setStage={props.setStage} stage={props.stage} setOpenDrawer={setOpenDrawer} setPanel={setPanel} saveButton={saveButton} />
        <ReactFlowProvider >
          <div className={classes.wrapperStyle}>
            <div className={classes.flowStyle}>
              <ReactFlow
                onNodeClick={(event, node) => {
                  openControlPanelClick(event, node)
                }}

                onPaneClick={onRightClick}
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                onNodesChange={onNodesChange}
                proOptions={proOptions}
                onInit={setReactFlowInstance}
                attributionPosition="top-right"
                onDragOver={onDragOver}
                onDrop={onDrop}
                onNodeDrag={onNodeDrag}
              >
                <Background />
                <Controls showInteractive={props.ableLock} className={panel ? classes.controlPosition : ""} position={panel ? "top-right" : "bottom-right"} />
                {!openDrawer && <Fab onClick={handleOpenDrawer} className={classes.fabStyle}>
                  <Add />
                </Fab>}
                <Fab className={classes.flowTxtBtnStyle} onClick={handleDataBinding}>
                  <img src={ICONS.FLOW} />
                </Fab>
                <Fab disabled={addText ? true : false} onClick={() => setAddText(true)} className={classes.flowTxtBtnStyle}>
                  <img src={ICONS.TEXT} />
                </Fab>
              </ReactFlow>
            </div>
            {openDrawer && <WorkspaceDrawer setOpenDrawer={setOpenDrawer} studyId={props.studyId} />}
            {panel && <ComputingTaskControlPanelView node={props.selectedNode} setPanel={setPanel} unSelectNode={() => unSelectAllNodes()} workspaceId={props.currentWorkspace?.workspace_id} taskInstanceId={props.selectedNode?.data?.id} taskId={props.selectedNode?.data?.taskId} handleSaveClick={handleSaveClick} saveButton={saveButton} />}
          </div>
        </ReactFlowProvider>
        {openDataBindingDialog && <DataBindingView nodesdata={nodes} currentWorkSpaceDetails={props.currentWorkspace}></DataBindingView>}
        <SnackBarView
          openSnack={openSnack}
          handleSnackClose={handleSnackClose}
          snackMessage={snackMessage}
          variant={variant}
        />
      </div>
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
