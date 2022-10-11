import React, { Fragment } from "react";
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../core/themes/defaultAppStyles";
import { HvButton, HvGrid, HvTypography } from "@hitachivantara/uikit-react-core";
import { ICONS } from "../../assets/icons/icons"
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
	imageSpecs: { width: "100%", height: "100vh" },
	topPadding: { paddingTop: "50%" },
	middlePadding: { padding: "10% 0% 5% 0%" },
	loginButton: { width: "80%", height: "5%", background: "#2064B4" }
}));


function LoginView() {
	const { t } = useTranslation();
	const pageStyles = useStyles();
	return (
		<Fragment>
			<HvGrid container >
				<HvGrid item xs={4} sm={8} md={8} lg={8} xl={8}>
					<img src={ICONS.LOGINPAGEIMAGE} alt={`${t('LandingImage')}`} className={pageStyles.imageSpecs} />
				</HvGrid>
				<HvGrid item xs={4} sm={4} md={4} lg={4} xl={4} textAlign="center">
					<HvTypography variant="mTitle" className={pageStyles.topPadding}><strong>Welcome to Gridstar</strong><sup>TM</sup></HvTypography>
					<HvTypography className={pageStyles.middlePadding}>Sign in with</HvTypography>
					<HvButton className={pageStyles.loginButton} category="primary">{t('AzureAD')}</HvButton>
				</HvGrid>
			</HvGrid>
		</Fragment>
	)


};

/**
 * Prop Type and Default props are must for all the components going to be implemented in Gridstar
 * @Param 
 **/

LoginView.propTypes = {

}

LoginView.defaultProps = {

}

export default LoginView;