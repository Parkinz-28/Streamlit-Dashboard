import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import useRoleManagement from "./useRoleManagement";
import ShortNameIconView from "../../components/shortNameIcon/ShortNameIconView";
import {
	HvTypography,
	HvBadge,
	HvGrid
} from "@hitachivantara/uikit-react-core";
import { People } from "@hitachivantara/uikit-react-icons";
import { useTheme } from "styled-components";



function RoleManagementView(props) {
	const { selectedStudy, studiesData, handleRole, handleStudy, showStudies, setRoleContent, roleContent, rolesData } = useRoleManagement(props);
	const useStyles = makeStyles((theme) => ({
		container: {
			display: "flex",
			backgroundColor: theme.hv.palette.atmosphere.atmo1,
			height: "calc(100vh - 45px)"
		},
		studiesItems: {
			paddingLeft: "20px",
			height: "calc(100vh - 145px)",
			overflowY: "auto",
			overflowX: "hidden",
			width: "249px",
			"&::-webkit-scrollbar": {
				width: "7px"
			},
			"&::-webkit-scrollbar-thumb": {
				backgroundColor: theme.hv.palette.atmosphere.atmo4,
				borderRadius: "5px",
				"&:hover": {
					backgroundColor: theme.hv.palette.atmosphere.atmo5
				}
			}
		},
		listItems: {
			display: "flex",
			alignItems: "center",
			paddingLeft: "5px"
		},
		navigationItems: {
			marginLeft : "5px",
			borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
		},
		AccessNavigation: {
			borderRight: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
			height: "calc(100vh - 45px)"
		},
		rolesNavigation: {
			minWidth: "220px",
			fontSize: "16px",
			height: "calc(100vh - 85px)",
			overflowY: "auto",
			overflowX: "hidden",
			"&::-webkit-scrollbar": {
				width: "7px"
			},
			"&::-webkit-scrollbar-thumb": {
				backgroundColor: theme.hv.palette.atmosphere.atmo4,
				borderRadius: "5px",
				"&:hover": {
					backgroundColor: theme.hv.palette.atmosphere.atmo5
				}
			}
		},
		roleAssignmentContent: {
			width: "100%"
		},
		textContent: {
			marginTop: "10px"
		},
		sideNavBarTitle: {
			fontWeight: 600,
			padding: "10px 10px 10px 0"
		},
		titleHighlight: {
			fontWeight: 600
		},
		verticalNavigation: {
			justifyContent: "start", width: "230px", borderRight: `1px solid ${theme.hv.palette.support.supp5}`, background: theme.hv.palette.atmosphere.atmo1
		},
		sideNavWrapper: {
			padding: "5px", border: "none", background: theme.hv.palette.atmosphere.atmo1
		},
		rolesWapper: {
			justifyContent: "start", width: "200px", borderRight: `1px solid ${theme.hv.palette.support.supp5}`, background: theme.hv.palette.atmosphere.atmo1
		},
		studyListContainer: {
			fontWeight: 600
		},
		studyItemContainer: {
			background: theme.hv.palette.accent.acce2
		},
		iconAndText: {
			height: "32px",
			width: "210px",
			borderRadius: "2px",
			margin: "2px",
			padding: "4px",
			'&:hover': {
				background: theme.hv.palette.atmosphere.atmo3,
				cursor: "pointer",
			}
		},
		roleText: {
			height: "32px",
			width: "210px",
			borderRadius: "2px",
			margin: "2px",
			padding: "4px",
			'&:hover': {
				background: theme.hv.palette.atmosphere.atmo3,
				cursor: "pointer",
			}
		},
		studyTextStyleWrapper: {
			width: "85%"
		},
		studyTextStyle: {
			padding: "4px",
			marginLeft: "5px"
		},
		paper: {
			padding: theme.hvSpacing(1),
			textAlign: "center",
			...theme.hv.typography.normalText,
			color: theme.hv.palette.base.base2,
			display: "flex",
			alignItems: "center",
			width: "220px",
			cursor: "pointer"
		}
	}));

	const theme = useTheme();
	const classes = useStyles();
	const { t } = useTranslation();

	let studyData = studiesData ? studiesData.map((study) => {
		return (
			<HvGrid container
			style={{ background: study.study_id === selectedStudy?.study_id ? theme.hv.palette.atmosphere.atmo2 : "" }}
				className = {classes.iconAndText}
				 onClick={() => handleRole(study)}>
				<HvGrid >
					<ShortNameIconView selected={study.study_id === selectedStudy?.study_id ? true : false} iconType="Light" shortTitle={study.short_name ? study.short_name : undefined}></ShortNameIconView>
				</HvGrid>
				<HvGrid className={classes.studyTextStyleWrapper}>
					<HvTypography noWrap="true"
					style={{
                        color: study.study_id === selectedStudy?.study_id ? theme.hv.palette.accent.acce2
                            : ""
                    }}
					className = {classes.studyTextStyle}
					>{study.name}</HvTypography>
				</HvGrid>
			</HvGrid>
		)
	}) : null;

	let roleData = rolesData ? rolesData.map((role, index) => {
		return (
			<HvGrid container
				className={`${classes.roleText} ${index === selectedStudy?.study_id ? classes.studyListContainer : ""}`}
				onClick={() => setRoleContent(role)}>
				<HvGrid >
					<HvTypography
						className={`${classes.studyTextStyle} ${index === selectedStudy?.study_id ? classes.studyItemContainer : ""}`}
						>{role.description.split("|")[1]}</HvTypography>
				</HvGrid>
			</HvGrid>)
	}) : null; 

	return (
		<HvGrid className={classes.container}>
			<HvGrid className={classes.navigationItems} >
				<HvGrid className={classes.AccessNavigation} >
					<HvTypography className={classes.sideNavBarTitle} >{t('Access')}</HvTypography>
					<HvGrid className={classes.listItems} >
						<HvGrid >
							<ShortNameIconView iconType="Light" shortTitle="A"></ShortNameIconView>
						</HvGrid>
						<HvTypography
							onClick={() => handleRole("Application")} className={classes.paper}>{t('ApplicationLabel')}</HvTypography>
					</HvGrid>
					<HvGrid className={classes.listItems} >
						<HvGrid >
							<ShortNameIconView iconType="Light" shortTitle="S"></ShortNameIconView>
						</HvGrid>
						<HvTypography onClick={() => { handleStudy("Studies"); }} className={classes.paper}>{t('StudiesLabel')}</HvTypography>
					</HvGrid>
					{showStudies && <HvGrid className={classes.studiesItems} >
						{studyData}
					</HvGrid>}
				</HvGrid>
			</HvGrid>
			<HvGrid className={classes.navigationItems} >
				<HvTypography className={classes.sideNavBarTitle} >{t('Roles')}</HvTypography>
				<HvGrid className={classes.rolesNavigation} >
					<HvGrid>
						{roleData}
					</HvGrid>
				</HvGrid>
			</HvGrid>
			<HvGrid className={classes.roleAssignmentContent}>
				{roleContent && roleContent?.description?.length > 0 &&
					<><HvBadge icon={<People />} /><HvGrid className={classes.textContent}>
						<HvTypography className={classes.titleHighlight}>{roleContent?.description?.split("|")[1]}</HvTypography>
					</HvGrid></>
				}
			</HvGrid>
		</HvGrid>
	);
};

export default RoleManagementView;