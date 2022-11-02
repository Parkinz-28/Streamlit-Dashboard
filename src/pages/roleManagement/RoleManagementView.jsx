import React from "react";
import { makeStyles } from "@mui/styles";
import useRoleManagement from "./useRoleManagement";
import { HvGrid } from "@hitachivantara/uikit-react-core";

function RoleManagementView() {
	const { } = useRoleManagement();
	const useStyles = makeStyles((theme) => ({
		container: {
			display: "flex",
			backgroundColor: theme.hv.palette.atmosphere.atmo1,
			height: "calc(100vh - 44px)"
		},
	}));
	const classes = useStyles();
	return (
		<HvGrid className={classes.container}></HvGrid>
	);
};


export default RoleManagementView;