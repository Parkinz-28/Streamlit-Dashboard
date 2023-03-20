import React from "react";
import { makeStyles } from "@mui/styles";
import useWorkspaceManagement from "./useWorkspaceManagement";
import { WorkSpaceCanvas } from "./components";
import { HvLoading } from "@hitachivantara/uikit-react-core";
import { projectStatus } from "../../core/enums";

const useStyles = makeStyles((theme) => ({
	mainWrapper: {
		height: 'calc(100vh - 50px)',
	}
}));

function WorkspaceManagementView(props) {
	const { node, handleNodeSelection, handleStudyChange, handleStageChange, studyId, stage, selectedStudies, currentWorkspace, setCurrentWorkspace, projectloading,
		isWorkSpaceSavedOrNot, setWorkSpaceState, studyFlag, setStudyFlag, searchParams, setSearchParams, currentProjectStatus, initialWorkspaceState } = useWorkspaceManagement(props);// Gets a data to be rendered on UI and UI event handlers
	const classes = useStyles();

	return (
		<>
			{projectloading ? <HvLoading label="Loading" className={classes.loaderContainer} /> :
				<div className={classes.mainWrapper} >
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
						initialWorkspaceState={initialWorkspaceState}
					/>
				</div>
			}
		</>
	);
};

// Prop Type and Default props are must for all the components going to be implemented in Gridstar

WorkspaceManagementView.propTypes = {
}
WorkspaceManagementView.defaultProps = {

}


export default WorkspaceManagementView;