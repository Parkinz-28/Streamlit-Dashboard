import React from 'react';
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from "react-i18next";
import {Controller } from "react-hook-form";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogActions,
  HvDialogContent,
  HvButton
} from "@hitachivantara/uikit-react-core";
import useNewParameter from "./useNewParameter";
import PropTypes from "prop-types";
import { Fail } from "@hitachivantara/uikit-react-icons";
import { HvTextAreaWrapper, HvCheckBoxWrapper, HvButtonWrapper, HvInputWrapper, HvEmptyStateWrapper, HvDropdownWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';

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
    "& .HvBaseDropdown-selection": {
      "& .HvTypography-normalText": {
        fontSize: "12px",
        lineHeight: 2,
      },
    },
  },
  unit_Style: {
    marginLeft:"10px",
    width: "288px",
    marginTop: "30px",
    "& .HvBaseDropdown-selection": {
      "& .HvTypography-normalText": {
        fontSize: "12px",
        lineHeight: 2,
      },
    },
  },

  dropRootList: {
    "& .HvDropdownList-listContainer": {
      padding: 5,
      minHeight: "50px",
      maxHeight: "140px",
      display: "block",
      position: "relative",
      overflowY: "scroll",
    },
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
      fontSize: "12px"
    } , "& .HvEmptyState-root ":{
        justifyContent: "flex-start",
        marginTop: "-20px"
    }},
    hasErrorDescStyle: {
      justifyContent: "flex-start",
      "& .HvEmptyState-messageContainer": {
        color: theme.hv.palette.accent.acce3,
        fontSize: "12px"
      } , "& .HvEmptyState-root ":{
          justifyContent: "flex-start",
          marginTop: "-20px"
      }}
  
}));
const NewParameterView = (props) => {
  const classes = useStyles();
  const theme = useTheme();
  const { t } = useTranslation();
  const dropdownValues = props.dataType?.data?.DataType;
  const dropdownValuesForUnit = props.dataType?.data?.UnitParameterList[0]?.unit;
  const {
    dataType, 
    unit, 
    parseStatus,
    parseStatusMessage,
    onSubmit,
    updateName,
    updateDescription,
    handleDataTypeChange,
    handleUnitChanges,
    formErrors,
    handleSubmit,
    control,
    setValue,
    isVectorCheck,
    onCheckClick,
    setDataType
  } = useNewParameter(props);
  
  const flag = dataType === t("String") ? true :false;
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
      
      <form onSubmit={handleSubmit(onSubmit)} mode="onBlur" >
      <HvDialogContent className={classes.themeContainer}>
      <Controller
            name="name"
            control={control}
            render={({ field: { name } }) => (
                <HvInputWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
                  name={name}
                  className={classes.name_Style}
                  value={props.name }
                  type="text"
                  label={t("Name")}
                  onChange={(event) => updateName(event)}
                  inputProps={{ autoComplete: "off" }}
                  placeholder={t("EnterParaName")}
                  status={parseStatus(name)}
                  statusMessage={parseStatusMessage(name)}
                  onBlur={(evt, value) =>
                  setValue(name, value, { shouldValidate: true })
                }
                />
            )}
          />  <div >{ formErrors?.name?.message ?
             <HvEmptyStateWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility}
              className={classes.hasErrorStyle}
             message={formErrors?.name?.message}
              icon={<Fail  color={theme.hv.palette.accent.acce3}  />}
            /> : ""} </div>
     
     <Controller
            name="description"
            control={control}
            render={({ field: { name } }) => (
                <HvTextAreaWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
                  name={name}
                  className={classes.desc_Style}
                  value={props.description}
                  onChange={(event) => updateDescription(event)}
                  type="text"
                  label={t("Description")}
                  placeholder={t("EnterDescription")}
                  status={parseStatus(name)}
                  statusMessage={parseStatusMessage(name)}
                  onBlur={(e) => {
                  setValue(name, e.target.value, {
                    shouldValidate: true,
                    shouldDirty: true
                  })
                }}
                />
            )}
          />  <div >{ formErrors?.description?.message ?
             <HvEmptyStateWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility}
              className={classes.hasErrorDescStyle}
             message={formErrors?.description?.message}
              icon={<Fail color={theme.hv.palette.accent.acce3}  />}
            /> : ""} </div>
       <div 
       className={classes.dropdownContainer}>
        <Controller
            name="dataType"
            control={control}
            render={({ field: { name } }) => (
              <HvDropdownWrapper {...AccessData.inputPanelAccess} 
                maxHeight={200}
                name={name}
                values={dropdownValues?.map((item) => {
                  return {
                    label: item.data_type.charAt(0).toUpperCase() + item.data_type.slice(1),
                    selected: item.data_type.charAt(0).toUpperCase() + item.data_type.slice(1) === dataType,
                  };
                })}
                status={parseStatus(name)}
                statusMessage={parseStatusMessage(name)}
                onChange={(e, item) => {
                  setValue(name, e?.label, { shouldValidate: true });
                  handleDataTypeChange(e);
                }}
                className={classes.drop_Style}
                label={t("DataType")}
                singleSelectionToggle={false}
              />
            )}
          />
          <Controller
            name="unit"
            control={control}
            render={({ field: { name } }) => (
            <HvDropdownWrapper {...AccessData.inputPanelAccess}
              values={dropdownValuesForUnit?.map((item) => {
                return {
                  label: item,
                  selected: item === unit,
                };
              })}
              className={classes.unit_Style}
              classes={{
                rootList: classes.dropRootList,
              }}
              label={t("Unit")}
              disabled={flag}
              disableClear={true}
              onChange={(e, item) => {
                setValue(name, e?.label, { shouldValidate: true });
                handleUnitChanges(e);
              }}
            />)}
          />
        
        <HvCheckBoxWrapper {...AccessData.inputPanelAccess}
          label = {t("VectorsAllowed")}
          height={148}
          className={classes.vector_Style}
          checked = {isVectorCheck}
          onClick={onCheckClick}    
         />
      </div>
    
  {formErrors?.dataType?.message && (
    <HvEmptyStateWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility}
      className={classes.hasErrorStyle}
      message={formErrors?.dataType?.message}
      icon={<Fail color={theme.hv.palette.accent.acce3} />}
    />
  )}
      </HvDialogContent>
      <HvDialogActions className={classes.action_Style}>
        <HvButton category="ghost" onClick={()=>{props.setOpenNewParaView(false)}}>
          {t("Cancel")}
        </HvButton>
        <HvButtonWrapper {...AccessData.inputPanelAccess}
          type="submit"
          category="primary"
        >
          {t("Create")}
        </HvButtonWrapper>
      </HvDialogActions>
      </form>
    </HvDialog>
  );
};

NewParameterView.propTypes ={
  openNewParaView: PropTypes.bool,
  setOpenNewParaView: PropTypes.func
}

export default React.memo(NewParameterView);