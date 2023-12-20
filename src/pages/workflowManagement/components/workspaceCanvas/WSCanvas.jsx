import React, { useRef } from 'react';
import ReactFlow, { Controls, Background, ReactFlowProvider } from "reactflow";
import PropTypes from "prop-types";
import Fab from "@mui/material/Fab";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import "reactflow/dist/style.css";

import { ICONS } from "@assets/icons/icons";
import WorkspaceDrawer from "../workspaceDrawer/WorkspaceDrawer";
import useWSCanvas from "./useWSCanvas";
import ComputingTaskControlPanelView from "../computingTaskControlPanel/ComputingTaskControlPanelView";
import GatorTaskControlPanelView from "../gatorTaskControlPanel/GatorTaskControlPanelView";
import TSEControlPanelView from "../TSEControlPanel/TSEControlPanelView";
import WorkspaceHeaderView from "../workspaceHeader/WorkspaceHeaderView";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import ContextMenu from "../ContextMenu/ContextMenu";
import WorkspaceIntegratorDrawer from "../workspaceIntegratorDrawer/WorkspaceIntegratorDrawer";
import {
    AGGREGATOR,
    INTEGRATOR,
    GRIDSTAR_APP_INSIGHTS, 
    TSE_TASK_IDS
} from "@core/constants";
import { useAppInsightsContext } from '@microsoft/applicationinsights-react-js';
import { HvLoading } from "@hitachivantara/uikit-react-core";
import useStyles from "./styles";
import OutdatedCanvasPopup from '@components/outdatedCanvasPopup/OutdatedCanvasPopup';

const WSCanvas = (props) => {
    const ableLock = false;
    const appInsights = useAppInsightsContext();
    const metricData = {
        average: 10,
        name: GRIDSTAR_APP_INSIGHTS,
        sampleCount: 1
    };
    const additionalProperties = { COMPONENT_NAME: 'WSCanvas' };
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
        displayConfirmationPopup,
        dataBindingNodes,
        setShowPaneContext,
        setClicked,
        setContextEvent,
        selectedInegratorBtnData,
        isAggregatorPanelOpen,
        creteDynamicAggIntNodes,
        closAggregatorPanel,
        onNodeDragStart,
        reactFlowInstance,
        propsisProjectArchived,
        isPublished,
        studyFlag,
        setStudyFlag,
        setStudyId,
        studyId,
        selectedStudies,
        setStage,
        stage,
        propssaveButton,
        selectedStudyIndex,
        initialClickedData,
        setSearchParams,
        currentWorkspace,
        searchParams,
        selectedNode,
        setWorkSpaceState,
        workspaceloading,
        setNewNodesFromResponse,
        onDiscardChangesAndRefreshClick,
        displaySuccessSnackBar,
        unlinkDependency,
        updatedAt,
        setUpdatedAt,
        isAggregatorPanelDirty,
        taskNodeTypes
    } = useWSCanvas(props);

    const classes = useStyles();
    const { t } = useTranslation();
    const wrapperRef = useRef(null);
    useCloseIfOutsideWindow(wrapperRef);
    const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
    const outdatedPopupStatus = useSelector((store) => store.workSpaceSaveInfo.outdatedPopupStatus);
    const addTextButton = useSelector((store) => store.workSpaceSaveInfo.addTextButton);
    const drawerButton = useSelector((store) => store.workSpaceSaveInfo.drawerButton);
  
    const displayControlPanel = () => {

        const expandDescription = searchParams.get("expand");
        switch (true) {
            case TSE_TASK_IDS.includes(selectedNode?.data?.taskId): 
            return (<TSEControlPanelView
                    handleSaveClick={handleSaveClick}
                    updatedAt = {updatedAt}
                    setUpdatedAt={setUpdatedAt}
                    saveButton={propssaveButton}
                    isDirty={isDirty && !outdatedPopup}
                    setIsDirty={() => { }}
                    getTaskNodeStatus={taskNodeStatus}
                    reactFlowInstance={reactFlowInstance}
                    
                    handleConfirmationModal={handleConfirmationModal}
                    node={selectedNode}
                    setPanel={setPanel}
                    unSelectNode={() => unSelectAllNodes()}
                    workspaceId={currentWorkspace?.workspaceId}
                    taskInstanceId={selectedNode?.data?.id}
                    taskId={selectedNode?.data?.taskId}
                    searchParams={searchParams}
                    setSearchParams={setSearchParams}
                    isProjectArchived={propsisProjectArchived || isPublished}
                />)
            case selectedNode?.type === taskNodeTypes.aggregator:
                return (
                    <GatorTaskControlPanelView
                        isDirty={isDirty && !outdatedPopup}
                        setIsDirty={() => { }}
                        handleConfirmationModal={handleConfirmationModal}
                        node={selectedNode}
                        setPanel={setPanel}
                        unSelectNode={() => unSelectAllNodes()}
                        workspaceId={currentWorkspace?.workspaceId}
                        taskInstanceId={selectedNode?.data?.aggregator_instance_id}
                        taskId={selectedNode?.data?.taskId}
                        handleSaveClick={handleSaveClick}
                        saveButton={propssaveButton}
                        getTaskNodeStatus={taskNodeStatus}
                        searchParams={searchParams}
                        setSearchParams={setSearchParams}
                        nodes={reactFlowInstance?.getNodes()}
                        reactFlowInstance={reactFlowInstance}
                        dataBindingNodes={dataBindingNodes}
                        isProjectArchived={propsisProjectArchived || isPublished}
                        openControlPanelClick={openControlPanelClick} 
                        tableId ={selectedNode?.data?.tableId} />
                );
            case selectedNode?.type === taskNodeTypes.integrator:
                return (
                    <GatorTaskControlPanelView
                        isDirty={isDirty && !outdatedPopup}
                        setIsDirty={() => { }}
                        handleConfirmationModal={handleConfirmationModal}
                        node={selectedNode}
                        setPanel={setPanel}
                        unSelectNode={() => unSelectAllNodes()}
                        workspaceId={currentWorkspace?.workspaceId}
                        taskInstanceId={selectedNode?.data?.aggregator_instance_id}
                        taskId={selectedNode?.data?.taskId}
                        handleSaveClick={handleSaveClick}
                        saveButton={propssaveButton}
                        getTaskNodeStatus={taskNodeStatus}
                        searchParams={searchParams}
                        setSearchParams={setSearchParams}
                        nodes={reactFlowInstance?.getNodes()}
                        reactFlowInstance={reactFlowInstance}
                        dataBindingNodes={dataBindingNodes}
                        isProjectArchived={propsisProjectArchived || isPublished}
                        openControlPanelClick={openControlPanelClick} 
                        tableId ={selectedNode?.data?.tableId}  />
                );
            case expandDescription !== null:
                return (
                    <ComputingTaskControlPanelView
                        isDirty={isDirty && !outdatedPopup}
                        setIsDirty={() => { }}
                        handleConfirmationModal={handleConfirmationModal}
                        node={selectedNode}
                        setPanel={setPanel}
                        unSelectNode={() => unSelectAllNodes()}
                        workspaceId={currentWorkspace?.workspaceId}
                        taskInstanceId={selectedNode?.data?.id}
                        taskId={selectedNode?.data?.taskId}
                        handleSaveClick={handleSaveClick}
                        saveButton={propssaveButton}
                        getTaskNodeStatus={taskNodeStatus}
                        searchParams={searchParams}
                        setSearchParams={setSearchParams}
                        nodes={reactFlowInstance?.getNodes()}
                        reactFlowInstance={reactFlowInstance}
                        dataBindingNodes={dataBindingNodes}
                        isProjectArchived={propsisProjectArchived || isPublished}
                        openControlPanelClick={openControlPanelClick}
                        updatedAt = {updatedAt}
                        setUpdatedAt={setUpdatedAt}
                    />
                );
            default:
                return <></>;
        }
    };
    return (
        <>
            {workspaceloading ? (
                <HvLoading className={classes.loaderContainerPostion} />
            ) : (
                <div className={classes.mainWrapper}>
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
                            isDirty={isDirty || isAggregatorPanelDirty && !outdatedPopup}
                            setIsDirty={() => { }}
                            handleConfirmationModal={handleConfirmationModal}
                            setTempStage={setTempStage}
                            studyFlag={studyFlag}
                            setStudyFlag={setStudyFlag}
                            setStudy={setStudy}
                            headerChangeHandler={headerChangeHandler}
                            setStudyId={setStudyId}
                            studyId={studyId}
                            handleSaveClick={ handleSaveClick}
                            selectedStudies={selectedStudies}
                            setStage={setStage}
                            stage={stage}
                            setOpenDrawer={setOpenDrawer}
                            setPanel={setPanel}
                            saveButton={propssaveButton}
                            selection={selection}
                            setSelection={setSelection}
                            setIndex={setIndex}
                            selectedStudyIndex={selectedStudyIndex}
                            isProjectArchived={propsisProjectArchived}
                            initialClickedData={initialClickedData}
                            closAggregatorPanel={closAggregatorPanel}
                            unSelectNode={unSelectAllNodes}
                            setSearchParams={setSearchParams}
                            isAggregatorPanelOpen={isAggregatorPanelOpen}
                            setNewNodesFromResponse={setNewNodesFromResponse}
                            setOpenIntregtorDrawer={setOpenIntregtorDrawer}
                            updatedAt={updatedAt}
                        />
                        <ReactFlowProvider>
                            <div className={classes.wrapperStyle}>

                                <div
                                    className={`${classes.flowStyle} ${isAggregatorPanelOpen ? classes.aggregatorOpened : ""
                                        }`}
                                >
                                    <ReactFlow
                                        onNodeClick={(event, node) => {
                                            openControlPanelClick(event, node);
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
                                            if (isDirty || isAggregatorPanelDirty && !outdatedPopup) {
                                                setContextEvent(event);
                                            }
                                            if (
                                                node?.data?.taskType !== AGGREGATOR[1] ||
                                                node?.data?.taskType !== INTEGRATOR[1]
                                            ) {
                                                contextHandler(event, node);
                                            }
                                        }}
                                        onNodeDragStart={onNodeDragStart}
                                        onNodeDrag={(e, node) => onNodeDrag(e, node)}
                                        onMove={onPanMovement}
                                        onNodeDoubleClick={(event, node) => openTextNode(event, node)}
                                        onPaneContextMenu={paneContextHandler}
                                        deleteKeyCode={null}
                                        nodesDraggable={!propsisProjectArchived && !isPublished}
                                        snapToGrid={true}
                                        snapGrid={[20, 20]}
                                    >
                                        <Background />
                                        {!propsisProjectArchived && !isPublished && (
                                            <>
                                                <Controls
                                                    showInteractive={ableLock}
                                                    className={panel ? classes.controlPosition : ""}
                                                    position={panel && !searchParams.get("expand")?.trim()?.endsWith("out") ? "top-right" : "bottom-right"}
                                                />
                                                    <Fab
                                                        onClick={handleOpenDrawer}
                                                        className={classes.fabStyle}
                                                        disabled = {drawerButton}
                                                    >
                                                        <img alt='textIcon' src={openDrawer ? ICONS.OPENSELECTIONAREA : ICONS.COMPUTINGTASK} />
                                                    </Fab>
                                                <Fab
                                                    ref={wrapperRef}
                                                    disabled={addText || addTextButton ? true : false}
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
                                {panel && displayControlPanel()}
                                {openDrawer && (
                                    <WorkspaceDrawer
                                        reactFlowWrapper={reactFlowWrapper}
                                        setClicked={setClicked}
                                        setOpenDrawer={setOpenDrawer}
                                        studyId={studyId}
                                        nodes={nodes}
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
                                        : isAggregatorPanelDirty
                                            ? t("AggregatorDirtyWarningMsg")
                                            : t("UnSavedCanvas")
                                }
                                confirmationDialogClose={confirmationDialogClose}
                            />
                        )}
                        {/* Node and Canvas context menu */}
                        {!propsisProjectArchived && !isPublished && (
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
                                setSaveButton={setWorkSpaceState}
                                contextNode={contextNode}
                                setDeleteNodeConfirmation={setDeleteNodeConfirmation}
                                deleteNodeConfirmation={deleteNodeConfirmation}
                                deletNodeConfirmation={deletNodeConfirmation}
                                deleteNodeConfirmationClose={deleteNodeConfirmationClose}
                                useCloseIfOutsideWindow={useCloseIfOutsideWindow}
                                reactFlowInstance={reactFlowInstance}
                                displaySuccessSnackBar={displaySuccessSnackBar}
                                unlinkDependency={unlinkDependency}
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
        </>
    );
};

WSCanvas.propTypes = {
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
WSCanvas.defaultProps = {
    ableLock: true,
};

export default React.memo(WSCanvas);
