import { useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { INVALID, VALID, CLOSE, SUCCESS, CLICK_AWAY } from "../../../../../../../../core/constants";
import { useTranslation } from 'react-i18next';


const useCreateGroupDialog = (props) => {
    const [openConfirmationDialog, setConfirmationDialog] = useState(false);
    const [openSnack, setOpenSnack] = useState(false);
    const { t } = useTranslation();

    const schema = yup.object().shape({
        name: yup.string().required(t('EnterName')).max(60, t('NameLimitErrMessage')).trim(),
    });
    const {
        handleSubmit,
        formState: { errors },
        control,
        setValue,
        reset,
        getValues
    } = useForm({
        resolver: yupResolver(schema)
    });
    const parseStatus = (name) => {
        return errors?.[name] ? INVALID : VALID;
    };
    const parseStatusMessage = (name) => {
        return errors?.[name]?.message || "";
    };
    const onSubmit = (data) => {
        let dupData = props.modelData.filter((item)=>{
           return item.name.toLowerCase() == getValues('name').toLowerCase() && item.type == 'Group'
        })
        if(!dupData.length) {
            props.closeDialog(SUCCESS,{groupName:getValues('name')});
            reset();
        } else {
            setOpenSnack(true);
        }
        
    };

    const handleClose = () => {
        if (getValues('name')) {
            setConfirmationDialog(true);
        } else {
            props.closeDialog(CLOSE);
            reset();
        }
    }

    const handleSnackClose = (event, reason) => {
        if (reason === CLICK_AWAY) return;
        setOpenSnack(false);
    };

    return {
        onSubmit,
        setValue,
        errors,
        control,
        parseStatusMessage,
        parseStatus,
        handleSubmit,
        handleClose,
        openConfirmationDialog,
        setConfirmationDialog,
        handleSnackClose,
        setOpenSnack,
        openSnack
    };
};

export default useCreateGroupDialog;