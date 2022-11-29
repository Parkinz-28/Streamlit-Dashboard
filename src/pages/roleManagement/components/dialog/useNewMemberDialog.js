import { useMsal } from "@azure/msal-react";
import { useEffect, useState } from "react";
import { useMutation } from "@apollo/client";
import getActiveDirectoryUsers from "../../../../core/services/userService/userService.js";
import { getToken } from "../../../../core/services/authService/authService";
import { ADD_MEMBER } from "../../../../core/services/dataService/role/mutations";
import { ERROR, INVALID, VALID } from "../../../../core/constants";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { ADD_MEMBER_MIN_CHAR_COUNT } from "../../../../core/config";
import { loginRequest } from "../../../../core/services/authService/authConfig.js";

const useNewMemberDialog = (props) => {
    const { instance, accounts } = useMsal();
    const [userResults, setUserResults] = useState();
    const [filterValue, setFilterValue] = useState([]);
    const [adToken, setAdToken] = useState();
    const [addMemberData, setAddMemberData] = useState();
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState("");
    const [snackMessage, setSnackMessage] = useState("");

    const { t } = useTranslation();
    const [addMember] = useMutation(ADD_MEMBER);
      
    /**
     * Schema to display validation message
     */
    let schemaDetails = {
        mail: yup.string().required(t("AddMemberError")).trim(),
    };

    const schema = yup.object().shape(schemaDetails);

    const {
        handleSubmit,
        formState: { errors },
        control,
        setValue,
        clearErrors
    } = useForm({
        resolver: yupResolver(schema),
    });

    useEffect(() => {
        getToken(instance, loginRequest).then((data) => {
            setAdToken(data?.accessToken);
        });
        if (errors && errors?.mail) {
            setUserResults();
        }
    }, [userResults, errors]);
        
    /**
     * Search event to clear the input after selecting from auto suggestions
     * @param {*} _evt 
     * @param {*} val 
     */
    const handleSearch = (_evt, val) => {        
        setFilterValue([]);
        setUserResults();
    };

    /**
     * Function to search the email or name from active directory and update in state
     * @param {*} val 
     * @returns 
     */
    const filteredList = (val) => {
        clearErrors();
        let resul = "";
        if (val == null || val.length === 0) {
            setUserResults();
            return null;
        }
        if (val?.length > ADD_MEMBER_MIN_CHAR_COUNT) {
            const trimedVal = val.trim();
            getActiveDirectoryUsers(trimedVal, adToken).then(async (res) => {
                resul = await res.data.value;
                setUserResults(resul);
            });
        } else {
            setUserResults();
        }
        return userResults;
    };

    /**
     * Function to handle the mutation call for adding new member
     * @param {*} value 
     */
    const onSubmit = (value) => {
        const addNewMember = addMember({
            variables: {
                Objects: addMemberData
            }
        });
        addNewMember.then((res) => {
            if (res) {
                props.refresh(true);
            }
        }, () => {
            setVariant(ERROR);
            setSnackMessage(t("AddUserFailed"));
            setOpenSnack(true);
        });
    }
    
    /**
     * Function to hide the opened new member dialog window
     */
    const handleCancelDialog = () => {
        props.close(false);
    }

	/**
	 * Function to handle the close snack bar
	 */
    const handleSnackClose = () => {
        setOpenSnack(false);
    }  

    /**
     * Function to create the object for mutation from auto suggestion list
     * @param {*} event 
     * @param {*} item 
     */
    const handleSelectionChange = (event, item) => {
        setFilterValue([item.mail]);
        setUserResults();
        let userData = {
            email_id: item.mail ? item.mail : "",
            user_id: item.id ? item.id : "",
            given_name: item.displayName ? item.displayName : "",
            family_name: item.surname ? item.surname : "",
            my_roles: {
                data: {
                    role: props.role.role
                }
            }
        };
        if (props.role.description.split("|")[0] === "Study") {
            userData.my_roles.data.study_id = props.studyDetails.study_id;
        }
        setValue(t("Mail"), item.mail);
        setAddMemberData(userData);
        clearErrors();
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
        return errors?.[name]?.message ? t("AddMemberError") : "";
    };



    return { userResults, openSnack, variant, snackMessage, control, addMemberData, filterValue, setValue, handleSearch, handleCancelDialog, filteredList,  handleSnackClose, onSubmit, parseStatus, parseStatusMessage, handleSubmit, handleSelectionChange }
};


export default useNewMemberDialog;