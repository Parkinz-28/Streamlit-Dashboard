import ReactFlow, { Controls, Background, ReactFlowProvider } from "reactflow";
import "reactflow/dist/style.css";
import PropTypes from "prop-types";
import { ICONS } from "../../../../assets/icons/icons";
import { makeStyles } from "@mui/styles";
import WorkspaceDrawer from "../workspaceDrawer/WorkspaceDrawer";
import Fab from "@mui/material/Fab";
import useWorkspaceCanvas from "./useWorkspaceCanvas";
import ComputingTaskControlPanelView from "../computingTaskControlPanel/ComputingTaskControlPanelView";
import WorkspaceHeaderView from "../workspaceHeader/WorkspaceHeaderView";
import { SnackBarView } from "../../../../components";
import ConfirmationDialogView from "../../../../components/confirmationDialog/ConfimationDialogView";
import { useTranslation } from "react-i18next";
import { useRef } from "react";
import ContextMenu from "../ContextMenu/ContextMenu";
import WorkspaceIntegratorDrawer from "../workspaceIntegratorDrawer/WorkspaceIntegratorDrawer";
import {
  EXPAND,
  STUDY_MCP,
  LEFT,
  AGGREGATOR,
  INTEGRATOR,
} from "../../../../core/constants";
import IntAggNode from "../../../../components/IntAggNodes/IntAggNode";
import AggregatorPanelView from "../../../../components/aggregatorPanel/AggregatorPanelView";
import { useSelector } from "react-redux";

const useStyles = makeStyles((theme) => ({
  fabStyle: {
    float: "right",
    marginRight: "20px",
    marginTop: "15px",
    marginBottom: "5px",
    background: theme.hv.palette.atmosphere.atmo1,
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
  },

  fabIntegtorStyle: {
    float: "right",
    marginRight: "50px",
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
    height: "100%",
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
    width: "100%",
  },
  controlPosition: {
    bottom: 260,
    top: "auto !important",
  },
  visible: {
    "&:focus-visible": {
      outline: "none",
    },
  },
  aggregatorOpened: {
    right: 500,
    position: "absolute",
    height: "calc(100% - 55px)",
  },
}));

const WorkSpaceCanvas = (props) => {
  const {
    reactFlowWrapper,
    addTextNode,
    nodes,
    edges,
    onEdgesChange,
    onNodesChange,
    setReactFlowInstance,
    nodeTypes,
    edgeTypes,
    proOptions,
    addText,
    setAddText,
    openDrawer,
    setOpenDrawer,
    handleOpenDrawer,
    handleOpenIntregtorDrawer,
    openIntregtorDrawer,
    setOpenIntregtorDrawer,
    onDragOver,
    onDrop,
    unSelectAllNodes,
    handleSaveClick,
    onNodeDrag,
    panel,
    setPanel,
    openControlPanelClick,
    contextHandler,
    position,
    openContext,
    setOpenContext,
    popperId,
    openPopper,
    handleDropdownClick,
    anchorEl,
    setAnchorEl,
    setFontSize,
    openSnack,
    variant,
    handleSnackClose,
    snackMessage,
    keydownHandler,
    onPanMovement,
    openTextNode,
    headerChangeHandler,
    openConfirmationDialog,
    setConfirmationDialog,
    handleSaveConfirmation,
    confirmationDialogClose,
    setStudy,
    selection,
    setSelection,
    setIndex,
    taskNodeStatus,
    useCloseIfOutsideWindow,
    contextNode,
    paneContextHandler,
    deleteNodeConfirmation,
    setDeleteNodeConfirmation,
    deletNodeConfirmation,
    deleteNodeConfirmationClose,
    setTempStage,
    handleConfirmationModal,
    isDirty,
    setIsDirty,
    displayConfirmationPopup,
    dataBindingNodes,
    setShowPaneContext,
    setClicked,
    setContextEvent,
    selectedInegratorBtnData,
    isAggregatorPanelOpen,
    openAggregatorPanel,
    studyShortName,
    creteDynamicAggIntNodes,
    closAggregatorPanel,
  } = useWorkspaceCanvas(props);

  const classes = useStyles();
  const { t } = useTranslation();
  const wrapperRef = useRef(null);
  useCloseIfOutsideWindow(wrapperRef);
  const isMcpPublished = props.isPublished && studyShortName === STUDY_MCP;
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );

  return (
    <div
      className={classes.visible}
      tabIndex={0}
      ref={reactFlowWrapper}
      onKeyDown={(e) => {
        keydownHandler(e);
      }}
    >
      <WorkspaceHeaderView
        setClicked={setClicked}
        setShowPaneContext={setShowPaneContext}
        isDirty={isDirty}
        setIsDirty={setIsDirty}
        handleConfirmationModal={handleConfirmationModal}
        setTempStage={setTempStage}
        studyFlag={props.studyFlag}
        setStudyFlag={props.setStudyFlag}
        setStudy={setStudy}
        headerChangeHandler={headerChangeHandler}
        setStudyId={props.setStudyId}
        studyId={props.studyId}
        handleSaveClick={() => handleSaveClick()}
        selectedStudies={props.selectedStudies}
        setStage={props.setStage}
        stage={props.stage}
        setOpenDrawer={setOpenDrawer}
        setPanel={setPanel}
        saveButton={props.saveButton}
        selection={selection}
        setSelection={setSelection}
        setIndex={setIndex}
        selectedStudyIndex={props.selectedStudyIndex}
        isProjectArchived={props.isProjectArchived}
        initialClickedData={props.initialClickedData}
        closAggregatorPanel={closAggregatorPanel}
        unSelectNode={unSelectAllNodes}
        setSearchParams={props.setSearchParams}
      />
      <ReactFlowProvider>
        <div className={classes.wrapperStyle}>
          {openIntregtorDrawer && (
            <WorkspaceIntegratorDrawer
              setOpenIntregtorDrawer={setOpenIntregtorDrawer}
              selectedInegratorBtnData={selectedInegratorBtnData}
              workspaceId={props.currentWorkspace?.workspaceId}
              creteDynamicAggIntNodes={creteDynamicAggIntNodes}
              nodes={nodes}
              dataBindingNodes={dataBindingNodes}
              handleSaveClick={handleSaveClick}
              isProjectArchived={props.isProjectArchived}
              setSearchParams={props.setSearchParams}
              searchParams={props.searchParams}
            />
          )}
          <div
            className={`${classes.flowStyle} ${
              isAggregatorPanelOpen ? classes.aggregatorOpened : ""
            }`}
          >
            <ReactFlow
              onNodeClick={(event, node) => {
                if (node?.data?.taskType === INTEGRATOR[1]) {
                  handleOpenIntregtorDrawer(node?.data);
                } else if (node?.data?.taskType === AGGREGATOR[1]) {
                  openAggregatorPanel(node);
                } else {
                  openControlPanelClick(event, node);
                }
              }}
              onPaneClick={addTextNode}
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              proOptions={proOptions}
              onInit={setReactFlowInstance}
              attributionPosition="top-right"
              onDragOver={onDragOver}
              onDrop={onDrop}
              onNodeContextMenu={(event, node) => {
                if (isDirty) {
                  setContextEvent(event);
                }
                if (
                  node?.data?.taskType !== AGGREGATOR[1] ||
                  node?.data?.taskType !== INTEGRATOR[1]
                ) {
                  contextHandler(event, node);
                }
              }}
              onNodeDrag={onNodeDrag}
              onMove={onPanMovement}
              onNodeDoubleClick={(event, node) => openTextNode(event, node)}
              onPaneContextMenu={paneContextHandler}
              deleteKeyCode={null}
              nodesDraggable={
                !props.isProjectArchived &&
                !(props.isPublished && studyShortName === STUDY_MCP)
              }
            >
              <Background />
              {!props.isProjectArchived &&
                !(props.isPublished && studyShortName === STUDY_MCP) && (
                  <>
                    <Controls
                      showInteractive={props.ableLock}
                      className={panel ? classes.controlPosition : ""}
                      position={panel ? "top-right" : "bottom-right"}
                    />
                    {!openDrawer && (
                      <Fab
                        onClick={handleOpenDrawer}
                        className={classes.fabStyle}
                      >
                        <img src={ICONS.COMPUTINGTASK} alt="computing task" />
                      </Fab>
                    )}
                    <Fab
                      ref={wrapperRef}
                      disabled={addText ? true : false}
                      onClick={() => {
                        setAddText(!addText);
                        displayConfirmationPopup();
                      }}
                      className={classes.flowTxtBtnStyle}
                    >
                      <img src={ICONS.TEXT} alt="textIcon" />
                    </Fab>
                  </>
                )}
            </ReactFlow>
          </div>
          {isAggregatorPanelOpen && (
            <AggregatorPanelView
              handleSaveClick={handleSaveClick}
              isDirty={isDirty}
              setAggregatorPanel={openAggregatorPanel}
              nodes={nodes}
              workspaceId={props.currentWorkspace?.workspaceId}
              setIsDirty={setIsDirty}
              dataBindingNodes={dataBindingNodes}
              isProjectArchived={props.isProjectArchived}
              creteDynamicAggIntNodes={creteDynamicAggIntNodes}
              saveButton={props.saveButton}
              openControlPanelClick={openControlPanelClick}
              closAggregatorPanel={closAggregatorPanel}
              unSelectNode={unSelectAllNodes}
            />
          )}
          {openDrawer && (
            <WorkspaceDrawer
              reactFlowWrapper={reactFlowWrapper}
              setClicked={setClicked}
              setOpenDrawer={setOpenDrawer}
              studyId={props.studyId}
              nodes={nodes}
            />
          )}
          {props.searchParams.get(EXPAND) &&
            panel &&
            !isAggregatorPanelOpen &&
            !openIntregtorDrawer && (
              <ComputingTaskControlPanelView
                isDirty={isDirty}
                setIsDirty={setIsDirty}
                handleConfirmationModal={handleConfirmationModal}
                node={props.selectedNode}
                setPanel={setPanel}
                unSelectNode={() => unSelectAllNodes()}
                workspaceId={props.currentWorkspace?.workspaceId}
                taskInstanceId={props.selectedNode?.data?.id}
                taskId={props.selectedNode?.data?.taskId}
                handleSaveClick={handleSaveClick}
                saveButton={props.saveButton}
                getTaskNodeStatus={taskNodeStatus}
                searchParams={props.searchParams}
                setSearchParams={props.setSearchParams}
                nodes={nodes}
                dataBindingNodes={dataBindingNodes}
                isProjectArchived={props.isProjectArchived || isMcpPublished}
                openControlPanelClick={openControlPanelClick}
              />
            )}
        </div>
      </ReactFlowProvider>
      {openConfirmationDialog && (
        <ConfirmationDialogView
          onConfirmation={() => handleSaveConfirmation(true)}
          confirmationMsg={openConfirmationDialog}
          setConfirmationMsg={setConfirmationDialog}
          messageId={
            isDirty
              ? t("WorkspaceDirtyWarningMsg")
              : workSpaceSliceInfo.saveDraftAggregator
              ? t("AggregatorDirtyWarningMsg")
              : t("UnSavedCanvas")
          }
          confirmationDialogClose={confirmationDialogClose}
        />
      )}
      <SnackBarView
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={snackMessage}
        variant={variant}
      />
      {/* Node and Canvas context menu */}
      {!props.isProjectArchived &&
        !(props.isPublished && studyShortName === STUDY_MCP) && (
          <ContextMenu
            position={position}
            openContext={openContext}
            setOpenContext={setOpenContext}
            popperId={popperId}
            openPopper={openPopper}
            handleDropdownClick={handleDropdownClick}
            anchorEl={anchorEl}
            setAnchorEl={setAnchorEl}
            setFontSize={setFontSize}
            setSaveButton={props.setSaveButton}
            contextNode={contextNode}
            setDeleteNodeConfirmation={setDeleteNodeConfirmation}
            deleteNodeConfirmation={deleteNodeConfirmation}
            deletNodeConfirmation={deletNodeConfirmation}
            deleteNodeConfirmationClose={deleteNodeConfirmationClose}
            useCloseIfOutsideWindow={useCloseIfOutsideWindow}
          />
        )}
    </div>
  );
};

WorkSpaceCanvas.propTypes = {
  ableLock: PropTypes.bool,
  handleDropdownClick: PropTypes.func,
  position: PropTypes.object,
  openContext: PropTypes.bool,
  setOpenContext: PropTypes.func,
  setAnchorEl: PropTypes.func,
  setFontSize: PropTypes.func,
  openPopper: PropTypes.bool,
  popperId: PropTypes.string,
  anchorEl: PropTypes.oneOfType([PropTypes.object, PropTypes.bool]),
  contextNode: PropTypes.object,
  paneContextHandler: PropTypes.func,
  setDeleteNodeConfirmation: PropTypes.func,
  deleteNodeConfirmation: PropTypes.bool,
  deletNodeConfirmation: PropTypes.func,
  deleteNodeConfirmationClose: PropTypes.func,
};
WorkSpaceCanvas.defaultProps = {
  ableLock: true,
};

export default WorkSpaceCanvas;
