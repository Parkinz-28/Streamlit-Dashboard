import React,{ useState } from "react";
import { makeStyles } from "@mui/styles";
import { HvTypography, HvButton } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import useStudyManagement from "./useStudyManagement";
import { ReportingTaskView, ComputingTaskView } from './components';
import { ICONS } from "../../assets/icons/icons"
import { Edit, People, Add } from "@hitachivantara/uikit-react-icons";
import { HvContainer, HvPanel, HvTag, HvBadge, HvStack} from "@hitachivantara/uikit-react-core";
import ShortNameIconView from "../../components/shortNameIcon/ShortNameIconView";
import PlusIcon from "./components/PlusIcon";
import StudyDescription  from "./StudyDescription";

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
	leftpanleCss: {
		height: "1026px",
		width: "260px",
		margin: '1px 2px 2px 0px',
		padding: '16px 12px 16px 12px',
		display: "flex",
		flexDirection: "column",
		alignItems: "flex-start",
		/* Atmosphere/Atmo 1 */
		background: "#FFFFFF",
		/* Inside auto layout */
		flex: "none",
		alignSelf: "stretch",
	},
	textStyle: {
		textOverflow: "ellipsis",
		margin: '-19px 35px 6px 32px'
	},
	iconAndText: {
		flexDirection: "row",
		alignItems: "center",
		gap: "8px",
		width: "236px",
		height: "32px",
		borderRadius: "2px",
		margin: "2px",
		padding: "4px",
		'&:hover': {
			background: "#E8E8E8",
			cursor: "pointer",
		}
	},
	containerCss:{
		padding:"0px",
		display: "flex"
	} 
}));

function StudyManagementView() {
	const [selectedStudy, setSelectedStudy] = useState(0);
	const classes = useStyles();
	const { t } = useTranslation();
	const ListArray = ['Transient Over-Voltage', 'Insulation Coordination', 'Transient Over-Current', 'ABC', 'ABDER', 'Transient Over-Current', 'ABC', 'ABDER'];
	const { data } = useStudyManagement();
	const handleStudy = (study) => {
		console.log(study);
		setSelectedStudy(study);
	};
	let studyData = data.data?.study?.map((study) => {
		return (
			<HvStack direction="row" className={classes.iconAndText} onClick={() => handleStudy(study)}>
				<ShortNameIconView iconType="Light" shortTitle={study.short_name ? study.short_name : undefined}></ShortNameIconView>
				<HvTypography className={classes.textStyle}>{study.name}</HvTypography>
			</HvStack>)
	});
	return (
		<>
			{data.data?.study?.length >= 0 ?
				<HvContainer className={classes.containerCss}>
					<HvPanel className={classes.leftpanleCss}>
						<HvStack direction="row" >
							<div>{"Studies"}</div>
							<HvBadge icon={<PlusIcon />} />
						</HvStack>
							{studyData}
					</HvPanel>
					<StudyDescription selectedStudy={selectedStudy} />
				</HvContainer>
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
				</div>}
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