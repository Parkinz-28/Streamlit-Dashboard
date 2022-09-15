import React, { Fragment } from "react";
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../core/themes/defaultAppStyles";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { HvButton } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";

//Rendering code goes here

const useStyles = makeStyles((theme) => ({
	sampleComponentStyle: {
		fontWeight: "bold",
		width: 100,
		height: 20,
		textAlign: "center"
	}
}));


function Projects({projectName , projectType}) {
	const classes = useStyles();
	const { t } = useTranslation();
	const appStyles = defaultAppStyles();
	return (
		<Fragment>
			<HvButton className={appStyles.sampleAppButtonStyle}>
				{t('SampleLabel')}

				
			</HvButton>
			{projectName}
			<HvTypography className={classes.sampleComponentStyle}>Projects</HvTypography>
		</Fragment>
	);
};

// Prop Type and Default props are must for all the components going to be implemented in Gridstar

Projects.propTypes = {
	/**
	 * Project's name
	 */
	 projectName: PropTypes.string.isRequired,
	/**
	 * Project's type
	 */
	projectType: PropTypes.string.isRequired,
}

Projects.defaultProps = {
	projectType: "Draft",
}

export default Projects;