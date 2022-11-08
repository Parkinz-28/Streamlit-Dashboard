import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import useRoleManagement from "./useRoleManagement";
import {
	HvTypography,
	HvBadge,
	HvGrid,
	HvAvatar,
	HvListItem,
	HvListContainer
} from "@hitachivantara/uikit-react-core";
import { People } from "@hitachivantara/uikit-react-icons";
import { useTheme } from "styled-components";



function RoleManagementView(props) {
	const { selectedStudy, studiesData, selectedAccess, handleRole, handleStudy, showStudies, setRoleContent, setSelectedAccess, roleContent, rolesData } = useRoleManagement(props);
	const useStyles = makeStyles((theme) => ({
		container: {
			display: "flex",
			backgroundColor: theme.hv.palette.atmosphere.atmo1,
		},
		studiesItems: {
			paddingLeft: "20px",
			height: "calc(100vh - 165px)",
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
			paddingLeft: "5px",
			width: "97%"
		},
		navigationItems: {
			marginLeft : "5px",
			paddingLeft : "5px",
			borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
		},
		AccessNavigation: {
			width: "250px",
			paddingBottom: "10px"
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
		studyTextStyle: {
			padding: "4px",
			marginLeft: "5px"
		},
		listSelected: {
			backgroundColor: theme.hv.palette.accent.acce5
		},
		listSelectedColor: {
			color: theme.hv.palette.accent.acce2
		}
	}));

	const theme = useTheme();
	const classes = useStyles();
	const { t } = useTranslation();

	let studyData = studiesData ? studiesData.map((study) => {
		return (
			<HvListItem
				onClick={() => { handleRole(study); setSelectedAccess(t('StudiesLabel')) }}
				selected={study.study_id === selectedStudy?.study_id}
				className={classes.listItems}
				classes={{
					selected: classes.listSelected
				}}
				startAdornment={<HvAvatar backgroundColor="transparent" size="XS" color={study.study_id === selectedStudy?.study_id ? "acce2" : "acce1"} status={study.study_id === selectedStudy?.study_id ? "acce2" : "acce1"}>
				<HvTypography variant="xxxsTitle" component="h3" className={study.study_id === selectedStudy?.study_id ? classes.listSelectedColor : ''}>{study.short_name ? study.short_name : undefined}</HvTypography>
				</HvAvatar>}>
				<HvTypography noWrap="true" className={`${classes.studyTextStyle} ${classes.titleHighlight} ${study.study_id === selectedStudy?.study_id ? classes.listSelectedColor : ''}`}>
					{study.name}
				</HvTypography>
			</HvListItem>
		)
	}) : null;

	let roleData = rolesData ? rolesData.map((role, index) => {
		return (
			<HvListItem
				onClick={() => setRoleContent(role)}
				className={classes.listItems}
				classes={{
					selected: classes.listSelected
				}}
				selected={role === roleContent}>
					<HvTypography noWrap="true" className={`${classes.studyTextStyle} ${classes.titleHighlight} ${role === roleContent ? classes.listSelectedColor : ''}`}>
						{role.description.split("|")[1]}
					</HvTypography>
				</HvListItem>
		)
	}) : null; 

	return (
		<HvGrid className={classes.container}>
			<HvGrid className={classes.navigationItems}>
				<HvTypography className={classes.sideNavBarTitle} >{t('Access')}</HvTypography>
				<HvListContainer className={classes.AccessNavigation} interactive>
					<HvListItem
						onClick={() => { handleRole("Application"); setSelectedAccess(t('ApplicationLabel')) }}
						className={classes.listItems}
						classes={{
							selected: classes.listSelected
						}}
						startAdornment={<HvAvatar backgroundColor="transparent" size="XS" color={selectedAccess === t('ApplicationLabel') ? "acce2" : "acce1"} status={selectedAccess === t('ApplicationLabel') ? "acce2" : "acce1"}>
						<HvTypography variant="xxxsTitle" component="h3" className={selectedAccess === t('ApplicationLabel') ? classes.listSelectedColor : ''}>A</HvTypography>
						</HvAvatar>}
						selected={selectedAccess === t('ApplicationLabel')}>
						<HvTypography noWrap="true" className={`${classes.studyTextStyle} ${classes.titleHighlight} ${selectedAccess === t('ApplicationLabel') ? classes.listSelectedColor : ''}`}>
							{t('ApplicationLabel')}
						</HvTypography>
					</HvListItem>
					<HvListItem
						onClick={() => { handleStudy("Studies"); setSelectedAccess(t('StudiesLabel')) }} className={classes.listItems}
						classes={{
							selected: classes.listSelected
						}}
						startAdornment={<HvAvatar backgroundColor="transparent" size="XS" color={selectedAccess === t('StudiesLabel') ? "acce2" : "acce1"} status={selectedAccess === t('StudiesLabel') ? "acce2" : "acce1"}>
						<HvTypography variant="xxxsTitle" component="h3" className={selectedAccess === t('StudiesLabel') ? classes.listSelectedColor : ''}>S</HvTypography>
						</HvAvatar>}
						selected={selectedAccess === t('StudiesLabel')}>
						<HvTypography noWrap="true" className={`${classes.studyTextStyle} ${classes.titleHighlight} ${selectedAccess === t('StudiesLabel') ? classes.listSelectedColor : ''}`}>
							{t('StudiesLabel')}
						</HvTypography>
					</HvListItem>
				</HvListContainer>
				{showStudies && 
					<HvListContainer className={classes.studiesItems} interactive>
						{studyData}
					</HvListContainer>						
				}
			</HvGrid>
			<HvGrid className={classes.navigationItems} >
				<HvTypography className={classes.sideNavBarTitle} >{t('Roles')}</HvTypography>
				<HvListContainer className={classes.rolesNavigation} interactive>
					{roleData}
				</HvListContainer>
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