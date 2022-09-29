import React, { Fragment } from "react";
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../core/themes/defaultAppStyles";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { HvButton } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import useRoleManagement from "./useRoleManagement";
//Rendering code goes here

const useStyles = makeStyles((theme) => ({
	sampleComponentStyle: {
		fontWeight: "bold",
		width: 100,
		height: 20,
		textAlign: "center"
	}
}));


function RoleManagementView({ projectName, projectType }) {
	const { } = useRoleManagement();
	return (
		<Fragment>
			Role management
		</Fragment>
	);
};

// Prop Type and Default props are must for all the components going to be implemented in Gridstar

RoleManagementView.propTypes = {

}

RoleManagementView.defaultProps = {

}

export default RoleManagementView;