import { useState, useEffect } from "react";
import { useMsal } from "@azure/msal-react";
import { useTranslation } from 'react-i18next';

const usePublishDialog = (props) => {
    const [outputToggle, setOutputToggle] = useState(false);
    const { instance } = useMsal();
    const { t } = useTranslation();

    const onPublishCloseClick = () => {
        props.closeDialog();
    }
  
    const handleSwitch = () => {
        setOutputToggle(true)
    }

    return {
        onPublishCloseClick, handleSwitch
    };
}

export default usePublishDialog;