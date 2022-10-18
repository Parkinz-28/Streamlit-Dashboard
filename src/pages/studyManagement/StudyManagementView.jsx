import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import useStudyManagement from "./useStudyManagement";
import { ReportingTaskView, ComputingTaskView } from './components';
import { ICONS } from "../../assets/icons/icons"
import { Add } from "@hitachivantara/uikit-react-icons";
import { HvTypography, HvButton, HvLoading } from "@hitachivantara/uikit-react-core";
//import StudyDetailsView from "./StudyDetailsView";
import StudiesView from "./components/studies/StudiesView"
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
	const { data, loading } = useStudyManagement();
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
					>
						{" "}
						{t('NewItemLabel')}{" "}
					</HvButton>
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