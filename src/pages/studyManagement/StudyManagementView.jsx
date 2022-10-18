import React from "react";
import { makeStyles } from "@mui/styles";
<<<<<<< HEAD
import { HvTypography, HvButton, HvSnackbar } from "@hitachivantara/uikit-react-core";
=======
>>>>>>> 24b389adf4e2b6862f17c7417c87a1b33ec4069c
import { useTranslation } from 'react-i18next';
import useStudyManagement from "./useStudyManagement";
import { ICONS } from "../../assets/icons/icons"
<<<<<<< HEAD
import { CreateEditStudyView } from "./components";


=======
import { Add } from "@hitachivantara/uikit-react-icons";
import { HvTypography, HvButton, HvLoading } from "@hitachivantara/uikit-react-core";
//import StudyDetailsView from "./StudyDetailsView";
import StudiesView from "./components/studies/StudiesView"
>>>>>>> 24b389adf4e2b6862f17c7417c87a1b33ec4069c
const useStyles = makeStyles((theme) => ({
	sampleComponentStyle: {
		fontWeight: "bold",
		width: 100,
		height: 20,
		textAlign: "center"
	},
	content: {
		backgroundColor: theme.hv.palette.atmosphere.atmo1,
		textAlign: "center",
		padding: "16% 0% ",
		height: "95vh",
		overflow: "hidden"
	}
}));

function StudyManagementView() {
	const classes = useStyles();
	const { t } = useTranslation();
	const { loading, error, data,
		handleCreateStudyDialog,
		openDialog, openSnack, setOpenSnack,
		variant, setVariant, snackMessage,
		setSnackMessage, handleSnackClose } = useStudyManagement();
	return (
		<>
			{!loading ? data?.study?.length >= 0 ?
				<StudiesView study={data?.study} />
				: <div className={classes.content}>
					<img src={ICONS.NOSTUDIESIMAGE} alt={`${t('NoStudiesAvailable')}`} />
					<HvTypography variant="disabledText" className={classes.textPadding}>
						{t('NoStudy')}
					</HvTypography>
					<HvButton
						startIcon={<Add />}
						category="secondary"
						onClick={() => { handleCreateStudyDialog(true) }}
					>
						{" "}
						{t('NewItemLabel')}{" "}
					</HvButton>
					{openDialog && <CreateEditStudyView handleCreateStudyDialog={handleCreateStudyDialog} openDialog={openDialog} />}
					<HvSnackbar transitionDuration={300} autoHideDuration={3000} open={openSnack} onClose={handleSnackClose} offset={0} variant={variant} showIcon label={snackMessage} />
				</div> : <HvLoading className={classes.content} />}
		</>
	)
};
/**
 * Prop Type and Default props are must for all the components going to be implemented in Gridstar
 * @Param 
 **/

StudyManagementView.propTypes = {

}
StudyManagementView.defaultProps = {

}
export default StudyManagementView;