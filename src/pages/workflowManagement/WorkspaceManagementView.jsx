import React from "react";
import { makeStyles } from "@mui/styles";
import useWorkspaceManagement from "./useWorkspaceManagement";
import { WorkSpaceCanvas } from "./components";
import { HvLoading } from "@hitachivantara/uikit-react-core";
import { projectStatus } from "../../core/enums";
import { useAppInsightsContext } from '@microsoft/applicationinsights-react-js';
import { COMPONENT_NAME, GRIDSTAR_APP_INSIGHTS } from '../../core/constants.js';
const useStyles = makeStyles((theme) => ({
  mainWrapper: {
    height: "calc(100vh - 50px)",
  },
  loaderContainerPostion: {
    position: "fixed",
    top: "50%",
    left: "50%",
  },
}));

function WorkspaceManagementView(props) {
  const appInsights = useAppInsightsContext();
  const metricData = {
      average: 10,
      name: GRIDSTAR_APP_INSIGHTS,
      sampleCount: 1
    };
  const additionalProperties = { COMPONENT_NAME : 'WorkspaceManagementView' };
  appInsights.trackMetric(metricData, additionalProperties);

  const {
    node,
    handleNodeSelection,
    handleStudyChange,
    handleStageChange,
    studyId,
    stage,
    selectedStudies,
    currentWorkspace,
    setCurrentWorkspace,
    projectloading,
    isPublished,
    setIsPublished,
    isWorkSpaceSavedOrNot,
    setWorkSpaceState,
    studyFlag,
    setStudyFlag,
    searchParams,
    setSearchParams,
    currentProjectStatus,
    initialWorkspaceState,
    workspaceloading,
    validProjectIDs,
    projectId,
  } = useWorkspaceManagement(props); // Gets a data to be rendered on UI and UI event handlers
  const classes = useStyles();

  return (
    <>
      {projectloading || workspaceloading ? (
        <HvLoading className={classes.loaderContainerPostion} />
      ) : (
        <div className={classes.mainWrapper}>
          <WorkSpaceCanvas
            ableLock={false}
            setStudyId={handleStudyChange}
            setStage={handleStageChange}
            studyId={studyId}
            stage={stage}
            selectedNode={node}
            selectedStudies={selectedStudies}
            currentWorkspace={currentWorkspace}
            setCurrentWorkspace={setCurrentWorkspace}
            nodeSelection={handleNodeSelection}
            saveButton={isWorkSpaceSavedOrNot}
            setSaveButton={setWorkSpaceState}
            studyFlag={studyFlag}
            setStudyFlag={setStudyFlag}
            searchParams={searchParams}
            setSearchParams={setSearchParams}
            isProjectArchived={currentProjectStatus === projectStatus.ARCHIVED}
            isPublished={isPublished}
            initialWorkspaceState={initialWorkspaceState}
            setIsPublished={setIsPublished}
            validProjectIDs={validProjectIDs}
            projectId={projectId}
            stage={stage}
          />
        </div>
      )}
    </>
  );
}

// Prop Type and Default props are must for all the components going to be implemented in Gridstar

WorkspaceManagementView.propTypes = {};
WorkspaceManagementView.defaultProps = {};

export default WorkspaceManagementView;