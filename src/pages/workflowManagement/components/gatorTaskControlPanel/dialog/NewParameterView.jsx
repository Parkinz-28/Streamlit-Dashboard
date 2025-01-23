import React from 'react';
import { useTranslation } from "react-i18next";
import {Controller } from "react-hook-form";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogActions,
  HvDialogContent,
  HvButton,
  theme,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import useNewParameter from "./useNewParameter";
import PropTypes from "prop-types";
import { Fail } from "@hitachivantara/uikit-react-icons";
import { HvTextAreaWrapper, HvCheckBoxWrapper, HvButtonWrapper, HvInputWrapper, HvEmptyStateWrapper, HvDropdownWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';
import { css } from '@emotion/css';
import { STRING_CONSTANT } from '@core/constants';

const styles ={
  dialog_style: css({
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
    "& .HvTypography-body": {
      fontSize: 14,
      lineHeight: "21px",
    },
  }),
  content_Style: css({
    padding: "0px 62px 16px 52px" ,
  }),
  name_Style: css({
    marginBottom:"20px",
    "& .HvBaseInput-root":{
      border: `1px solid ${theme.colors.atmo2}`,
    },
    "& .HvBaseInput-inputBorderContainer":{
      display:"none"
    },
  }),
  desc_Style: css({
  "& .HvBaseInput-root .HvBaseInput-inputRootMultiline":{
    overflow: "none",
  },
    "& .HvBaseInput-inputBorderContainer":{
      display:"none"
    },"& .HvBaseInput-inputRootMultiline .HvBaseInput-input":{
      minHeight: "90px",
    },
  }),
  drop_Style: css({
    width: "288px",
    marginTop: "30px",
    "& .HvBaseDropdown-selection": {
      "& .HvTypography-body": {
        fontSize: "12px",
        lineHeight: 2,
      },
    },
  }),
  unit_Style:css( {
    marginLeft:"10px",
    width: "288px",
    marginTop: "30px",
    "& .HvBaseDropdown-selection": {
      "& .HvTypography-body": {
        fontSize: "12px",
        lineHeight: 2,
      },
    },
  }),

  dropRootList: css({
    "& .HvDropdownList-listContainer": {
      padding: 5,
      minHeight: "50px",
      maxHeight: "140px",
      display: "block",
      position: "relative",
      overflowY: "scroll",
      "& .HvListContainer-root":{
        maxHeight: "none"
      }
    },
  }),

  border_Style: css({
    border: `1px solid ${theme.colors.atmo2}`,
    padding: 16,
  }),

  action_Style: css({
    borderTop: `1px solid ${theme.colors.atmo2}`,
    padding: 16,
  }),
  dropdownContainer: css({
    display: "flex",
    justifyContent: "30px",
    marginBottom: "30px"
  }),
  checkBox: css({
    display: "flex",
    justifyContent: "8px",
    marginTop: "50px"
  }),
  vector_Style: css({
    marginTop: "52px",
    marginLeft: "10px"
    
  }),
  themeContainer: css({
   marginLeft:"25px",
   marginRight:"25px"
    
  }),
  failIconStyle: css({
    color: theme.colors.brand
  }),
  hasErrorStyle: css({
    justifyContent: "flex-start",
    marginTop: "-20px",
    "& .HvEmptyState-messageContainer": {
      color: theme.colors.brand,
      fontSize: "12px"
    }, "& .HvEmptyState-root ": {
      justifyContent: "flex-start",
      marginTop: "-20px"
    }
  }),
  hasErrorDescStyle: css({
    justifyContent: "flex-start",
    "& .HvEmptyState-messageContainer": {
      color: theme.colors.brand,
      fontSize: "12px"
    }, "& .HvEmptyState-root ": {
      justifyContent: "flex-start",
      marginTop: "-20px"
    }
  })
};
const NewParameterView = (props) => {
  const classes = styles;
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
    onCheckClick
  } = useNewParameter(props);
  
  const flag = dataType === STRING_CONSTANT
  return (
    <HvDialog
      className={classes.dialog_style}
      open={props.openNewParaView}
      onClose={()=>{props.setOpenNewParaView(false)}}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      id="New-data-dialog-cross-btn"
    >
      <HvDialogTitle>
        <HvTypography variant="label"> {t("Parameters.NewParameter")} </HvTypography> 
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
                  label={t("Global.Name")}
                  onChange={(event) => updateName(event)}
                  inputProps={{ autoComplete: "off" }}
                  placeholder={t("Placeholders.EnterParaName")}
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
              icon={<Fail  color={theme.colors.brand}  />}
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
                  label={t("Parameters.Description")}
                  placeholder={t("Placeholders.EnterDescription")}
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
              icon={<Fail color={theme.colors.brand}  />}
            /> : ""} </div>
       <div 
       className={classes.dropdownContainer}>
        <Controller
            name="dataType"
            control={control}
            render={({ field: { name } }) => (
              <HvDropdownWrapper {...AccessData.inputPanelAccess} 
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
                label={t("Parameters.DataType")}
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
              label={t("Parameters.Unit")}
              disabled={flag}
              disableClear={true}
              onChange={(e, item) => {
                setValue(name, e?.label, { shouldValidate: true });
                handleUnitChanges(e);
              }}
            />)}
          />
        
        <HvCheckBoxWrapper {...AccessData.inputPanelAccess}
          label = {t("Parameters.VectorsAllowed")}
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
      icon={<Fail color={theme.colors.brand} />}
    />
  )}
      </HvDialogContent>
      <HvDialogActions className={classes.action_Style}>
        <HvButton variant="secondaryGhost" onClick={()=>{props.setOpenNewParaView(false)}}>
          {t("Buttons.Cancel")}
        </HvButton>
        <HvButtonWrapper {...AccessData.inputPanelAccess}
          type="submit"
          variant="primary"
        >
          {t("Buttons.Create")}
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