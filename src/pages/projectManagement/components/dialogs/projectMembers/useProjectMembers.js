import { useQuery } from "@apollo/client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PROJECT_MANAGER, PROJECT } from "../../../../../core/constants";
import { GET_ALL_PROJECTS } from "../../../../../core/services/dataService/projects/queries";

const useProjectMembers = (props) => {

    const [roleSelected, setRoleSelected] = useState(PROJECT_MANAGER)
    const selectedAccess = PROJECT;
    const [searched, setSearched] = useState('')
	const [ search, setOnSearch ] = useState("");

    const {
        data: allProjectsData,
      } = useQuery(GET_ALL_PROJECTS, {
        variables: {
          objects: {
            filter_status: null,
            filter_fromdate: null,
            filter_todate: null,
            filter_tags: null,
            filter_user_ids: null,
          },
          filter_limit: null,
          filter_offset: 0,
        },
      });

    const handleCancelDialog = () => {
        props.closeMemberDialog(false)
    }

    const project_id = allProjectsData?.search_projects.map((item => item.project_id))

    const onSearch = (e, value) => {
		setOnSearch(value);
	}

    return {
      handleCancelDialog,
      searched,
      setSearched,
      roleSelected,
      setRoleSelected,
      selectedAccess,
      allProjectsData,
      project_id,
      onSearch,
      search
    };
}

export default useProjectMembers;
