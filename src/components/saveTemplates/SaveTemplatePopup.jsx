import { useMutation } from '@apollo/client';
import { HvButton, HvDialog, HvDialogActions, HvDialogContent, HvDialogTitle, HvGrid, HvInput, HvSwitch, HvTextArea, HvTypography, HvWarningText } from '@hitachivantara/uikit-react-core'
import { makeStyles } from '@mui/styles';
import { ICONS } from 'assets/icons/icons';
import { DESCRIPTION, INVALID, NAME_SCHEMA, TEMPLATE_UNIQUENESS_CHECK, VALID } from 'core/constants';
import { SAVE_CANVAS_AS_TEMPLATE } from 'core/services/dataService/workSpace/mutations';
import useSnackBarService from 'core/utilities/useSnackBarService';
import { t } from 'i18next';
import React, { useState } from 'react'
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import ConfirmationDialogView from "components/confirmationDialog/ConfimationDialogView";

const useStyles = makeStyles((theme) => ({
  dialogPopUp: {
    "& .HvDialog-paper": {
      maxHeight: 560,
      minWidth:'50%',
      minHeight: 460,
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
    },
  },
  dialogTitle:{
    width:40,
    height:40
  },
  dialogContent:{
    display:'grid', 
    gap:10
  },
  dialongContentBorder:{
    borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`
  },
  toggleStyle:{
    display: "flex", 
    alignItems: "center",
    flexDirection: "row-reverse",
    justifyContent: "left"
  },
  toggleLable:{
    marginBottom:0,
    marginLeft:10,
    fontWeight: 100
  },
  inputStyle:{
    "& .HvBaseInput-input":{
      border:`1px solid ${theme.hv.palette.atmosphere.atmo4}`,
      margin:0,
      padding:5,
      "&:hover": {
        border: `1px solid ${theme.hv.palette.base.base2}`,
      }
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
    padding: 20 
  },
  textFontStyle:{
    fontWeight:100
  }
}));
const SaveTemplatePopup = (props) => {
  const [saveCanvasApi] = useMutation(SAVE_CANVAS_AS_TEMPLATE);
  const styling = useStyles();
  const [isFormDirty,setIsFormDirty] = useState(false);
  const [openConfirmationDialog,setOpenConfirmationDialog] = useState(false);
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
        "templatename": data?.name,
        "templatedesc": data?.description,
        "ispublic": false
      }
    }).then(res => {
      if(res?.data){
        displaySuccessSnackBar(t("SuccessfullySavedCanvasAsTemplate"));
        props?.onNewTemplatePopupClose();
      }
    })
    .catch(error => {
      if(error?.message?.includes(TEMPLATE_UNIQUENESS_CHECK)){
        displayErrorSnackBar(t("TemplateNameUniquenessErrorMessage"));
      }else{
        displayErrorSnackBar(t("FailedToCreateTemplate"))
      }
    });
  }

  const handleCancelButton = () => {
    if(isFormDirty){
      setOpenConfirmationDialog(true);
    }else{
      props?.onNewTemplatePopupClose();
    }
  }

  return (
    <div>
      <HvDialog id={"save-template-dialog"} className={styling.dialogPopUp} open={props?.open} onClose={handleCancelButton}>
        <HvDialogTitle id={"new-template-title"} customIcon={<img alt='' src={ICONS.SAVETEMPLATE}  id={"new-template-title-icon"} className={styling.dialogTitle}></img>}>
          {t("NewTemplate")}
        </HvDialogTitle>
        <HvDialogContent className={styling.dialongContentBorder}>
          <HvGrid container spacing={0} className={styling.gridContainer}>
            <HvGrid item className={styling.dialogContent} md={12} lg={12} xl={12}>
              <HvInput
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
                placeholder={t("DescriptionAreaPlaceHolder")}
                onBlur={(e) =>{
                  setValue(NAME_SCHEMA, e.target.value, {
                    shouldValidate: true,
                    shouldDirty: true
                  });
                  setIsFormDirty(true);
                }}
                disableClear={true}
              />
              <HvTextArea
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
                status={errors?.description ? INVALID : VALID}
                required
                statusMessage={errors?.description ? errors?.description?.message : ""}
                onBlur={(e) => {
                setValue(DESCRIPTION, e.target.value, {
                  shouldValidate: true,
                  shouldDirty: true
                });
                setIsFormDirty(true);
              }}
                placeholder={t("DescriptionAreaPlaceHolder")}
                label={t("DescriptionAreaLabel")}
                rows={5}
              />
              <HvSwitch id={"public-template-switch"} label={t("PublicTemplate")} classes={{ root: styling.toggleStyle, label: styling.toggleLable }} disabled></HvSwitch>
              <HvTypography variant='disabledText' id = {"public-template-msg"} className={styling.textFontStyle}>{t("PublicTemplateMessage")}</HvTypography>
            </HvGrid>
          </HvGrid>
        </HvDialogContent>
        <HvDialogActions>
          <HvButton category='ghost' id = {"cancel-save-template-btn"} onClick={handleCancelButton}>{t("Cancel")}</HvButton>
          <HvButton type='submit' id = {"create-save-template-btn"} onClick={handleSubmit(onSubmit)}>{t("Create")}</HvButton>
        </HvDialogActions>
    </HvDialog>
    {openConfirmationDialog && (
        <ConfirmationDialogView
          onConfirmation={props.onNewTemplatePopupClose}
          confirmationMsg={openConfirmationDialog}
          setConfirmationMsg={setOpenConfirmationDialog}
        />
      )}
    </div>
  )
}

export default SaveTemplatePopup
