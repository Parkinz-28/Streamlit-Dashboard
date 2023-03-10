import { useState } from "react";
import { STUDY_ADMINISTRATOR, STUDY } from "../../../../../core/constants";

const useStudyMembers = (props) => {
    const [roleSelected, setRoleSelected] = useState(STUDY_ADMINISTRATOR)
    const selectedAccess = STUDY;
    const [searched, setSearched] = useState('')
    const [search, setOnSearch] = useState("");
    const closeStudyDialog = () => {
        props.cancelStudyMembersDialog(false)
    }
    const onSearch = (e, value) => {
        setOnSearch(value);
    }
    return {
        closeStudyDialog,
        searched,
        setSearched,
        roleSelected,
        setRoleSelected,
        selectedAccess,
        onSearch,
        search
    };
}
export default useStudyMembers;
