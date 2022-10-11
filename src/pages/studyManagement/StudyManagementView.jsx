import React from "react";
import { makeStyles } from "@mui/styles";
import { HvTypography, HvButton } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import useStudyManagement from "./useStudyManagement";
import { ReportingTaskView, ComputingTaskView } from './components';
import { Add } from "@hitachivantara/uikit-react-icons";
import {ICONS} from "../../assets/icons/icons"


const useStyles = makeStyles((theme) => ({
	sampleComponentStyle: {
		fontWeight: "bold",
		width: 100,
		height: 20,
		textAlign: "center"
	},
	content: {
		backgroundColor: "white",
		textAlign: "center",
		padding: "16% 0% ",
	  },
	  textPadding: {
		paddingBottom: "1%",
	  },
}));


function StudyManagementView({ projectName, projectType }) {
	const classes = useStyles();
    const { t } = useTranslation();
	const { } = useStudyManagement();
	return (
		<div>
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
			<ReportingTaskView />
			<ComputingTaskView />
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