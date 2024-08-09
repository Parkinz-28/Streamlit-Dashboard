import React from 'react';
import PropTypes from "prop-types";
import {
  HvBadge,
  HvGrid,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { Archives } from "@hitachivantara/uikit-react-icons";
import StateIconView from "@components/StateIcon/StateIconView";
import { projectStatus } from "@core/enums";

function ProjectStatus(props) {
  const { t } = useTranslation();
  const useStyles = makeStyles((theme) => ({
    commonStyles: {
      display: "flex",
      alignContent: "center",
      borderRadius: "4px",
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
      padding: `${
        props.data?.status.toUpperCase() === projectStatus.Archived.toUpperCase()
          ? "3px 10px 0px 2px"
          : "7.5px 1px"
      }`,
    },
    activeTextStyles: {
      color: theme.hv.palette.accent.acce2,
      marginLeft: "8px",
    },
    completedTextStyles: {
      color: theme.hv.palette.semantic.sema21,
      marginLeft: "8px",
    },
    draftTextStyles: {
      marginLeft: "8px",
    },
    badgeStyles: {
      paddingTop: "1px",
    },
    archiveLabel: {
      marginTop: "8px",
      fontWeight: 700,
    },
  }));
  const containerStyles = useStyles();

  return (
    <>
      { props.data?.status.toUpperCase() === projectStatus.Active.toUpperCase() && (
        <HvGrid className={containerStyles.commonStyles}>
          <HvBadge
            icon={<StateIconView type={t("Active")} />}
            className={containerStyles.badgeStyles}
          />
          <HvTypography
            id={"active_" + [props.data.project_name]}
            className={containerStyles.activeTextStyles}
          >
            {t("Active")}
          </HvTypography>
        </HvGrid>
      )}{props.data.status.toUpperCase() === projectStatus.Archived.toUpperCase() && (
        <HvGrid className={containerStyles.commonStyles} onClick={props.handleGroupsCallBack}>
          <HvBadge icon={<Archives />} />
          <HvTypography
            id={"archived_" + [props.data.project_name]}
            className={containerStyles.archiveLabel}
          >
            {t("ArchivedLabel")}
          </HvTypography>
        </HvGrid>
      )}
    </>
  );
}
ProjectStatus.propTypes = {
  handleGroupsCallBack: PropTypes.func,
  data: PropTypes.shape({
    status: PropTypes.bool
  })
};

export default React.memo(ProjectStatus);
