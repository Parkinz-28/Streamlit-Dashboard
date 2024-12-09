import React, { useRef } from 'react';
import ReactFlow, { Controls, Background, ReactFlowProvider } from "reactflow";
import PropTypes from "prop-types";
import Fab from "@mui/material/Fab";
import { useSelector } from "react-redux";
import "reactflow/dist/style.css";

import { ICONS } from "@assets/icons/icons";
import WorkspaceDrawer from "./components/workspaceDrawer/WorkspaceDrawer";
import useWorkSpaceCanvas from "./useWorkSpaceCanvas";
import ComputingTaskControlPanelView from "./components/computingTaskControlPanel/ComputingTaskControlPanelView";
import GatorTaskControlPanelView from "./components/gatorTaskControlPanel/GatorTaskControlPanelView";
import TSEControlPanelView from "./components/TSEControlPanel/TSEControlPanelView";
import WorkspaceHeaderView from "./components/workspaceHeader/WorkspaceHeaderView";
import ContextMenu from "./components/ContextMenu/ContextMenu";

import {
    AGGREGATOR,
    INTEGRATOR,
    GRIDSTAR_APP_INSIGHTS, 
    TSE_TASK_IDS,
    ID
} from "@core/constants";
import { useAppInsightsContext } from '@microsoft/applicationinsights-react-js';
import { HvLoading } from "@hitachivantara/uikit-react-core";
import styles from "./style/styles";
import OutdatedCanvasPopup from '@components/outdatedCanvasPopup/OutdatedCanvasPopup';
import OutdatedContextUpdate from '@components/outdatedContextUpdate/OutdatedContextUpdate';
import useControlPermissionService from '@core/controls/useControlPermissionService';
import { AccessData } from '@core/controlAccessIds';

const WorkSpaceCanvas = (props) => {
    const ableLock = false;
    const appInsights = useAppInsightsContext();
    const metricData = {
        average: 10,
        name: GRIDSTAR_APP_INSIGHTS,
        sampleCount: 1
    };
    const additionalProperties = { COMPONENT_NAME: 'WorkSpaceCanvas' };
    appInsights.trackMetric(metricData, additionalProperties);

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
        onDragOver,
        onDrop,
        onNodeDrag,
        isPanelOpen,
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
        onPanMovement,
        openTextNode,
        headerChangeHandler,
        setStudy,
        setSelection,
        setIndex,
        useCloseIfOutsideWindow,
        contextNode,
        paneContextHandler,
        deleteNodeConfirmation,
        setDeleteNodeConfirmation,
        deletNodeConfirmation,
        deleteNodeConfirmationClose,
        handleConfirmationModal,
        isDirty,
        displayConfirmationPopup,
        setShowPaneContext,
        setClicked,
        setContextEvent,
        isAggregatorPanelOpen,
        closAggregatorPanel,
        reactFlowInstance,
        propsisProjectArchived,
        isPublished,
        studyFlag,
        setStudyFlag,
        setStudyId,
        studyId,
        selectedStudies,
        initialClickedData,
        searchParams,
        selectedNode,
        workspaceloading,
        onDiscardChangesAndRefreshClick,
        displaySuccessSnackBar,
        isAggregatorPanelDirty,
        taskNodeTypes,
        isViewerRole,
        dropDownOpen,
        setDropDownOpen,
        setDropDownOpenHeader,
        dropDownOpenHeader,
        tagStationToNodes,
        openOutdatedContextPopup,
        closeContextPopup,
        onSelectionContextMenu,
        allSelectedNodes,
        singleNodeSelectionRubberband,
        isContextOutdated,
        isWorkspaceOutdated,
        onNodeDragStop,
        selectedNodeDetails,
        redirectToHome,
        onNodeDragStart,
        onSelectionDragStart,
        onSelectionDragStop
    } = useWorkSpaceCanvas(props);

    const classes = styles;
    const wrapperRef = useRef(null);
    useCloseIfOutsideWindow(wrapperRef);
    const panOnDrag = [1, 2];
    const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
    const outdatedPopupStatus = useSelector((store) => store.workSpaceSaveInfo.outdatedPopupStatus);
    const drawerButton = useSelector((store) => store.workSpaceSaveInfo.drawerButton);
    const isCanvasLocked = useSelector(store => store.workspaceStore.isCanvasLocked);
    const { getControlPermission } = useControlPermissionService();
    const hasAccessPermission = getControlPermission(AccessData.canvasAccess.accessId);

    const displayControlPanel = () => {
        const expandDescription = searchParams.get(ID);
        switch (true) {
            case TSE_TASK_IDS.includes(selectedNode?.data?.taskId): 
                return (<TSEControlPanelView
                        handleConfirmationModal={handleConfirmationModal}
                    />)
            case (selectedNode?.type === taskNodeTypes.aggregator || selectedNode?.type === taskNodeTypes.integrator) && expandDescription !== null:
                return (
                    <GatorTaskControlPanelView
                        key={selectedNode?.id} handleConfirmationModal={handleConfirmationModal}
                    />
                );
            case expandDescription !== null:
                return (
                    <ComputingTaskControlPanelView
                        key={selectedNode?.id}
                        handleConfirmationModal={handleConfirmationModal}
                    />
                );
            default:
                return <></>;
        }
    };
    return (
        <ReactFlowProvider>
            {workspaceloading ? (
                <HvLoading className={classes.loaderContainerPostion} />
            ) : (
                <div className={classes.mainWrapper}>
                    <div
                        className={classes.visible}
                        tabIndex={0}
                        ref={reactFlowWrapper}
                    >
                            <WorkspaceHeaderView
                                setClicked={setClicked}
                                setShowPaneContext={setShowPaneContext}
                                isDirty={isDirty || (isAggregatorPanelDirty && !outdatedPopup)}
                                setIsDirty={() => { }}
                                studyFlag={studyFlag}
                                setStudyFlag={setStudyFlag}
                                setStudy={setStudy}
                                headerChangeHandler={headerChangeHandler}
                                setStudyId={setStudyId}
                                studyId={studyId}
                                selectedStudies={selectedStudies}
                                setOpenDrawer={setOpenDrawer}
                                setSelection={setSelection}
                                setIndex={setIndex}
                                isProjectArchived={propsisProjectArchived}
                                initialClickedData={initialClickedData}
                                closAggregatorPanel={closAggregatorPanel}
                                isAggregatorPanelOpen={isAggregatorPanelOpen}
                                dropDownOpen={dropDownOpenHeader}
                                setDropDownOpen={setDropDownOpenHeader}
                                onHomeClick={redirectToHome}
                            />
                            
                        <div className={classes.wrapperStyle}>

                                <div
                                    className={`${classes.flowStyle} ${isAggregatorPanelOpen ? classes.aggregatorOpened : ""
                                        }`}
                                >
                                    <ReactFlow
                                        onNodeClick={(event, node) => {
                                            if((node?.data?.id !== selectedNodeDetails?.nodeDetails?.data?.id)){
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
                                        onNodeDragStop={onNodeDragStop}
                                        onNodeDragStart={onNodeDragStart}
                                        onDrop={onDrop}
                                        onNodeContextMenu={(event, node) => {
                                            if (isDirty || isAggregatorPanelDirty && !outdatedPopup) {
                                                setContextEvent(event);
                                            }
                                            if (
                                                node?.data?.taskType !== AGGREGATOR[1] ||
                                                node?.data?.taskType !== INTEGRATOR[1]
                                            ) {
                                                if(!isViewerRole){
                                                  contextHandler(event, node);
                                                }
                                            }
                                        }}
                                        onNodeDrag={(e, node) => onNodeDrag(e, node)}
                                        onMove={onPanMovement}
                                        onNodeDoubleClick={(event, node) => openTextNode(event, node)}
                                        onPaneContextMenu={paneContextHandler}
                                        deleteKeyCode={null}
                                        nodesDraggable={hasAccessPermission && !isPublished && !isCanvasLocked && !outdatedPopup}
                                        snapToGrid={true}
                                        snapGrid={[20, 20]}
                                        panOnScroll={true}
                                        zoomOnScroll={true}
                                        selectionOnDrag={true}
                                        panOnDrag={addText ? true : panOnDrag}
                                        zoomOnDoubleClick={false}
                                        onSelectionContextMenu={(e,nodes) => onSelectionContextMenu(e, nodes)}
                                        onSelectionDragStart={onSelectionDragStart}
                                        onSelectionDragStop={onSelectionDragStop}
                                        minZoom={0}
                                    >
                                        <Background />
                                                                             
                                            <>   
                                                <Controls
                                                    showInteractive={ableLock}
                                                    className={isPanelOpen ? classes.controlPosition : ""}
                                                    position={isPanelOpen ? "top-right" : "bottom-right"}
                                                />
                                                {hasAccessPermission && !propsisProjectArchived && !isPublished && !isViewerRole && !isWorkspaceOutdated && (
                                                    <>
                                                    <Fab
                                                        onClick={handleOpenDrawer}
                                                        className={`${classes.fabStyle} ${openDrawer && classes.drawerOnClicked}`}
                                                        disabled = {drawerButton}
                                                        id = "open-node-drawer"
                                                    >
                                                        <div><img alt='drawerIcon' src={openDrawer && ICONS.OPENSELECTIONAREA || ICONS.COMPUTINGTASK}  draggable={false}/></div>
                                                    </Fab>
                                                <Fab
                                                    ref={wrapperRef}
                                                    disabled={addText}
                                                    onClick={() => {
                                                        setAddText(!addText);
                                                        displayConfirmationPopup();
                                                    }}
                                                    id= "open-text-drawer"
                                                    className={classes.flowTxtBtnStyle}
                                                >
                                                    <img src={ICONS.TEXT} alt="textIcon" draggable={false}/>
                                                </Fab>
                                                </>
                                                )}
                                            
                                            </>
                                        
                                    </ReactFlow>
                                </div>
                                {hasAccessPermission && openDrawer && (
                                    <WorkspaceDrawer
                                        reactFlowWrapper={reactFlowWrapper}
                                        setClicked={setClicked}
                                        setOpenDrawer={setOpenDrawer}
                                        studyId={studyId}
                                        nodes={nodes}
                                        setDropDownOpen={setDropDownOpen}
                                        setDropDownOpenHeader={setDropDownOpenHeader}
                                    />
                                )}
                            </div>
                        {isPanelOpen && displayControlPanel()}
                        {/* Node and Canvas context menu */}
                        {!propsisProjectArchived && !isPublished && openContext && !isViewerRole && (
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
                                contextNode={contextNode}
                                setDeleteNodeConfirmation={setDeleteNodeConfirmation}
                                deleteNodeConfirmation={deleteNodeConfirmation}
                                deletNodeConfirmation={deletNodeConfirmation}
                                deleteNodeConfirmationClose={deleteNodeConfirmationClose}
                                useCloseIfOutsideWindow={useCloseIfOutsideWindow}
                                reactFlowInstance={reactFlowInstance}
                                displaySuccessSnackBar={displaySuccessSnackBar}
                                dropDownOpen={dropDownOpen}
                                setDropDownOpen={setDropDownOpen}
                                tagStationToNodes={tagStationToNodes}
                                allSelectedNodes={allSelectedNodes}
                                singleNodeSelectionRubberband={singleNodeSelectionRubberband}
                            />
                        )}
                    </div>
                </div>
            )}
            {outdatedPopup && outdatedPopupStatus &&
                <OutdatedCanvasPopup
                    open={outdatedPopup && outdatedPopupStatus}
                    onDiscardClick = {onDiscardChangesAndRefreshClick}
                />
            }
            
            {
                openOutdatedContextPopup && isContextOutdated && (
                    <OutdatedContextUpdate
                    openOutdatedContextPopup={openOutdatedContextPopup}
                    closeOutdatedContextPopup={closeContextPopup}
                    />
                )
            }
        </ReactFlowProvider>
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

export default React.memo(WorkSpaceCanvas);
