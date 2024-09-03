import React from 'react'
import {
    HvContainer,
    HvTypography,
    HvButton
} from "@hitachivantara/uikit-react-core";
import Breadcrumbs from '@mui/material/Breadcrumbs';
import {
    Forwards,
    Home
} from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useDispatch } from "react-redux";
import { onHomeClicked } from "@pages/workflowManagement/workspaceManagementSlice";
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from "react-i18next";

function TemplateHeader() {
    const dispatch = useDispatch();
    const useStyles = makeStyles((theme) => ({
        appBorder: {
            boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
            alignItems: "center",
            backgroundColor: theme.hv.palette.atmosphere.atmo1,
            maxWidth: "100%",
            padding: "16px",
            position: "relative",
            zIndex: "1"
        },
        headerBarContent: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            "& .MuiBreadcrumbs-separator": {
                marginLeft: "0px"
            },
        },
        homeButton: {
            padding: "0px",
            minWidth: "0px",
            "& .HvButton-startIcon": {
                marginLeft: "0px"
            }
        },
        displayProjectName: {
            fontSize: "20px",
            fontWeight: 400,
            lineHeight: "30px",
            color: theme.hv.palette.accent.acce1,
            display: "flex",
            alignItems: "center",
        },
        shortName: {
            color: theme.hv.palette.accent.acce1,
            width: "auto",
            fontWeight: 400,
            lineHeight: '30px',
            fontSize: "20px",
            letterSpacing: 0.36
        },
    }))

    const classes = useStyles();
    const { t } = useTranslation();

    const redirectToAllProject = () => {
        dispatch(onHomeClicked(true));
    };


    return (
        <HvContainer className={classes.appBorder} disableGutters={true}>
            <div id="header-bar" className={classes.headerBarContent}>
                <Breadcrumbs separator={<Forwards />} fontSize="small" aria-label="breadcrumb">
                    <HvButton className={classes.homeButton} onClick={() => redirectToAllProject()} variant="ghost" startIcon={<Home />} />
                    <div>
                        <HvTypography
                            className={classes.displayProjectName}
                            variant="highlight"
                            id="project-name"
                        >
                            <img
                                alt=""
                                src={ICONS.TEMPLATEIMAGE}
                                style={{ marginRight: "10px" }}
                            />
                            <HvTypography variant="highlight" id="short-name" className={classes.shortName}>
                            {t("TemplateMangement")}
                            </HvTypography>
                        </HvTypography>
                    </div>
                </Breadcrumbs>
            </div>
        </HvContainer>
    )
}

export default TemplateHeader