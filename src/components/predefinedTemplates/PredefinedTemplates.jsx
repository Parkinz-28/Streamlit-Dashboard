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

import { ICONS } from "assets/icons/icons";
import { Info } from "@hitachivantara/uikit-react-icons";
import { GETTEMPLATE } from "core/services/dataService/workSpace/queries";
import {
  createBlankWorkspace,
  loadPredefinedTemplates,
  createTemplateWorkspace,
  resetTemplates,
} from "./store/predefinedTemplatesSlice";

import { v4 as uuidv4 } from 'uuid';

const PredefinedTemplatesPopup = (props) => {
  const theme = useTheme();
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
      padding: "10px 20px",
      borderBottom: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
    },
    cardBackgroundColor: {
      background: theme.hv.palette.atmosphere.atmo4,
    },
    cardStyle: {
      height: "auto",
      width: "100%",
      borderRadius: 4,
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
        padding: "1px 7px 2px 15px",
        marginTop: 10,
        marginBottom: 10,
        marginRight: 5,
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
      alignItems: "center",
      justifyContent: "space-between",
    },
    contentStyle: {
      position: "relative",
      display: "flex",
      flexDirection: "column",
      paddingLeft: 3,
    },
    radioButtonStyle: {
      position: "absolute",
    },
    actionBarContainer: {
      padding: `${displayTemplateError ? "0px" : "20px"} 20px 20px 20px`,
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
      width: 180
    },
    privateFlag: {
      position: "absolute",
      paddingLeft: "4px",
      width: "50px",
      right: "7px",
      backgroundColor: `${theme.hv.palette.atmosphere.atmo4}`
    },
    publicFlag: {
      position: "absolute",
      paddingLeft: "4px",
      width: "50px",
      right: "7px",
      backgroundColor: `${theme.hv.palette.semantic.sema7}`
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
    if (showTemplatePopup && predefinedTemplates.length === 0) {
      setLoadingTemplates(true);
      fetchTemplate(
        {
          variables: {
            studyid: selectedStudyId,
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
              let sortData = res?.data?.fn_get_predefined_templates.sort((a, b) => a.template_name.toLowerCase() > b.template_name.toLowerCase() ? 1 : -1)
              const privateData = sortData?.filter((item) => item.is_public_template == false).map((item) => item)
              const publicData = sortData?.filter((item) => item.is_public_template == true).map((item) => item)
              const result = privateData !== undefined && publicData !== undefined ? publicData.concat(privateData) : privateData === undefined ? publicData : privateData
              dispatch(
                loadPredefinedTemplates(result)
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
    { minWidth: 1090, cols: 3, spacing: "md" },
    { minWidth: 980, cols: 3, spacing: "md" },
    { minWidth: 755, cols: 2, spacing: "sm" },
    { minWidth: 600, cols: 1, spacing: "sm" },
  ];

  return (
    <HvDialog className={classes.dialogPopUp} open={showTemplatePopup}>
      <HvDialogTitle
        className={classes.dialogTitle}
        customIcon={<img alt="" src={ICONS.TEMPLATE}></img>}
      >
        {t("Templates")}
      </HvDialogTitle>
      <HvDialogContent className={classes.dialogContent}>
        {loadingTemplates ? (
          <HvLoading style={{ height: 180, position: "relative" }}></HvLoading>
        ) : (
          <HvSimpleGrid breakpoints={breakPointsArray} key={uid}>
            {!loadingTemplates &&
              predefinedTemplates &&
              predefinedTemplates?.length > 0 &&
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
                <HvCardContent className={classes.cardContentStyle}>
                  <div className={classes.contentStyle}>
                    <HvTypography variant="highlightText">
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
                    }}
                  >
                    <HvCardHeader
                      classes={{ title: classes.cardHeaderStyle }}
                      title={
                        <>
                          <div className={`${value.is_public_template === false ? classes.privateFlag : classes.publicFlag}`}>
                            <HvTypography>
                              {value.is_public_template === false ? t("Private") : t("public")}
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
                      <div style={{ display: 'flex' }}>
                        <HvTooltip title={<HvTypography>{value.template_desc}</HvTypography>}>
                          <img src={ICONS.INFO}></img>
                        </HvTooltip>
                        <HvDropDownMenu dataList={[]} disabled={true}></HvDropDownMenu>
                      </div>
                    </HvCardContent>
                  </HvCard>
                </>
              ))}
            {!loadingTemplates &&
              predefinedTemplates &&
              predefinedTemplates?.length === 0 && (
                <div>t("NoTemplatesFound")</div>
              )}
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
            <HvButton id="create-btn-template" onClick={onCreateClick}>
              {t("Create")}
            </HvButton>
          </div>
        </div>
      </HvDialogActions>
    </HvDialog>
  );
};

export default React.memo(PredefinedTemplatesPopup);
