import React from 'react';
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from "react-i18next";
import {Controller } from "react-hook-form";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogActions,
  HvButton,
  HvInput,
  HvDropdown,
  HvCheckBox,
  HvTextArea,
  HvDialogContent,
  HvEmptyState
} from "@hitachivantara/uikit-react-core";
import useNewParameter from "./useNewParameter";
import PropTypes from "prop-types";
import { Fail } from "@hitachivantara/uikit-react-icons";
const useStyles = makeStyles((theme) => ({
  dialog_style: {
    "& .HvDialog-paper": {
      minWidth: 800,
      minHeight: 400,
      marginTop: "15px",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
      marginTop: -4,
      marginRight: -4,
    },
    "& .HvTypography-normalText": {
      fontSize: 14,
      lineHeight: "21px",
    },
  },
  title_Style: {
    border: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
  },
  content_Style: {
    padding: "0px 62px 16px 52px" ,
  },
  name_Style: {
    marginTop: "20px",
    marginBottom:"20px",
    "& .HvBaseInput-root":{
      border: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    },
    "& .HvBaseInput-inputBorderContainer":{
      display:"none"
    },
  },
  desc_Style: {
  "& .HvBaseInput-root .HvBaseInput-inputRootMultiline":{
    overflow: "none",
  },
    "& .HvBaseInput-inputBorderContainer":{
      display:"none"
    },"& .HvBaseInput-inputRootMultiline .HvBaseInput-input":{
      minHeight: "90px",
    },
  },
  drop_Style: {
    width: "288px",
    marginTop: "30px",
  },
  unit_Style: {
    marginLeft:"10px",
    width: "288px",
    marginTop: "30px"
  },

  border_Style: {
    border: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    padding: 16,
  },

  action_Style: {
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    padding: 16,
  },
  dropdownContainer: {
    display: "flex",
    justifyContent: "30px",
    marginBottom: "30px"
  },
  checkBox: {
    display: "flex",
    justifyContent: "8px",
    marginTop: "50px"
  },
  vector_Style: {
    marginTop: "52px",
    marginLeft: "10px"
    
  },
  themeContainer: {
   marginLeft:"25px",
   marginRight:"25px"
    
  },
  failIconStyle:{
    color: theme.hv.palette.accent.acce3
  },
  hasErrorStyle: {
    justifyContent: "flex-start",
    marginTop:"-20px",
    "& .HvEmptyState-messageContainer": {
      color: theme.hv.palette.accent.acce3, 
    
    } , "& .HvEmptyState-root ":{
        justifyContent: "flex-start",
        marginTop: "-20px"
    }},
    hasErrorDescStyle: {
      justifyContent: "flex-start",
      "& .HvEmptyState-messageContainer": {
        color: theme.hv.palette.accent.acce3, 
      
      } , "& .HvEmptyState-root ":{
          justifyContent: "flex-start",
          marginTop: "-20px"
      }}
  
}));
const NewParameterView = (props) => {
  const classes = useStyles();
  const theme = useTheme();
  const { t } = useTranslation();
  const {
    description,
    dataType, 
    unit, 
    createNewData,
    handleDataTypeChange,
    isUnitDisabled,
    handleUnitChanges,
    formErrors,
    handleSubmit,
    control,
    isDescriptionError,
    setIsdescriptionError
  } = useNewParameter(props);
  
  return (
    <HvDialog
      className={classes.dialog_style}
      open={props.openNewParaView}
      onClose={()=>{props.setOpenNewParaView(false)}}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      id="New-data-dialog-cross-btn"
    >
       <HvDialogTitle className={classes.title_Style}>
        {t("NewParameter")}
      </HvDialogTitle>
      <HvDialogContent className={classes.themeContainer}>
      <form onSubmit={handleSubmit(createNewData)}>
       
      <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <>
                <HvInput
                  
                  {...field}
                  //value = {name}
                  className={classes.name_Style}
                  type="text"
                  label={t("Name")}
                  placeholder={t("EnterParaName")}
                />
              </>
            )}
          />  <div >{ formErrors?.name?.message ?
             <HvEmptyState
              className={classes.hasErrorStyle}
             message={formErrors?.name?.message}
              icon={<Fail  color={theme.hv.palette.accent.acce3}  />}
            /> : ""} </div>
     
     <Controller
            name="Description"
            control={control}
            render={({ field }) => (
              <>
                <HvTextArea
                   value = {description}
                  {...field}
                  className={classes.desc_Style}
                  onChange={(e) => setIsdescriptionError(true)}
                  type="text"
                  label={t("Description")}
                  placeholder={t("EnterParaName")}
                />
              </>
            )}
          />  <div >{ formErrors?.description?.message && !isDescriptionError ?
             <HvEmptyState
              className={classes.hasErrorDescStyle}
             message={formErrors?.description?.message}
              icon={<Fail color={theme.hv.palette.accent.acce3}  />}
            /> : ""} </div>
       <div 
       className={classes.dropdownContainer}>
        <Controller
            name="dataType"
            control={control}
            render={({ field }) => (
              <HvDropdown
                {...field}
                onChange={(e) => handleDataTypeChange(e.value)}
                value={dataType}
                className={classes.drop_Style}
                label={t("DataType")}
              />
            )}
          />
        <HvDropdown
          onChange={handleUnitChanges}
          value={unit}
          className={classes.unit_Style}
          label={t("Unit")}
          disabled={isUnitDisabled}
        />
        <HvCheckBox
        label = {t("VectorsAllowed")}
        height={148}
        className={classes.vector_Style}
      
         />
      </div>
    
  {formErrors?.dataType?.message && (
    <HvEmptyState
      className={classes.hasErrorStyle}
      message={formErrors?.dataType?.message}
      icon={<Fail color={theme.hv.palette.accent.acce3} />}
    />
  )}
  
      </form>
      </HvDialogContent>
      <HvDialogActions className={classes.action_Style}>
        <HvButton category="ghost" onClick={()=>{props.setOpenNewParaView(false)}}>
          {t("Cancel")}
        </HvButton>
        <HvButton
          id="Create-new-version-btn"
          onClick={() => {
            createNewData()
          }}
        >
          {t("Create")}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};

NewParameterView.propTypes ={
  openNewParaView: PropTypes.bool,
  setOpenNewParaView: PropTypes.func
}

export default React.memo(NewParameterView);