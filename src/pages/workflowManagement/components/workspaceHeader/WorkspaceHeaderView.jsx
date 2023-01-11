import { HvHeader, HvLoading, HvButton, HvDropdown, HvGrid, HvMultiButton } from "@hitachivantara/uikit-react-core";
import { CompletedStep, CheckboxCheck } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import useWorkspaceHeader from "./useWorkspaceHeader";

const useStyles = makeStyles((theme) => ({
  appBorder: {
    borderTop: `2px solid ${theme.hv.palette.atmosphere.atmo2}`,
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
    "& .HvHeader-header": {
      padding: "0px 10px"
    }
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
}));

const WorkspaceHeaderView = () => {
  const classes = useStyles();
  const { stage, selection, handleStudyTabsChange, slectedStudies, studyLoading } = useWorkspaceHeader();
  return (
    <>
      {!studyLoading ?
        <HvHeader
          position="absolute"
          className={classes.appBorder}
          classes={{
            header: classes.noBoxShadow,
          }}>
          <HvGrid container spacing={1}>
            <HvGrid container item xs={11} spacing={1}>
              <HvGrid item xs={2}>
                <HvDropdown
                  values={stage}
                />
              </HvGrid>
              <HvGrid item xs={10} className={classes.studyStyle}>
                <HvMultiButton id="tabs-main" className={classes.studyTabStyle}>
                  {slectedStudies?.study?.map((data, index) => (
                    <HvButton id={index} className={classes.studyTabStyle} selected={selection === index} onClick={(e) => handleStudyTabsChange(e, index)}>{data?.short_name}</HvButton>
                  ))}
                </HvMultiButton>
              </HvGrid>
            </HvGrid>
            <HvGrid item xs={1} className={classes.saveBtnStyle}>
              <HvButton startIcon={<CompletedStep color={'atmo1'} />}>Save</HvButton>
            </HvGrid>
          </HvGrid>
        </HvHeader>
        : <HvLoading className={classes.loaderContainer} />
      }
    </>
  )
};
export default WorkspaceHeaderView; 