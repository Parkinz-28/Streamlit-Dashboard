import { useState, useEffect } from "react";
import { useMsal } from "@azure/msal-react";
import { useTranslation } from 'react-i18next';
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { INVALID, VALID } from "../../../../core/constants";

const usePublishDialog = (props) => {
    const [outputToggle, setOutputToggle] = useState(false);
    const { instance } = useMsal();
    const { t } = useTranslation();

    /**
     * Form Validation schema
    */
    let schemaDetails = {
         releaseNotes: yup.string().required(t("releaseNotesError"))
    };

    const schema = yup.object().shape(schemaDetails);
    const {
        handleSubmit,
        formState: { errors },
        control,
        setValue,
    } = useForm({
        resolver: yupResolver(schema),
    });

    const onPublishCloseClick = () => {
        props.closeDialog();
    }

    const onPublishClickedDialog = () => {
        props.onPublishClicked();
    }
  
    const handleSwitch = () => {
        props.setOutputToggle(!props.outputToggle);
    }

    const getReleaseNotes = (e) => {
        setValue("releaseNotes", e.target.value, { shouldValidate: true });
        props.setReleaseNotes(e.target.value);
    }

    /**
    * Function to display error message
    */
    const parseStatus = (name) => {
        return errors?.[name] ? INVALID : VALID;
    };

    /**
    * Function to display error message
    */
    const parseStatusMessage = (name) => {
        return errors?.[name]?.message || "";
    };

    /**
     * To Submit form data
    */
    const onSubmit = (e) => {
        console.log(e);
        // props.onPublishClicked();
        const error = Object.keys(errors).length
        if (error) {
            return;
        }
        else {
            props.onPublishClicked();
        }
    }

    return {
        onPublishCloseClick, handleSwitch, outputToggle, getReleaseNotes, onPublishClickedDialog, control, onSubmit, parseStatusMessage
    };
}

export default usePublishDialog;