import React, { Fragment } from "react";
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../core/themes/defaultAppStyles";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { HvButton } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import useProjectManagement from "./useProjectManagement";
import {projectStatus} from "../../core/enums"; 
import * as contants from "../../core/constants";
import { ICONS } from "./../../assets/icons/icons";

//Only UI layout and styling code will be implemeneted here

const useStyles = makeStyles((theme) => ({
	sampleComponentStyle: {
		fontWeight: "bold",
		width: 100,
		height: 20,
		textAlign: "center"
	}
}));


function ProjectManagementView({projectName , projectType}) {
	
	const { } = useProjectManagement(); // Gets a data to be rendered on UI and UI event handlers

	return (
		<Fragment>
			Project management
		</Fragment>
	);
};

// Prop Type and Default props are must for all the components going to be implemented in Gridstar

ProjectManagementView.propTypes = {
	/**
	 * Project's name
	 */
	 projectName: PropTypes.string.isRequired,
	/**
	 * Project's type
	 */
	projectType: PropTypes.string.isRequired,
}

ProjectManagementView.defaultProps = {
	projectName: "Project",
	projectType: "Draft",
}


export default ProjectManagementView;