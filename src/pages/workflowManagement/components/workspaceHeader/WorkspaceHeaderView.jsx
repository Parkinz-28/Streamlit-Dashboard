import { HvButton, HvDropdown, HvMultiButton, HvContainer } from "@hitachivantara/uikit-react-core";
import { CompletedStep } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import useWorkspaceHeader from "./useWorkspaceHeader";
import { useTranslation } from 'react-i18next';

const useStyles = makeStyles((theme) => ({
  appBorder: {
    borderTop: `2px solid ${theme.hv.palette.atmosphere.atmo2}`,
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
    height: 55,
    display: "flex",
    alignItems: "center",
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    maxWidth: "100%"
  },
  noBoxShadow: {
    boxShadow: "none",
  },
  studyTabStyle: {
    "& button.HvMultiButton-button": {
      maxWidth: "100px"
    },
    "& button.HvMultiButton-button.HvMultiButton-selected": {
      border: `1px solid ${theme.hv.palette.atmosphere.atmo2}`
    }
  },
  loaderContainer: {
    display: "flex",
    justifyContent: "center",
    left: "50%",
    textAlign: "center",
    position: "absolute",
  },
  dropHeader: {
    border: "0 !important",
    minWidth: 160,
    "& :hover": {
      border: 0
    },
    "& .HvBaseDropdown-selection": {
      "& .HvTypography-normalText": {
        fontSize: 18,
        lineHeight: 21
      },
    }
  },
  dropRootList: {
    minWidth: 140
  },
  labelSelected: {
    fontSize: 18
  },
  workspaceDetailsLeft: {
    display: "flex",
    alignItems: "center"
  },
  multiButtonRoot: {
    marginLeft: 15
  },
  multiButtonClass: {
    padding: "0 15px !important"
  },
  workspaceSave: {
    marginLeft: "auto"
  }
}));

const WorkspaceHeaderView = (props) => {
  const classes = useStyles();
  const { stages, handleStudyTabsChange, handleStageChange, saveButton, setSaveButton, selectedStudyData, studyShortName } = useWorkspaceHeader(props);
  const { t } = useTranslation();
  return (
    <>
      <HvContainer
        className={classes.appBorder}>
        <div className={classes.workspaceDetailsLeft}>
          <HvDropdown values={stages} classes={{
            dropdownHeader: classes.dropHeader,
            rootList: classes.dropRootList,
            label: classes.labelSelected,
          }} onChange={handleStageChange} />

          <HvMultiButton id="tabs-main" className={classes.studyTabStyle} classes={{
            button: classes.multiButtonClass,
            root: classes.multiButtonRoot
          }}>
            {selectedStudyData?.map((data, index) => (
              <HvButton key={index} id={index} className={classes.studyTabStyle} selected={studyShortName.toUpperCase() === data.short_name} onClick={(e) => handleStudyTabsChange(e, data, index)}>{data?.short_name}</HvButton>
            ))}
          </HvMultiButton>
        </div>
        {!props.isProjectArchived && <div className={classes.workspaceSave}>
          <HvButton startIcon={<CompletedStep color={'atmo1'} />} disabled={props.saveButton} onClick={props.handleSaveClick}>{t('Save')}</HvButton>
        </div>}
      </HvContainer>
    </>
  )
};
export default WorkspaceHeaderView; 