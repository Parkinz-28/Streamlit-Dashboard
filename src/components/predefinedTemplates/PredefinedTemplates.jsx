import React from "react";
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
  HvLoading,
  HvRadio,
  HvSimpleGrid,
  HvTooltip,
  HvTypography,
  HvWarningText,
} from "@hitachivantara/uikit-react-core";
import { makeStyles, useTheme } from "@mui/styles";
import { t } from "i18next";
import { ICONS } from "@assets/icons/icons";
import { Delete, Edit , Info } from "@hitachivantara/uikit-react-icons";
import usePredefinedTemplate from "./usePredefinedTemplate";
import SaveTemplatePopup from "@components/saveTemplates/SaveTemplatePopup";
import DeleteConfirmatioView from "@components/appBar/component/DeleteConfirmationModal/DeleteConfirmatioView";
import HvDropDownMenuWrapper from "@core/controls/HvDropDownMenuWrapper";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { PENDING_VISIBILITY, PENDING_PUBLIC, PRIVATE } from "@core/constants";
import useControlPermissionService from "@core/controls/useControlPermissionService";

const PredefinedTemplatesPopup = (props) => {
  const theme = useTheme();
  const {
    selectedTemplate,
    setSelectedTemplate,
    displayTemplateError,
    setDisplayTemplateError,
    defaultClicked,
    setDefaultClicked,
    loadingTemplates,
    enable,
    setEnable,
    onCreateClick,
    onCancelClick,
    showTemplatePopup,
    predefinedTemplates,
    canCancel,
    isProjectArchived,
    uid,
    handleDelete,
    handleClick,
    handleClose,
    onSubmit,
    setEditTemplatePopup,
    editTemplatePopup,
    showData,
    handleToggle,
    setInputChanged,
    setDesChanged,
    setIsPublicChanged,
    previousValueID,
    setPreviousValueID,
    setIsRequestApprove
  } = usePredefinedTemplate();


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
      },
      "& .HvCardHeader-root":{
        padding: 8,
      },
      display :"grid",
      height: "215px",
      alignContent:"space-between",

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
      marginTop:"20px",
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
      marginRight:"4px",
      alignItems:"flex-end"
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
      justifyContent: 'space-between',
      flexGrow: 1,
      marginBottom:"6px"
    },
    privateFlag: {
      position: "absolute",
      padding: "0px 10px",
      right: "8px",
      top: "8px",
      lineHeight: "18px",
      backgroundColor: `${theme.hv.palette.atmosphere.atmo4}`
    },
    publicFlag: {
      position: "absolute",
      padding: "0px 10px",
      right: "8px",
      top: "8px",
      lineHeight: "18px",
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
        top: 108
      },
    },
    root: {
      "& .HvPanel-root": {
      width: "131px"
      },
      deleteButton: {
        color: `${theme.hv.palette.accent.acce3}`,
      },
    },
    partlyCompatible:{
      color:`${theme.hv.palette.accent.acce11}`,
      fontfamily: "Open Sans",
      fontSize: "10px",
      lineHeight: "13.62px",
      fontWeight:"600",
      alignSelf:"flex-end"
    },
    tooltipValue: {
      maxHeight: "250px",
      overflow: "auto",
      width:"390px"
    },
    warningtextStyle: {
      marginTop:"8px",
      backgroundColor:`${theme.hv.palette.semantic.sema20}`,
      padding:"5px 5px",
      display:"flex",
    },
    warningIcon:{
      marginRight:"15px"
    },
    tooltipStyle:{
      right:"200px",
    },
    cardContents:{
      width: "100%",
    }
  }));
  const classes = useStyles();
  const breakPointsArray = [
    { minWidth: 1180, cols: 4, spacing: "md" },
    { minWidth: 980, cols: 3, spacing: "md" },
    { minWidth: 755, cols: 2, spacing: "sm" },
    { minWidth: 600, cols: 1, spacing: "sm" },
  ];
  const nodeDataList = [
    { label: t("Edit"), id: 0, icon: <Edit/> },
    {
      label: t("Delete"), id: 1, icon: <Delete color={["acce3", "acce1"]}/>,
    },
  ];
  const { userRolePermissions } =  useControlPermissionService();
  const { isStandard } = userRolePermissions;
  const isCreator = (status) =>{
    return status === PENDING_PUBLIC || status === PRIVATE
  }

  return (
    <HvDialog
      className={`${canCancel ? classes.closeButton : classes.dialogPopUp}`}
      open={showTemplatePopup && !isProjectArchived}
      onClose={onCancelClick}
      disableBackdropClick
      id= "predefine-template-popup"
    >
      <HvDialogTitle
        className={classes.dialogTitle}
        customIcon={<img alt="" src={ICONS.TEMPLATE}></img>}
      >
        <HvTypography variant="xxsTitle" id="templates">{t("Templates")}</HvTypography>
      </HvDialogTitle>
      <HvDialogContent className={classes.dialogContent}>
        {loadingTemplates ? (
          <HvLoading className={classes.loadingStyle}></HvLoading>
        ) : (
          <HvSimpleGrid
            id="study-templatesList"
            className={classes.container}
            breakpoints={breakPointsArray}
            key={uid}
          >
            {!loadingTemplates && (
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
                        id= "templateSelectionRadioBtn"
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
                <HvCardContent
                  id={"blank-canvas"}
                  className={classes.cardContentStyle}
                >
                  <div
                    id={"blank-canvas-content"}
                    className={classes.contentStyle}
                  >
                    <HvTypography
                      id={"blank-canvas-text"}
                      variant="highlightText"
                    >
                      {t("BlankCanvas")}
                    </HvTypography>
                  </div>
                </HvCardContent>
              </HvCard>
            )}
            {!loadingTemplates &&
              predefinedTemplates &&
              predefinedTemplates?.length > 0 &&
              predefinedTemplates
                .filter((value) => !value?.is_deleted)
                ?.map((value, index) => (
                  <>
                    <HvCard
                      className={classes.cardStyle}
                      bgcolor={theme.hv.palette.atmosphere.atmo2}
                      id={value.template_id}
                      selected={selectedTemplate === value.template_id}
                      key={value.template_id}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelectedTemplate(value.template_id);
                        setDisplayTemplateError(false);
                        setDefaultClicked(null);
                        setPreviousValueID(-1);
                      }}
                    >
                      <HvCardHeader
                        classes={{ title: classes.cardHeaderStyle }}
                        title={
                          <>
                            <div
                              className={`${
                                PENDING_VISIBILITY.includes(value.status)
                                  ? classes.privateFlag
                                  : classes.publicFlag
                              }`}
                            >
                              <HvTypography>
                                {value.status}
                              </HvTypography>
                            </div>
                            <HvRadio
                              id= "template-select"
                              className={classes.radioButtonStyle}
                              checked={selectedTemplate === value.template_id}
                              onChange={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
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
                      <HvCardContent className={classes.cardContents}>
                       
                        <div className={classes.cardContentStyle}>
                          <HvTypography
                          

                            variant="highlightText"
                            className={classes.templateName}
                          >
                             {!value?.is_compatible && (
                          <HvTypography
                            variant="highlightText"
                            className={classes.partlyCompatible}
                          >
                            {t("PartialyCompatible")}
                          </HvTypography>
                        )}
                            {value.template_name}
                          </HvTypography>
                          <div className={classes.infoIcon}>
                            {!value?.is_compatible ? (
                              <HvTooltip
                                placement="right"
                                title={
                                  <div className={classes.tooltipValue}>
                                    <HvTypography>
                                      {value.template_desc}
                                    </HvTypography>
                                    <div className={classes.warningtextStyle}>
                                      <img
                                        alt="warning-icon"
                                        className={classes.warningIcon}
                                        src={ICONS.WARNING}
                                      />
                                      <HvTypography>
                                        {t("CompatibleWarningText")}
                                      </HvTypography>
                                    </div>
                                  </div>
                                }
                              >
                                <img alt="" src={ICONS.INFO}></img>
                              </HvTooltip>
                            ) : (
                              <HvTooltip
                                placement="right"
                                title={
                                  <HvTypography>
                                    {value.template_desc}
                                  </HvTypography>
                                }
                              >
                                <img alt="" src={ICONS.INFO}></img>
                              </HvTooltip>
                            )}
                          </div>
                          {
                            <HvDropDownMenuWrapper {...AccessData.templateMoreOption} accessType={AccessType.visibility}
                              orAccess={(isStandard && isCreator(value?.status))}
                              id={"item-dropDown" + [value?.template_name]}
                              placement="left"
                              classes={{ root: classes.root }}
                              disablePortal={true}
                              expanded={
                                editTemplatePopup === false &&
                                previousValueID === index
                              }
                              dataList={nodeDataList}
                              onClick={(e, item) => {
                                handleClick(e, item, value);
                              }}
                              onToggle={(e) => handleToggle(e, index)}
                            />
                          }
                        </div>
                      </HvCardContent>
                    </HvCard>
                  </>
                ))}
          </HvSimpleGrid>
        )}
      </HvDialogContent>
      {editTemplatePopup && (
        <SaveTemplatePopup
          open={editTemplatePopup}
          onClose={() => handleClose()}
          enable={editTemplatePopup}
          setEnable={setEditTemplatePopup}
          onSubmit={onSubmit}
          name={showData}
          setInputChanged={setInputChanged}
          setDesChanged={setDesChanged}
          setIsPublicChanged={setIsPublicChanged}
          setPreviousValueID={setPreviousValueID}
          setIsRequestApprove={setIsRequestApprove}
        />
      )}
      <DeleteConfirmatioView
        openDeleteConfirmationModal={enable}
        headingMessage={t("ConfirmDelete")}
        message={t("ConfirmDeleteMsg")}
        setOpenDeleteConfirmationModal={setEnable}
        onDelete={handleDelete}
        customIcon={<Info />}
        onClose={handleClose}
        onCancelButtonClick={handleClose}
      />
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
            <HvButton
              id="create-btn-template"
              onClick={onCreateClick}
              disabled={
                !selectedTemplate &&
                !defaultClicked &&
                selectedTemplate === null
              }
            >
              {t("Create")}
            </HvButton>
          </div>
        </div>
      </HvDialogActions>
    </HvDialog>
  );
};

export default React.memo(PredefinedTemplatesPopup);
