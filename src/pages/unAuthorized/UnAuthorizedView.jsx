import React, { Fragment } from "react";
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../core/themes/defaultAppStyles";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({

}));


function UnAuthorizedView({ projectName, projectType }) {
	return (
		<Fragment>
			401 Unauthorized Page!!
		</Fragment>
	)

	

};

/**
 * Prop Type and Default props are must for all the components going to be implemented in Gridstar
 * @Param 
 **/

 UnAuthorizedView.propTypes = {

}

UnAuthorizedView.defaultProps = {

}

export default UnAuthorizedView;