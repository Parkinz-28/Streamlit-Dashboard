import React from "react"
import { makeStyles } from "@mui/styles";
import { HvButton, HvGrid, HvTypography } from "@hitachivantara/uikit-react-core";
import {IMAGES} from "../../assets/images/images"

const useStyles = makeStyles((theme) => ({
	imageSpecs:{width:"100%", height:"100vh"},
	topPadding:{paddingTop:"50%"},
	middlePadding:{padding:"10% 0% 5% 0%"},
	loginButton:{width:"80%",height:"5%",backgroundColor:"blue"}
  }));

function LoginPage() {
const pageStyles = useStyles();

	return (
	<>
	<HvGrid container >
		<HvGrid item xs={4} sm={8} md={8} lg={8} xl={8}>
			<img src={IMAGES.LoginImage} alt="Login Page Image" className={pageStyles.imageSpecs}/>
		</HvGrid>
		<HvGrid item xs={4} sm={4} md={4} lg={4} xl={4} textAlign="center">
			<HvTypography variant="mTitle" className={pageStyles.topPadding}><strong>Welcome to Gridstar</strong><sup>TM</sup></HvTypography>
			<HvTypography className={pageStyles.middlePadding}>Sign in with</HvTypography>
			<HvButton className={pageStyles.loginButton} category="primary">Azure AD</HvButton>
		</HvGrid>
	</HvGrid>
	</>
	);
};

LoginPage.propTypes = {
}

LoginPage.defaultProps = {
}

export default LoginPage;