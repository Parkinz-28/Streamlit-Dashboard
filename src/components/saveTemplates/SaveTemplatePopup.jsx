import { useMutation } from '@apollo/client';
import { HvButton, HvDialog, HvDialogActions, HvDialogContent, HvDialogTitle, HvGrid, HvTypography } from '@hitachivantara/uikit-react-core'
import { makeStyles } from '@mui/styles';
import { ICONS } from '@assets/icons/icons';
import PropTypes from "prop-types";
import { DESCRIPTION, INVALID, NAME_SCHEMA, VALID, ADMIN_ROLE, SUPER_ROLE } from '@core/constants';
import { SAVE_CANVAS_AS_TEMPLATE } from '@core/services/dataService/workSpace/mutations';
import useSnackBarService from '@core/utilities/useSnackBarService';
import { t } from 'i18next';
import React, { useState } from 'react'
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import useConfirmationService from "@core/utilities/useConfirmationService";
import {HvInputWrapper, HvTextAreaWrapper, HvSwitchWrapper, HvButtonWrapper} from '@core/controls/Wrappers';
import { AccessData } from '@core/controlAccessIds';

const useStyles = makeStyles((theme) => ({
  dialogPopUp: {
    "& .HvDialogActions-root":{
      padding: 16
    },
    "& .HvDialogContent-root":{
      padding: 16,
    },
    "& .HvDialog-paper": {
      borderRadius: 4,
      width: 600,
      minWidth: "15%",
      maxHeight: 560,
      minHeight: 400,
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
      marginTop: -4,
      marginRight: -4,
    },
  },
  dialogTitle:{
    "& .HvDialogTitle-textWithIcon": {
      marginLeft: 4,
  },
    padding: 16
  },
  dialogTitleImg:{  
    width: 32,
    height: 32
  },
  dialogContent:{
    display:'grid', 
    gap: 8
  },
  textArea:{
    "& .HvBaseInput-input":{
      border:`1px solid ${theme.hv.palette.atmosphere.atmo3}`,
      padding: 8,
    },
    "& .HvBaseInput-input::placeholder":{
      color: `${theme.hv.palette.atmosphere.atmo4}`,
    },
  },
  dialongContentBorder:{
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`
  },
  dialogActionsBorder:{
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`
  },
  toggleStyle:{
    marginLeft: 4,
    display: "flex", 
    alignItems: "center",
    flexDirection: "row-reverse",
    justifyContent: "left"
  },
  toggleLable:{
    marginBottom: 0,
    marginLeft: 10,
    fontWeight: 100
  },
  inputStyle:{
    "& .HvBaseInput-input":{
      borderRadius: 2,
      border:`1px solid ${theme.hv.palette.atmosphere.atmo3}`,
      margin:0,
      padding:8,
      "&:hover": {
        border: `1px solid ${theme.hv.palette.base.base2}`,
      }
    },
    "& .HvBaseInput-input::placeholder":{
      color: `${theme.hv.palette.atmosphere.atmo4}`,
    },
    "& .HvBaseInput-invalid":{
      "& .HvBaseInput-inputRoot": {
        border: `1px solid ${theme.hv.palette.semantic.sema4}`,
        "&:hover": {
            border: `1px solid ${theme.hv.palette.semantic.sema4}`,
        }
      },
    },
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
    },
  },
  gridContainer:{
    display: "block"
  },
  textFontStyle:{
    marginLeft: 4, 
    fontWeight: 100
  }
}));
const SaveTemplatePopup = (props) => {
  const { displayDefaultConfirmation } = useConfirmationService();
  const [saveCanvasApi] = useMutation(SAVE_CANVAS_AS_TEMPLATE);
  const styling = useStyles();
  const [isFormDirty,setIsFormDirty] = useState(false);
  const [isPublicTemplate, setIsPublicTemplate] = useState(false);
  const workSpaceId = useSelector((store) => store?.workSpaceSaveInfo?.workSpaceId);
  const {register,handleSubmit, setValue, formState:{errors}} = useForm({
    defaultValues:{
      name:"",
      description:""
    }
  });
  const {displayErrorSnackBar,displaySuccessSnackBar} = useSnackBarService();
  const onSubmit = (data) => {
    saveCanvasApi({
      variables:{
        "workspaceid": workSpaceId,
        "templatename": data?.name.trim(),
        "templatedesc": data?.description,
        "ispublic": isPublicTemplate
      }
    }).then(res => {
      if(res?.data){
        displaySuccessSnackBar(t("SuccessfullySavedCanvasAsTemplate"));
        props?.onNewTemplatePopupClose();
      }
    })
    .catch(error => {
      displayErrorSnackBar(error?.message);
    });
  }

  const handleCancelButton = () => {
    if(isFormDirty){
      displayDefaultConfirmation({ message: "OnCancelConfimationMessage", onSubmitCallBackFn:() => { props?.onNewTemplatePopupClose ? props?.onNewTemplatePopupClose() :  props?.onClose() } })
    } else if (props?.enable) {
      props.onClose();
      props?.setEnable(false);
      props.setPreviousValueID(-1);
    } else{
      props?.onNewTemplatePopupClose();
    }
  }

  const handlePublicSwitch = ()=>{
    setIsPublicTemplate(!isPublicTemplate);
    if (props?.enable){
    props.setIsPublicChanged(!props?.name?.is_public_template)
    }
  }
  const handleDesc = (e)=> {
    if (props?.enable){
    props?.setDesChanged(e.target.value);
    }
  }
  const handleName = (e)=> {
    if (props?.enable){
    props.setInputChanged(e.target.value);
    }
  }
  return (
    <div>
      <HvDialog id={"save-template-dialog"} className={styling.dialogPopUp} open={props?.open} onClose={handleCancelButton}>
        <HvDialogTitle id={"new-template-title"} className={styling.dialogTitle} customIcon={<img alt='' src={ props?.enable ? ICONS.TEMPLATE: ICONS.SAVETEMPLATE}  id={"new-template-title-icon"} className={styling.dialogTitleImg}></img>}>
          {props?.enable ? t("EditTemplate") : t("NewTemplate")}
        </HvDialogTitle>
        <HvDialogContent className={styling.dialongContentBorder}>
          <HvGrid container spacing={0} className={styling.gridContainer}>
            <HvGrid item className={styling.dialogContent} md={12} lg={12} xl={12}>
              <HvInputWrapper  {...AccessData.saveTemplateName}
                name={NAME_SCHEMA}
                id= {"save-template-name"}
                className={styling.inputStyle}
                {...register(NAME_SCHEMA, {
                  required: {
                    value: true,
                    message: t("EnterName")
                  },
                  maxLength: {
                    value: 50,
                    message: t("NameLimitErrMessageForNewTemplate")
                  }
                })}
                required
                status={errors?.name ? INVALID : VALID}
                statusMessage={errors?.name ? errors?.name?.message : ""}
                label={t("ResourceHeaderName")}
                defaultValue={props.enable ? props?.name?.template_name : ""}
                placeholder={t("EnterName")}
                inputProps={{ autoComplete: "off" }}
                onBlur={(e) =>{
                  setValue(NAME_SCHEMA, e.target.value?.trim(), {
                    shouldValidate: true,
                    shouldDirty: true
                  });
                  setIsFormDirty(true);
                }}
                onChange={(e)=> handleName(e)}
                disableClear={true}
              />
              <HvTextAreaWrapper {...AccessData.templateDescription}
                name={DESCRIPTION}
                id= {"template-description"}
                {...register(DESCRIPTION, {
                  required: {
                    value: true,
                    message: t("EnterDescripton")
                  },
                  maxLength: {
                    value: 300,
                    message: t("DescriptionLimitErrMessageNewTemplate")
                  }
                })}
                className={styling.textArea}
                status={errors?.description ? INVALID : VALID}
                required
                defaultValue={props.enable ? props?.name?.template_desc : ""}
                statusMessage={errors?.description ? errors?.description?.message : ""}
                onBlur={(e) => {
                setValue(DESCRIPTION, e.target.value?.trim(), {
                  shouldValidate: true,
                  shouldDirty: true
                });
                setIsFormDirty(true);
              }}
                onChange={(e)=> handleDesc(e)}
                placeholder={t("EnterDescripton")}
                label={t("DescriptionAreaLabel")}
                rows={5}
              />
              <div>
              <HvSwitchWrapper {...AccessData.publicTemplateSwitch} id={"public-template-switch"} defaultChecked={props?.name?.is_public_template} label={t("PublicTemplate")} classes={{ root: styling.toggleStyle, label: styling.toggleLable }} onChange={handlePublicSwitch} disabled = { !sessionStorage.getItem("roles")?.includes(ADMIN_ROLE) && !sessionStorage.getItem("roles")?.includes(SUPER_ROLE)}></HvSwitchWrapper>
              <HvTypography variant='vizTextDisabled' id = {"public-template-msg"} className={styling.textFontStyle}>{t("PublicTemplateMessage")}</HvTypography>
              </div>
            </HvGrid>
          </HvGrid>
        </HvDialogContent>
        <HvDialogActions className={styling.dialogActionsBorder}>
          <HvButton category='ghost' id = {"cancel-save-template-btn"} onClick={handleCancelButton}>{t("Cancel")}</HvButton>
         {props?.enable ? <HvButtonWrapper {...AccessData.saveTemplateName} type='submit' id = {"create-save-template-btn"} onClick={props.onSubmit}>{t("Done")}</HvButtonWrapper>
         : <HvButtonWrapper {...AccessData.saveTemplateName} type='submit' id = {"create-save-template-btn"} onClick={handleSubmit(onSubmit)}>{t("Create")}</HvButtonWrapper>}
        </HvDialogActions>
    </HvDialog>
    </div>
  )
}

SaveTemplatePopup.propTypes = {
  onClose: PropTypes.func,
  onNewTemplatePopupClose: PropTypes.func
};

export default React.memo(SaveTemplatePopup);

