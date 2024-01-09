import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLazyQuery } from "@apollo/client";
import {
  HvButton,
  HvCard,
  HvCardContent,
  HvCardHeader,
  HvCardMedia,
  HvDialog,
  HvDialogActions,
  HvDialogContent,
  HvDialogTitle,
  HvDropDownMenu,
  HvLoading,
  HvRadio,
  HvSimpleGrid,
  HvTooltip,
  HvTypography,
  HvWarningText,
} from "@hitachivantara/uikit-react-core";
import { makeStyles, useTheme } from "@mui/styles";
import { t } from "i18next";
import { useParams } from "react-router-dom";

import { ICONS } from "@assets/icons/icons";
import { Info } from "@hitachivantara/uikit-react-icons";
import { GETTEMPLATE } from "@core/services/dataService/workSpace/queries";
import {
  createBlankWorkspace,
  loadPredefinedTemplates,
  createTemplateWorkspace,
  resetTemplates,
} from "./store/predefinedTemplatesSlice";

import { v4 as uuidv4 } from 'uuid';

const PredefinedTemplatesPopup = (props) => {
  const theme = useTheme();
  const { urlProjectId } = useParams();
  const dispatch = useDispatch();
  const [fetchTemplate] = useLazyQuery(GETTEMPLATE, {
    fetchPolicy: "no-cache",
  });
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [displayTemplateError, setDisplayTemplateError] = useState(false);
  const [defaultClicked, setDefaultClicked] = useState(null);
  const showTemplatePopup = useSelector(
    (appStore) => appStore.predefinedTemplatesStore.showTemplatePopup
  );
  const selectedStudyId = useSelector(
    (appStore) => appStore.predefinedTemplatesStore.selectedStudyId
  );
  const predefinedTemplates = useSelector(
    (appStore) => appStore.predefinedTemplatesStore.predefinedTemplates
  );
  const canCancel = useSelector(
    (appStore) => appStore.predefinedTemplatesStore.canCancel
  );
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === 'ARCHIVED');
  const selectedprojectId=useSelector((state)=>state.workspaceStore.selectedProject?.projectId);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  const useStyles = makeStyles((theme) => ({
    dialogPopUp: {
      overflow: "hidden",
      top: 100,
      "& .HvDialog-paper": {
        width: "auto",
        maxHeight: "90%",
        minWidth: "80%",
        borderRadius: 3,
      },
      "& .HvDialog-closeButton": {
        display: "none",
      },
      "& .HvDialog-background": {
        top: 100
      }
    },
    dialogTitle: {
      "& .HvDialogTitle-textWithIcon":{
        marginLeft: 4,
      },
      padding: 16,
      borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    },
    cardBackgroundColor: {
      background: theme.hv.palette.atmosphere.atmo4,
    },
    cardStyle: {
      "& .HvCardContent-content:last-child":{
        padding: "24px 8px 8px 16px",
        height: 80,
      },
      "& .HvCardHeader-root":{
        padding: 8,
      },
      height: "auto",
      width: "100%",
      borderRadius: 2,
      "& .HvCard-semanticContainer": {
        display: "none",
      },
      "&:hover": {
        cursor: "pointer",
      },
    },
    dialogContent: {
      display: "grid",
      overflowY: "auto",
      height: 90,
      "&.HvDialogContent-root": {
        padding: "16px",
      },
    },
    container: {
      gap: 16,
      display: 'grid',
      boxSizing: 'border-box',
      "@media (min-width: 600px)":{
        gridTemplateColumns: 'repeat(1, minmax(0, 1fr))',
      },
      "@media (min-width: 755px)":{
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      },
      "@media (min-width: 980px)":{
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
      },
      "@media (min-width: 1180px)":{
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
      }, 
    },
    createBlankStyle: {
      marginRight: "10px",
      border: `1px solid ${theme.hv.palette.accent.acce2}`,
      borderRadius: 2,
      color: `${theme.hv.palette.accent.acce2}`,
      "&:hover": {
        border: `1px solid ${theme.hv.palette.accent.acce2}`,
        borderRadius: 2,
      },
    },
    templateIconStyle: {
      width: 80,
      transform: "translate(-50%, 10px)",
      top: "50%",
      left: "50%",
      position: "relative",
    },
    cardHeaderStyle: {
      display: "flex",
    },
    cardContentStyle: {
      width: "100%",
      position: "relative",
      display: "flex",
      alignItems: "end",
      justifyContent: "space-between",
    },
    loadingStyle: {
      height: 180, 
      position: "relative"
    },
    infoIcon: {
      display: 'flex', 
      marginLeft:"4px"
    },
    contentStyle: {
      position: "relative",
      display: "flex",
      flexDirection: "column",
      paddingTop: 5,
      marginBottom: 6,
    },
    radioButtonStyle: {
      position: "absolute",
    },
    actionBarContainer: {
      borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
      padding: `${displayTemplateError ? "0px" : "16px"} 16px 16px 16px`,
    },
    footerContainer: {
      width: "100%",
      display: "flex",
      flexDirection: "column",
    },
    actionsContainer: {
      display: "flex",
      justifyContent: "flex-end",
    },
    errorContainer: {
      width: "500px",
    },
    marginRight: {
      marginRight: "10px"
    },
    templateName: {
      wordBreak: "break-word",
      width: 180,
      marginBottom: 6,
    },
    privateFlag: {
      position: "absolute",
      paddingLeft: "4px",
      width: "50px",
      right: "8px",
      backgroundColor: `${theme.hv.palette.atmosphere.atmo4}`
    },
    publicFlag: {
      position: "absolute",
      paddingLeft: "4px",
      width: "50px",
      right: "8px",
      backgroundColor: `${theme.hv.palette.semantic.sema7}`
    },
    closeButton:{
      overflow: "hidden",
      top: 100,
      "& .HvDialog-paper": {
        width: "auto",
        maxHeight: "90%",
        minWidth: "min(1200px,80%)",
        borderRadius: 4,
      },
      "& .HvDialog-closeButton": {
        marginTop: 4,
        marginRight: -4,
        minWidth: "unset",
        top: 12
      },
      "& .HvDialog-background": {
        top: 100
      },
    }
  }));
  const classes = useStyles();
  const uid = uuidv4();

  useEffect(() => {
    return () => {
      setDefaultClicked(null);
    }
  }, [showTemplatePopup])

  useEffect(() => {
    if (showTemplatePopup) {
      setLoadingTemplates(true);
      fetchTemplate(
        {
          variables: {
            studyid: selectedStudyId,
            projectid: urlProjectId
          },
        },
        {
          fetchPolicy: "network-only",
        }
      )
        .then((res) => {
          if (res) {
            setLoadingTemplates(false);
            if (res?.data) {
              dispatch(
                loadPredefinedTemplates(res?.data?.fn_get_predefined_templates)
              );
            }
          }
        })
        .catch((error) => {
          setLoadingTemplates(false);
        });
    }
  }, [showTemplatePopup]);

  const onCreateBlankClick = (event) => {
    dispatch(createBlankWorkspace());
  };

  const onCreateClick = (event) => {
    if (selectedTemplate) {
      dispatch(createTemplateWorkspace(selectedTemplate));
      return;
    }
    else if (defaultClicked === t("BlankCanvas")) {
      onCreateBlankClick();
    }
    else setDisplayTemplateError(true);
  };

  const onCancelClick = () => {
    dispatch(resetTemplates());
    resetStates();
  };

  const resetStates = () => {
    setSelectedTemplate(null);
    setDisplayTemplateError(false);
  };

  const breakPointsArray = [
    { minWidth: 1180, cols: 4, spacing: "md" },
    { minWidth: 980, cols: 3, spacing: "md" },
    { minWidth: 755, cols: 2, spacing: "sm" },
    { minWidth: 600, cols: 1, spacing: "sm" },
  ];

  return (
    <HvDialog className={`${canCancel ? classes.closeButton : classes.dialogPopUp}`} open={showTemplatePopup && !isProjectArchived}
    onClose={onCancelClick} disableBackdropClick
    >
      <HvDialogTitle
        className={classes.dialogTitle}
        customIcon={<img alt="" src={ICONS.TEMPLATE}></img>}
      >
        <HvTypography variant="xxsTitle">{t("Templates")}</HvTypography>
      </HvDialogTitle>
      <HvDialogContent className={classes.dialogContent}>
        {loadingTemplates ? (
          <HvLoading className={classes.loadingStyle}></HvLoading>
        ) : (
          <HvSimpleGrid className={classes.container} breakpoints={breakPointsArray} key={uid}>
            {!loadingTemplates &&
              <HvCard
                className={classes.cardStyle}
                bgcolor={theme.hv.palette.atmosphere.atmo2}
                selected={defaultClicked === t("BlankCanvas")}
                onClick={() => {
                  setDisplayTemplateError(false);
                  setSelectedTemplate(null);
                  setDefaultClicked(t("BlankCanvas"));
                }}
              >
                <HvCardHeader
                  classes={{ title: classes.cardHeaderStyle }}
                  title={
                    <>
                      <HvRadio
                        className={classes.radioButtonStyle}
                        checked={defaultClicked === t("BlankCanvas")}
                        onChange={() => {
                          setDefaultClicked(t("BlankCanvas"));
                          setDisplayTemplateError(false);
                        }}
                      ></HvRadio>
                      <HvCardMedia
                        className={classes.templateIconStyle}
                        component="img"
                        image={ICONS.BLANKTEMPLATE}
                      />
                    </>
                  }
                ></HvCardHeader>
                <HvCardContent id={"blank-canvas"} className={classes.cardContentStyle}>
                  <div id={"blank-canvas-content"} className={classes.contentStyle}>
                    <HvTypography id={"blank-canvas-text"} variant="highlightText">
                      {t("BlankCanvas")}
                    </HvTypography>
                  </div>
                </HvCardContent>
              </HvCard>
            }
            {!loadingTemplates &&
              predefinedTemplates &&
              predefinedTemplates?.length > 0 &&
              predefinedTemplates?.map((value) => (
                <>
                  <HvCard
                    className={classes.cardStyle}
                    bgcolor={theme.hv.palette.atmosphere.atmo2}
                    id={value.template_id}
                    selected={selectedTemplate === value.template_id}
                    key={value.template_id}
                    onClick={() => {
                      setSelectedTemplate(value.template_id);
                      setDisplayTemplateError(false);
                      setDefaultClicked(null)
                    }}
                  >
                    <HvCardHeader
                      classes={{ title: classes.cardHeaderStyle }}
                      title={
                        <>
                          <div className={`${value.is_public_template === false ? classes.privateFlag : classes.publicFlag}`}>
                            <HvTypography>
                              {value.is_public_template === false ? t("Private") : t("Public")}
                            </HvTypography>
                          </div>
                          <HvRadio
                            className={classes.radioButtonStyle}
                            checked={selectedTemplate === value.template_id}
                            onChange={(event, selectedTemplate) => {
                              setSelectedTemplate(value.template_id);
                              setDisplayTemplateError(false);
                            }}
                          ></HvRadio>
                          <HvCardMedia
                            className={classes.templateIconStyle}
                            component="img"
                            image={ICONS.TEMPLATEICON}
                          />
                        </>
                      }
                    ></HvCardHeader>
                    <HvCardContent className={classes.cardContentStyle}>
                      <HvTypography variant="highlightText" className={classes.templateName}>
                        {value.template_name}
                      </HvTypography>
                      <div className={classes.infoIcon}>
                        <HvTooltip title={<HvTypography>{value.template_desc}</HvTypography>}>
                          <img alt="" src={ICONS.INFO}></img>
                        </HvTooltip>
                      </div>
                    </HvCardContent>
                  </HvCard>
                </>
              ))}
          </HvSimpleGrid>
        )}
      </HvDialogContent>
      <HvDialogActions className={classes.actionBarContainer}>
        <div className={classes.footerContainer}>
          <div className={classes.errorContainer}>
            {displayTemplateError && (
              <HvWarningText isVisible={true} disableBorder={true}>
                {t("SelectTemplate")}
              </HvWarningText>
            )}
          </div>
          <div className={classes.actionsContainer}>
            {canCancel && (
              <HvButton
                className={classes.marginRight}
                id="cancel-version-btn"
                category="ghost"
                onClick={onCancelClick}
              >
                {t("Cancel")}
              </HvButton>
            )}
            <HvButton id="create-btn-template" onClick={onCreateClick} disabled={!selectedTemplate && !defaultClicked}>
              {t("Create")}
            </HvButton>
          </div>
        </div>
      </HvDialogActions>
    </HvDialog>
  );
};

export default React.memo(PredefinedTemplatesPopup);
