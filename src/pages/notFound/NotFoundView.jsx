import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import { ICONS } from "../../assets/icons/icons";
import {useIsAuthenticated} from "@azure/msal-react"

import {
	HvContainer,
	HvGrid,
	HvTypography,
  } from "@hitachivantara/uikit-react-core";

const useStyles = makeStyles((theme) => ({
	wrapper: { 
		height: 'calc(50vh - 22px)',
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'flex-end',
	},
	gridStarLogo: {
		marginLeft: '200px'
	},
	notFoundWrapper: {
		height: 'calc(50vh - 22px)',
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'flex-start',
		paddingTop: '20px'
	},
	notFoundContent: {
		width: '375px'
	},
	notFoundContentInner: {
		width: '325px'
	},
	mainText: {
		margin: "10px 0 0 20px",
		fontSize: "60px"
	}
}));


function NotFoundView() {
	const style = useStyles();
	const { t } = useTranslation();
	const isAuthenticated = useIsAuthenticated();

	return (
		<HvContainer>
			<HvGrid item className={style.wrapper}>
				<img className={style.gridStarLogo} height={'25%'} src={ICONS.LOGO} alt=''/>
				<HvTypography variant="5xlTitle" className={style.mainText}>{t('LogoLabel')}</HvTypography>
			</HvGrid>
			<HvGrid container spacing={2} item className={style.notFoundWrapper}>
				<HvGrid item>
					<img src={ICONS.NORESULT} alt=''/>
				</HvGrid>
				<HvGrid item className={style.notFoundContent}>
					<HvTypography variant="xlTitle">{t('ERROR404')}</HvTypography>
					<HvTypography className={style.notFoundContentInner} variant="sTitle">{t('ERRORTEXT')} {!isAuthenticated ? <span>{t('ClickHereLabel')} <a href="/">{t('LoginLabel')}</a></span> : '' }</HvTypography>
				</HvGrid>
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