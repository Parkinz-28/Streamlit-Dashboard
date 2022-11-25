import { useMsal } from "@azure/msal-react";
import { useEffect, useState } from "react";
import { useMutation } from "@apollo/client";
import getActiveDirectoryUsers from "../../../../core/services/userService/userService.js";
import { getToken } from "../../../../core/services/authService/authService";
import { ADD_MEMBER } from "../../../../core/services/dataService/role/mutations";
import { ERROR, SUCCESS, INVALID, VALID } from "../../../../core/constants";
import { GET_PROJECT_MEMBER_ID } from "../../../../core/services/dataService/role/queries";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { ADD_MEMBER_MIN_CHAR_COUNT } from "../../../../core/config";

const useNewMemberDialog = (props) => {
    const { instance, accounts } = useMsal();
    const [userResults, setUserResults] = useState();
    const [filterValue, setFilterValue] = useState([]);
    const [adToken, setAdToken] = useState();
    const request = { account: accounts[0] };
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
        getToken(instance, request).then((data) => {
            setAdToken(data?.accessToken);
        });
    }, [userResults]);
        
    const handleSearch = (_evt, val) => {        
        setFilterValue([]);
        setUserResults();
    };

    const filteredList = (val) => {
        let resul = "";
        if (val == null || val.length === 0) {
            return null;
        }
        if (val?.length > ADD_MEMBER_MIN_CHAR_COUNT) {
            getActiveDirectoryUsers(val, adToken).then(async (res) => {
                resul = await res.data.value;
                setUserResults(resul);
            });
        } else {
            setUserResults();
        }
        return userResults;
    };

    const onSubmit = (value) => {
        const addNewMember = addMember({
            variables: {
                Objects: addMemberData
            }
        });
        addNewMember.then((res) => {
            setVariant(SUCCESS);
            setSnackMessage(t("AddUserSuccess"));
            props.refresh(true);
            setOpenSnack(true);
        }, () => {
            setVariant(ERROR);
            setSnackMessage(t("AddUserFailed"));
            setOpenSnack(true);
        });
    }
    
    const handleCancelDialog = () => {
        props.close(false);
    }

    const handleSnackClose = () => {
        setOpenSnack(false);
    }  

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