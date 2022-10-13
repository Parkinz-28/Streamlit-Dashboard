import React, { Fragment } from "react";
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../core/themes/defaultAppStyles";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import { ICONS } from "../../assets/icons/icons";

import {
	HvContainer,
	HvGrid,
	HvTypography,
  } from "@hitachivantara/uikit-react-core";

const useStyles = makeStyles((theme) => ({
	wrapper: { 
	padding: "15% 1% 0 1%",
	textAlign: "center",
	justifyContent: "center",
	width: "45%",
	margin: "auto"
	},
	typoWrapper: {
		display: "flex",
		marginTop: "20px"
	},
	iconWrapper: {
		width: "48%",
		display: "flex",
		margin: "auto",
	},
	text: {
		textAlign: "left", 
		marginLeft: "30px", 
		width: "50%"
	},
	mainText: {
		margin: "10px 0 0 20px",
		fontSize: "60px"
	}
}));


function NotFoundView() {
	const style = useStyles();
	const { t } = useTranslation();
	return (
		<HvContainer>
			<HvGrid className={style.wrapper}>
				<div className={style.iconWrapper}>
					<img width='80px' height='80px' src={ICONS.LOGO} alt=''/>
					<HvTypography variant="5xlTitle" className={style.mainText}>{t('LogoLabel')}</HvTypography>
				</div>
				<div className={style.typoWrapper}>
				<img width='110px' height='110px' src={ICONS.NORESULT} alt=''/>
					<div className={style.text}>
						<HvTypography variant="xlTitle">{t('ERROR404')}</HvTypography>
						<HvTypography variant="sTitle">{t('ERRORTEXT')}</HvTypography>
					</div>
				</div>
			</HvGrid>
		</HvContainer>
	)

};

/**
 * Prop Type and Default props are must for all the components going to be implemented in Gridstar
 * @Param 
 **/

NotFoundView.propTypes = {

}

NotFoundView.defaultProps = {

}

export default NotFoundView;