	import React from "react";
	import { makeStyles } from "@mui/styles";
	import { HvTypography, HvButton } from "@hitachivantara/uikit-react-core";
	import { useTranslation } from 'react-i18next';
	import useStudyManagement from "./useStudyManagement";
	import { ReportingTaskView, ComputingTaskView } from './components';
	import { Add } from "@hitachivantara/uikit-react-icons";
	import { ICONS } from "../../assets/icons/icons"
	import { useQuery } from "@apollo/client";
	import { GET_ALL_STUDY } from "../../core/services/dataService/studyManagement/queries";
	import apolloClient from "../../core/services/dataService/graphQLClient";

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
		},
		textPadding: {
			paddingBottom: "1%",
		},
	}));


	function StudyManagementView() {
		const classes = useStyles();
		const { t } = useTranslation();
		const { } = useStudyManagement();
		const data = useQuery(GET_ALL_STUDY, {

			client: apolloClient,
		
			fetchPolicy: "no-cache",
		
		
		  });
		return (

			<div className={classes.content}>
				<img src={ICONS.NOSTUDIESIMAGE} alt={`${t('NoStudiesAvailable')}`} />
				<HvTypography variant="disabledText" className={classes.textPadding}>
					{t('NoStudy')}
				</HvTypography>
				<HvButton
					startIcon={<Add />}
					category="secondary"
				>
					{" "}
					{t('NewItem')}{" "}
				</HvButton>
			</div>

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