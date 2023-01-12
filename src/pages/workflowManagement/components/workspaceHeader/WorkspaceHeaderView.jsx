import { HvHeader, HvLoading, HvButton, HvDropdown, HvGrid, HvMultiButton, HvContainer } from "@hitachivantara/uikit-react-core";
import { CompletedStep, CheckboxCheck } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import useWorkspaceHeader from "./useWorkspaceHeader";

const useStyles = makeStyles((theme) => ({
  appBorder: {
    borderTop: `2px solid ${theme.hv.palette.atmosphere.atmo2}`,
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
    "& .HvHeader-header": {
      padding: "0px 10px"
    },
    height: 55,
    display: "flex",
    alignItems: "center",
    backgroundColor: theme.hv.palette.atmosphere.atmo1
  },
  separator: {
    marginRight: "20px",
    marginLeft: "20px",
  },
  noBoxShadow: {
    boxShadow: "none",
  },
  studyStyle: {
    "& .HvMultiButton-root": {
      background: "none",
    },
    "& .HvMultiButton-button": {
      background: '#CCCED0',
      maxWidth: "100px"
    }
  },
  studyTabStyle: {
    "& button.HvMultiButton-button": {
      maxWidth: "100px"
    },
    "& button.HvMultiButton-button.HvMultiButton-selected": {
      border: `1px solid ${theme.hv.palette.atmosphere.atmo2}`
    }
  },
  saveBtnStyle: {
    "& .HvButton-root": {
      minWidth: "95px"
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
  const { stage, selection, handleStudyTabsChange, slectedStudies, studyLoading } = useWorkspaceHeader(props);
  return (
    <>
      {!studyLoading ?
        <HvContainer
          className={classes.appBorder}
          classes={{
            header: classes.noBoxShadow,
          }}>
          <div className={classes.workspaceDetailsLeft}>
            <HvDropdown values={stage} classes={{
              dropdownHeader: classes.dropHeader,
              rootList: classes.dropRootList,
              label: classes.labelSelected
            }} />
            <HvMultiButton id="tabs-main" className={classes.studyTabStyle} classes={{
              button: classes.multiButtonClass,
              root: classes.multiButtonRoot
            }}>
              {slectedStudies?.study?.map((data, index) => (
                <HvButton id={index} className={classes.studyTabStyle} selected={selection === index} onClick={(e) => handleStudyTabsChange(e, data, index)}>{data?.short_name}</HvButton>
              ))}
            </HvMultiButton>
          </div>
          <div className={classes.workspaceSave}>
            <HvButton startIcon={<CompletedStep color={'atmo1'} />}>Save</HvButton>
          </div>
        </HvContainer>
        : <HvLoading className={classes.loaderContainer} />
      }
    </>
  )
};
export default WorkspaceHeaderView; 