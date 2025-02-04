import React from 'react'
import {
    HvContainer,
    HvTypography,
    HvButton,
    theme
} from "@hitachivantara/uikit-react-core";
import Breadcrumbs from '@mui/material/Breadcrumbs';
import {
    Forwards,
    Home
} from "@hitachivantara/uikit-react-icons";
import { useDispatch } from "react-redux";
import ROUTECONSTANT from "@core/routeConstants";
//import { onHomeClicked } from "@pages/workflowManagement/workspaceManagementSlice";
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from "react-i18next";
import { css } from '@emotion/css';
import { useNavigate } from 'react-router-dom';

function TemplateHeader() {
    const dispatch = useDispatch();
    const styles = {
        appBorder: css({
            boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
            alignItems: "center",
            backgroundColor: theme.colors.atmo1,
            maxWidth: "100%",
            padding: "16px",
            position: "relative",
            zIndex: "1"
        }),
        headerBarContent: css({
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            "& .MuiBreadcrumbs-separator": {
                marginLeft: "0px"
            },
        }),
        homeButton: css({
            padding: "0px",
            minWidth: "0px",
            "& .HvButton-startIcon": {
                marginLeft: "0px"
            }
        }),
        displayProjectName: css({
            fontSize: "20px",
            fontWeight: 400,
            lineHeight: "30px",
            color: theme.colors.secondary,
            display: "flex",
            alignItems: "center",
        }),
        shortName: css({
            color: theme.colors.secondary,
            width: "auto",
            fontWeight: 400,
            lineHeight: '30px',
            fontSize: "20px",
            letterSpacing: 0.36
        }),
    }

    const classes = styles;
    const { t } = useTranslation();
    const Navigate = useNavigate();

    const redirectToAllProject = () => {
      Navigate(`/${ROUTECONSTANT.PROJECT}`);
      //dispatch(onHomeClicked(true));
    };


    return (
        <HvContainer className={classes.appBorder} disableGutters={true}>
            <div id="header-bar" className={classes.headerBarContent}>
                <Breadcrumbs separator={<Forwards />} fontSize="small" aria-label="breadcrumb">
                    <HvButton className={classes.homeButton} onClick={() => redirectToAllProject()} variant="secondaryGhost" startIcon={<Home />} />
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
                            {t("Global.TemplateMangement")}
                            </HvTypography>
                        </HvTypography>
                    </div>
                </Breadcrumbs>
            </div>
        </HvContainer>
    )
}

export default TemplateHeader