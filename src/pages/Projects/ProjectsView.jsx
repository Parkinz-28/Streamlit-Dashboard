import React, { Fragment } from "react";
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../core/themes/defaultAppStyles";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { HvButton } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import useProjects from "./projectsController";
import {projectStatus} from "../../core/enums"; 
import * as contants from "../../core/constants";

//Only UI layout and styling code will be implemeneted here

const useStyles = makeStyles((theme) => ({
	sampleComponentStyle: {
		fontWeight: "bold",
		width: 100,
		height: 20,
		textAlign: "center"
	}
}));


function ProjectsView({projectName , projectType}) {
	
	const { onClickPlus, onClickMinus, value, message } = useProjects(); // Gets a data to be rendered on UI and UI event handlers

	const classes = useStyles();
	const { t } = useTranslation();
	const appStyles = defaultAppStyles();

	return (
		<Fragment>
			<HvButton className={appStyles.sampleAppButtonStyle} onClick={onClickPlus}>
				{t('SampleLabel')}
			</HvButton>
			
			{projectName + " " + value}

			<HvTypography className={classes.sampleComponentStyle}>{"Status:" + projectStatus.Draft}</HvTypography>
		</Fragment>
	);
};

// Prop Type and Default props are must for all the components going to be implemented in Gridstar

ProjectsView.propTypes = {
	/**
	 * Project's name
	 */
	 projectName: PropTypes.string.isRequired,
	/**
	 * Project's type
	 */
	projectType: PropTypes.string.isRequired,
}

ProjectsView.defaultProps = {
	projectName: "Project",
	projectType: "Draft",
}


export default ProjectsView;