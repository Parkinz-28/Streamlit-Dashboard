import React, { useState } from "react";
import {
  HvVerticalNavigation,
  HvVerticalNavigationTree
} from "@hitachivantara/uikit-react-core";
import { useQuery } from "@apollo/client";
import { GET_ALL_STUDIES_IN_PROJECT } from "@core/services/dataService/projects/queries";
import { ICONS } from "@assets/icons/icons";
import PropTypes from "prop-types";
import { css } from "@emotion/css";

const styles = {
  navigationWidth: css({
    width: "200px",
  }),
  navigationIcons: css ({
    "& .HvAvatar-status": {
      display: "none",
    },
    "& .HvVerticalNavigationTreeViewItem-labelIcon": {
      maxWidth: "100%"
    },
  }),
};

const NAV_CONFIG = [
  { type: 'templates', label: 'Templates', icon: <img alt={'templates'} src={ICONS.TEMPLATE} /> },
  { type: 'tasks', label: 'Tasks', icon: <img alt={'tasks'} src={ICONS.NOBORDERCOMPUTINGTASK} /> },
  { type: 'aggregators', label: 'Aggregators', icon: <img alt={'aggregators'} src={ICONS.NOBORDERAGGREGATORNODEDISABLED} />, disabled: true },
  { type: 'autoBind', label: 'Auto bind maps', icon: <img alt={'autoBind'} src={ICONS.AUTOBINDDISABLED} />, disabled: true },
];

const StudyNavigation = ({ onChangeMenuOption }) => {

  const [studyDataToDisplay, setStudyDataToDisplay] = useState([]);

  useQuery(GET_ALL_STUDIES_IN_PROJECT, {
    onCompleted: (data) => {
      setStudyDataToDisplay(generateDynamicNavigation(data.study));
    }
  });

  const generateDynamicNavigation = (studies) => {
    return studies.map(study => {
      const studyId = study.study_id;
      return {
        id: studyId,
        label: study.short_name,
        icon: null,
        data: NAV_CONFIG.map(item => ({
          id: `${studyId} - ${item.type}`,
          label: item.label,
          studyId: studyId,
          type: item.type,
          disabled: item.disabled,
          icon: item.icon,
        }))
      };
    });
  };

  return (
    <HvVerticalNavigation className={styles.navigationWidth} useIcons={true}>
      <HvVerticalNavigationTree
        collapsible
        data={studyDataToDisplay}
        className={styles.navigationIcons}
        onChange={(_, data) => onChangeMenuOption({ 
          studyId: data.studyId, 
          type: data.type, 
          shortName: studyDataToDisplay.find(item => item.id === data.studyId)?.label ?? 'Not Found' 
        })}
      />
    </HvVerticalNavigation>
  );
};

StudyNavigation.propTypes = {
  onChangeMenuOption: PropTypes.func, 
};

export default StudyNavigation;
