import { Add, Close, Info } from "@hitachivantara/uikit-react-icons"
import { HvLabel, HvPanel, HvInput, HvAccordion, HvListContainer, HvListItem, HvButton, HvLoading, HvTypography, HvContainer, HvTooltip } from "@hitachivantara/uikit-react-core"
import { defaultAppStyles } from "../../../../core/themes/defaultAppStyles";
import { makeStyles } from "@mui/styles";
import { ICONS } from "../../../../assets/icons/icons";
import useWorkSpaceDrawer from "./useWorkSpaceDrawer";
import { useTranslation } from 'react-i18next';

const useStyles = makeStyles((theme) => ({
  headerStyle: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "10px"
  },
  headerContent: {
    display: "flex",
    alignItems: "center",
  },
  listPostion: {
    "& .HvListItem-gutters": {
      padding: 0
    }
  },
  accodionStyle: {
    marginTop: "10px",
    "& .HvAccordion-label": {
      flexDirection: 'row-reverse',
      justifyContent: "space-between"
    }
  },
  listStyle: {
    fontWeight: 'bold',
  },
  loaderContainer: {
    display: "flex",
    justifyContent: "center",
    top: "50%",
    left: "45%",
    textAlign: "center",
    position: "absolute",
    backgroundColor: theme.hv.palette.atmosphere.atmo1
  },
  closeBtnStyle: {
    "& .HvIconBase-s": {
      "&:hover": {
        backgroundColor: theme.hv.palette.atmosphere.atmo3
      }
    },
    "& .HvButton-root": {
      padding: 0,
    },
    "& .HvButton-startIcon": {
      marginLeft: "20px",
      marginRight: "-20px",
    }
  },
  panelStyle: {
    height: "calc(100vh - 101px)",
    width: "calc(100vh / 2)",
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    "& .HvPanel-root": {
      padding: "12px"
    }
  },
  drawerContent: {
    padding: 0,
    height: "calc(100vh - 210px)",
    overflow: "auto"
  },
  descriptionListStyle: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    lineHeight: "12px",
    height: "20px",
    marginLeft: "36px",
    marginTop: "2px",
    marginBottom: "2px",
    "& .HvListItem-root": {
      height: "20px",
    },
  },
  iconStyle: {
    marginRight: "5px"
  }
}));

const WorkspaceDrawer = (props) => {
  const classes = useStyles();
  const appStyles = defaultAppStyles();
  const { t } = useTranslation();
  const { handleCloseDrawer, resourceData, resourceLoading, onDragStart } = useWorkSpaceDrawer(props);
  ;

  return (
    <aside className={classes.panelStyle}>
      <HvPanel className={classes.panelStyle}>
        {resourceLoading ? <HvLoading label="Loading" className={classes.loaderContainer} /> :
          <>
            <div className={classes.headerStyle}>
              <div className={classes.headerContent}>
                <Add
                  id="plusBtn"
                  iconSize="S"
                />
                <HvTypography variant="xxsTitle">{t('AddTask')}</HvTypography>
              </div>
              <HvTooltip placement="bottom" title={<HvTypography position="bottom">{t("Close")}</HvTypography>}>
                <HvButton startIcon={
                  <Close
                    id="closeBtn"
                    iconSize="S"
                  />} category="semantic" className={classes.closeBtnStyle} onClick={handleCloseDrawer} />
              </HvTooltip>
            </div>
            <HvInput
              className={appStyles.inputDefaultStyle}
              type="search"
              aria-label="Select country"
              placeholder="Search"
            />
            <HvContainer className={classes.drawerContent}>
              {Object.keys(resourceData).length !== 0 && Object.values(resourceData.study_resource_group).map((data, index) => (
                < HvAccordion id={"item1" + [index]} label={data?.name} headingLevel={3} className={classes.accodionStyle} defaultExpanded={true}>
                  <HvListContainer interactive condensed className={classes.listPostion}>
                    {data?.tasks?.length !== 0 ? data?.tasks?.map((insideData) => (
                      <>
                        <HvListItem startAdornment={<img src={ICONS.COMPUTINGTASK} className={classes.iconStyle}></img>} onDragStart={(event) => onDragStart(event, JSON.stringify(insideData))} className={classes.listStyle}>
                          {insideData.task_name ? insideData.task_name : t('NoTaskFound')}
                        </HvListItem>
                        {insideData.description !== "" &&
                          <HvListItem className={classes.descriptionListStyle}>
                            <HvTooltip
                              title={
                                <HvTypography>
                                  {insideData.description}
                                </HvTypography>
                              }
                            >
                              <HvTypography component="div" variant="vizText" className={classes.descriptionStyle}>
                                {insideData.description}
                              </HvTypography>
                            </HvTooltip>
                          </HvListItem>}
                      </>
                    )) :
                      <div className={classes.headerContent} >
                        <Info />
                        <HvLabel>{`${t('NoTaskFound')} ${data?.name}`}</HvLabel>
                      </div>}
                  </HvListContainer>
                </HvAccordion>
              ))}
            </HvContainer>
          </>
        }
      </HvPanel >
    </aside >
  );
};

export default WorkspaceDrawer;
