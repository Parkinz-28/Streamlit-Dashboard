import React, { useRef } from 'react';
import ReactFlow, { Controls, Background, ReactFlowProvider } from "reactflow";
import PropTypes from "prop-types";
import { makeStyles } from "@mui/styles";
import Fab from "@mui/material/Fab";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import "reactflow/dist/style.css";

import { ICONS } from "assets/icons/icons";
import WorkspaceDrawer from "../workspaceDrawer/WorkspaceDrawer";
import useWSCanvas from "./useWSCanvas";
import ComputingTaskControlPanelView from "../computingTaskControlPanel/ComputingTaskControlPanelView";
import WorkspaceHeaderView from "../workspaceHeader/WorkspaceHeaderView";
import ConfirmationDialogView from "components/confirmationDialog/ConfimationDialogView";
import ContextMenu from "../ContextMenu/ContextMenu";
import WorkspaceIntegratorDrawer from "../workspaceIntegratorDrawer/WorkspaceIntegratorDrawer";
import {
    EXPAND,
    AGGREGATOR,
    INTEGRATOR,
} from "core/constants";
import AggregatorPanelView from "components/aggregatorPanel/AggregatorPanelView";
import { useAppInsightsContext } from '@microsoft/applicationinsights-react-js';
import { COMPONENT_NAME, GRIDSTAR_APP_INSIGHTS } from 'core/constants.js';
import { HvLoading } from "@hitachivantara/uikit-react-core";
import { projectStatus } from "core/enums";
import useStyles from "./styles";

const WSCanvas = (props) => {
    const ableLock=false;
    // const propsisProjectArchived=true;//TODO: update with currentProjectStatus === projectStatus.ARCHIVED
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
        creteDynamicAggIntNodes,
        closAggregatorPanel,
        onNodeDragStart,

      //management exports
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
    } = useWSCanvas(props);

    const classes = useStyles();
    const { t } = useTranslation();
    const wrapperRef = useRef(null);
    useCloseIfOutsideWindow(wrapperRef);
    const isMcpPublished = isPublished;
    const workSpaceSliceInfo = useSelector(
        (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
    );
    const displayControlPanel = () => {
        const expandDescription = searchParams.get("expand");
        switch (true) {
          case expandDescription?.trim()?.endsWith("out"):
            return (
                <AggregatorPanelView
                handleSaveClick={handleSaveClick}
                isDirty={isDirty}
                setAggregatorPanel={openAggregatorPanel}
                nodes={nodes}
                workspaceId={currentWorkspace?.workspaceId}
                setIsDirty={setIsDirty}
                dataBindingNodes={dataBindingNodes}
                isProjectArchived={propsisProjectArchived}
                creteDynamicAggIntNodes={creteDynamicAggIntNodes}
                saveButton={propssaveButton}
                openControlPanelClick={openControlPanelClick}
                closAggregatorPanel={closAggregatorPanel}
                unSelectNode={unSelectAllNodes}
            />
            );
          case expandDescription?.trim()?.startsWith("from"):
            return (
                <WorkspaceIntegratorDrawer
                openIntregtorDrawer={openIntregtorDrawer}
                setOpenIntregtorDrawer={setOpenIntregtorDrawer}
                selectedInegratorBtnData={selectedInegratorBtnData}
                workspaceId={currentWorkspace?.workspaceId}
                creteDynamicAggIntNodes={creteDynamicAggIntNodes}
                nodes={nodes}
                dataBindingNodes={dataBindingNodes}
                handleSaveClick={handleSaveClick}
                isProjectArchived={propsisProjectArchived}
                setSearchParams={setSearchParams}
                searchParams={searchParams}
                isPublished={isPublished}
            />
            );
          case expandDescription !== null:
            return (
                <ComputingTaskControlPanelView
                isDirty={isDirty}
                setIsDirty={setIsDirty}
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
                nodes={nodes}
                dataBindingNodes={dataBindingNodes}
                isProjectArchived={propsisProjectArchived || isPublished}
                openControlPanelClick={openControlPanelClick}
            />
            );
          default:
            return <></>;
        }
      };
    return (
        <>
            {false ? (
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
                            isDirty={isDirty}
                            setIsDirty={setIsDirty}
                            handleConfirmationModal={handleConfirmationModal}
                            setTempStage={setTempStage}
                            studyFlag={studyFlag}
                            setStudyFlag={setStudyFlag}
                            setStudy={setStudy}
                            headerChangeHandler={headerChangeHandler}
                            setStudyId={setStudyId}
                            studyId={studyId}
                            handleSaveClick={() => handleSaveClick()}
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
                                        workspaceId={currentWorkspace?.workspaceId}
                                        setIsDirty={setIsDirty}
                                        dataBindingNodes={dataBindingNodes}
                                        isProjectArchived={propsisProjectArchived}
                                        creteDynamicAggIntNodes={creteDynamicAggIntNodes}
                                        saveButton={propssaveButton}
                                        openControlPanelClick={openControlPanelClick}
                                        closAggregatorPanel={closAggregatorPanel}
                                        unSelectNode={unSelectAllNodes}
                                    />
                                )}
                                {displayControlPanel()}
                                {openDrawer && (
                                    <WorkspaceDrawer
                                        reactFlowWrapper={reactFlowWrapper}
                                        setClicked={setClicked}
                                        setOpenDrawer={setOpenDrawer}
                                        studyId={studyId}
                                        nodes={nodes}
                                    />
                                )}
                                {searchParams.get(EXPAND) &&
                                    panel &&
                                    !isAggregatorPanelOpen &&
                                    !openIntregtorDrawer && (
                                        <ComputingTaskControlPanelView
                                            isDirty={isDirty}
                                            setIsDirty={setIsDirty}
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
                                            nodes={nodes}
                                            dataBindingNodes={dataBindingNodes}
                                            isProjectArchived={propsisProjectArchived || isPublished}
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
                            />
                        )}
                    </div>
                </div>
            )}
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
