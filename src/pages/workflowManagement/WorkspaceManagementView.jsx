import React, { Fragment, useState } from "react";
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../core/themes/defaultAppStyles";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import useWorkspaceManagement from "./useWorkspaceManagement";
import { WorkSpaceCanvas, ComputingTaskControlPanelView } from "./components";

function WorkspaceManagementView(props) {
	const { initialNodes, node, handleNodeSelection } = useWorkspaceManagement(props);// Gets a data to be rendered on UI and UI event handlers

	const useStyles = makeStyles((theme) => ({
		mainWrapper: {
			height: 'calc(100vh - 50px)',
		}
	}));
	const classes = useStyles();
	const { t } = useTranslation();

	return (
		<div className={classes.mainWrapper}>
			<WorkSpaceCanvas ableLock={false} intialNode={initialNodes} nodeSelection={handleNodeSelection} />
			<ComputingTaskControlPanelView node={node} />
		</div>
	);
};

// Prop Type and Default props are must for all the components going to be implemented in Gridstar

WorkspaceManagementView.propTypes = {
}
WorkspaceManagementView.defaultProps = {

}


export default WorkspaceManagementView;