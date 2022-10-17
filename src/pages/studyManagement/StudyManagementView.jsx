import React, { useEffect, useState } from "react";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import useStudyManagement from "./useStudyManagement";
import { ReportingTaskView, ComputingTaskView } from './components';
import { ICONS } from "../../assets/icons/icons"
import { Add } from "@hitachivantara/uikit-react-icons";
import { HvPanel, HvBadge, HvGrid, HvTypography, HvButton, HvLoading } from "@hitachivantara/uikit-react-core";
import ShortNameIconView from "../../components/shortNameIcon/ShortNameIconView";
import PlusIcon from "./components/PlusIcon";
import StudyDetailsView from "./StudyDetailsView";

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
	leftPanelCss: {
		borderRadius: "0px",
		margin: "0.5px",
		minHeight: "500px"
	},
	iconAndText: {
		width: "236px",
		height: "32px",
		borderRadius: "2px",
		margin: "2px",
		padding: "4px",
		'&:hover': {
			background: theme.hv.palette.atmosphere.atmo3,
			cursor: "pointer",
		}
	},
	paper: {
		padding: theme.hvSpacing(1),
		textAlign: "center",
		...theme.hv.typography.normalText,
		color: theme.hv.palette.base.base2,
		display: "flex",
		alignItems: "center",
	},
	studyTextStyle: {
		padding: "4px",
		textOverflow: "ellipsis"
	}
}));

function StudyManagementView() {
	const [selectedId, setSelectedId] = useState(0);
	const classes = useStyles();
	const theme = useTheme();
	const { t } = useTranslation();
	const { data, loading  } = useStudyManagement();
	console.log(data);
	const [selectedStudy, setSelectedStudy] = useState();
	const handleStudy = (study) => {
		setSelectedStudy(study);
		setSelectedId(study.study_id);
	};
	useEffect(() => {
		setSelectedStudy(data?.study[0]);
		setSelectedId(data?.study[0]?.study_id);
	  },[data]);
	let studyData = data?.study ? data?.study?.map((study) => {
		return (
			<HvGrid container spacing={0} style={{ background: study.study_id === selectedId ? theme.hv.bgColor.Accent.acce2h : "" }} className={classes.iconAndText} onClick={() => handleStudy(study)}>
				<HvGrid item xs={2} sm={2} md={2} lg={2} xl={2}>
					<ShortNameIconView iconType="Light" shortTitle={study.short_name ? study.short_name : undefined}></ShortNameIconView>
				</HvGrid>
				<HvGrid item xs={8} sm={8} md={8} lg={8} xl={8}>
					<HvTypography className={classes.studyTextStyle}>{study.name}</HvTypography>
				</HvGrid>
			</HvGrid>)
	}) : null;
	return (
		<>
			{!loading ? data?.study?.length >= 0 ?
				<HvGrid container spacing={0}>
					<HvGrid item xs={4} sm={4} md={3} lg={4} xl={5}>
						<HvPanel className={classes.leftPanelCss}>
							<HvGrid container spacing={0}>
								<HvGrid item xs={4} sm={4} md={10} lg={10} xl={10}>
									<HvTypography className={classes.paper}>{t('Studies')}</HvTypography>
								</HvGrid>
								<HvGrid item xs={4} sm={4} md={1} lg={1} xl={1}>
									<HvBadge icon={<PlusIcon />} />
								</HvGrid>
							</HvGrid>
							{studyData}
						</HvPanel>
					</HvGrid>
					<HvGrid item xs={6} sm={8} md={9} lg={8} xl={7}>
						<StudyDetailsView selectedStudy={selectedStudy}/>
					</HvGrid></HvGrid>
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
				</div>:<HvLoading className={classes.content}/>}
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