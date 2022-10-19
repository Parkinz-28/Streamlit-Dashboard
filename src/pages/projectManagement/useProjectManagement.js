import { useMutation } from "@apollo/client";
import { useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { projectListDisplayType } from "../../core/enums";
import { CREATE_PROJECT } from "../../core/services/dataService/projects/mutations";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjectManagement = (props) => {
  const [projectDisplayType, setProjectDisplayType] = useState(
    projectListDisplayType.Grid
  );
  const [listOfProjects, setListOfProjects] = useState([]);
  const [open, setOpen] = useState(false);
  const [openSnack, setOpenSnack] = useState(false)
  const [variant, setVariant] = useState('')
  const [snackMessage, setSnackMessage] = useState('')
  const [createNewProject, { data, loading, error }] = useMutation(CREATE_PROJECT);
  const [listOfTags, setListOfTags] = useState([])

  const onProjectDisplayTypeChange = (displayType) => {
    setProjectDisplayType(displayType);
  };

  const onAddTag = (tag) => {
    listOfTags.push(tag);
  };

  const onDeleteTag = (tagName) => {
    setListOfTags(
      listOfTags.filter((item) => {
        return item.name !== tagName;
      })
    );
  };

  const schema = yup.object().shape({
    name: yup.string().required("Name is required"),
    shortName: yup.string().required("Short name is required"),
    stationName: yup.string().required("Station name is required"),
  });

  const cancelProjectHandler = () => {
    setOpen(false);
  };

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    // reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const parseStatus = (name) => {
    return errors?.[name] ? "invalid" : "valid";
  };

  const parseStatusMessage = (name) => {
    return errors?.[name]?.message || "";
  };

  const createProject = () => {

  }

  const onSubmit = (data) => {
    console.log('data from mutation', data)

    if (errors.length) {
      return;
    }

    const getNewProjectResponse = createNewProject({
      variables: {
        objects: {
          project_name: data.name,
          short_name: data.shortName,
          status: "DRAFT",
          project_stations: {
            data: [
              {
                station_name: data.stationName,
                country_name: "C1",
              },
              {
                station_name: "SS13",
                country_name: "C2",
              },
            ],
          },
          tags: {data: listOfTags },
        },
      },
    });

    getNewProjectResponse.then( res =>
      {
		setOpen(false)
		setVariant('success')
		setSnackMessage('project created')
		setOpenSnack(true)
        console.log("passed");
      },
      err => {
		
        console.log("failed");
        setOpen(false);
      }
    );
    return false;

    // console.log('data from mutation', data)
    // console.log('loading from mutation', loading)
  };

  return {
    projectDisplayType,
    listOfProjects,
    setListOfProjects,
    open,
    setOpen,
    onProjectDisplayTypeChange,
    setValue,
    errors,
    control,
    parseStatusMessage,
    parseStatus,
    handleSubmit,
    onSubmit,
    cancelProjectHandler,
	openSnack,
	variant,
	snackMessage,
	onAddTag,
	onDeleteTag,
	listOfTags
  };
};

export default useProjectManagement;
