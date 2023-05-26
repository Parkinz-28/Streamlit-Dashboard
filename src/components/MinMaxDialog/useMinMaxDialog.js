import { useEffect, useState } from "react";
import { useLazyQuery } from "@apollo/client";
import { GET_TASK_DETAILS_OUTPUT } from "../../core/services/dataService/workSpace/queries";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { INVALID, VALID, NODE_TEXT, MINMAXTOLERANCES, GROUP, PARAMETER, INTAGGNODE } from "../../core/constants";
import postUpdateMinMaxToleranceRequest from "../../core/services/executionService/updateMinMaxToleranceRequest";
import { getToken } from "../../core/services/authService/authService";
import { sasApiRequest } from "../../core/services/authService/authConfig";
import { useMsal } from "@azure/msal-react";

const useMinMaxDialog = (props) => {
    const { nodes } = props;
    const [task, setTask] = useState([]);
    const [selectSubTask, setSelectSubTask] = useState([]);
    const [openSubTask, setOpenSubTask] = useState(false);
    const [taskSelected, setTaskSelected] = useState(false);
    const [parameter, setParameter] = useState([]);
    const [selectSubTaskChecked, setSelectSubChecked] = useState([]);
    const [openConfirmationDialog, setConfirmationDialog] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [getTaskDetailsOut, { loading }] = useLazyQuery(GET_TASK_DETAILS_OUTPUT, { fetchPolicy: 'no-cache' });
    const { t } = useTranslation();
    const { instance } = useMsal();


    /**
     * Form Validation schema
    */
    let schemaDetails = {
        taskFiled: yup.string().required(t("taskFiled")),
        subTask: yup.array().min(1, t("SelectSubTask")).required(t("SelectSubTask")),
        parameter: yup.array().min(1, t("ParameterWarningMsg")).required(t("ParameterWarningMsg")),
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
    
    /**
     * To Get checked parameters from object
     *  @param {*} value 
    */
    const getSelectedParameter = (object) => {
        const checkedData = [];
        object.forEach(group => {
          Object.values(group).forEach(parameter => { 
            if (parameter.type === PARAMETER && parameter.checked) { 
              checkedData.push(parameter);
            }
          });
        });
        return checkedData;
      }

    useEffect(() => {
        if (nodes) {
            getTaskExecution(nodes);
        }
    }, [nodes]);

    /**
     * To Process node data, filter the nodes to remove text node and MinMax node and to sort and remove duplicate
    */
    const getTaskExecution = (nodes) => {
        const filteredData = nodes.filter(v => v.type !== NODE_TEXT && v.data.taskName !== MINMAXTOLERANCES && v.type !== INTAGGNODE);
        const getValues = filteredData.map(d => ({ label: d.data.taskName, id: d.data.id, workspaceid: d.data.workspaceId, taskid: d.data.taskId, selected: false }))
            .sort((a, b) => a.label.localeCompare(b.label));
        let removeDuplicate = getValues.filter((obj, index, self) => self.findIndex((t) => t.label === obj.label) === index);
        setTask([...removeDuplicate]);
    }

    /**
     * To handle Task Executable drop down change
    */
    const handleTaskChange = (e, item) => {
        if (e && e.selected) {
            const selected = task.map(v => {
                if (v.id === e.id) {
                    return { ...v, selected: true }
                } else {
                    return { ...v, selected: false }
                }
            });
            setTask(selected);
            setTaskSelected(true);
            const filteredData = selected.filter(v => v.selected);
            const subTask = filteredData.length > 0 && nodes.filter(v => v.data.taskName === filteredData[0].label)
                .map(d => ({ label: d.data.label, id: d.data.id, workspaceid: d.data.workspaceId, taskid: d.data.taskId, selected: false }))
                .sort((a, b) => a.label.localeCompare(b.label));
            setSelectSubTask(subTask);
            setSelectSubChecked([]);
            getTaskDetailsOutput(filteredData);
            setIsDirty(true);
        }
        else {
            setSelectSubTask([]);
            setTaskSelected(false);
            setSelectSubChecked([]);
        }
    }

    /**
     * To open Task drop donw list on focus
    */
    const handleOpenDropDown = () => {
        setOpenSubTask(true);
    }

    /**
     * To Close Task drop donw list on blur
    */
    const handleCloseDropDown = () => {
        setOpenSubTask(false);
    }

    /**
     * To handle Task drop down change
    */
    const handleSubTaskChange = (val) => {
        const selected = selectSubTask.map(v => {
            if (v.label === val) {
                return { ...v, selected: !v.selected }
            } else {
                return { ...v }
            }
        });
        setSelectSubTask(selected);
        const getFiltered = selected.filter(v => v.selected);
        setSelectSubChecked(getFiltered);
        setIsDirty(true);
        setValue("subTask", getFiltered, { shouldValidate: true });
    }

    /**
     * API call to get node output data
    */
    const getTaskDetailsOutput = (data) => {
        getTaskDetailsOut({
            variables: {
                "objects": {
                    "workspace_id": data[0].workspaceid,
                    "task_id": data[0].taskid,
                    "task_instance_id": data[0].id
                }
            }
        }, {
            fetchPolicy: 'network-only'
        }).then((res) => {
            getParameterData(res)
        }).catch((err) => {
        });
    }

    /**
     * To Process API data 
    */
    const getParameterData = (res) => {
        if (res?.data?.get_task_instance_data?.length > 0) {
            const data = res?.data?.get_task_instance_data[0]?.out_jsonb;
            const getProcessedData = processObjectToArray(data);
            const filteredData = getFilteredData(getProcessedData);
            setParameter(filteredData);
        }
    }

    /**
     * To Process API data from Object to Array
    */
    const processObjectToArray = (modelData) => {
        if (modelData !== undefined && modelData !== null) {
            let output = [];
            Object.entries(modelData).forEach(item => {
                const [key, value] = item;
                if (Object.keys(value).length) {
                    value.pathName = key;
                    output.push(value);
                }
            });
            return output;
        }
    };

    /**
     * To Filter data Based on Group
    */
    const getFilteredData = (data) => {
        let output = data.filter(item => { return item.type === GROUP });
        const modifiedObject = output.map(group => {
            const modifiedGroup = { ...group }; // create a copy of the group object
            Object.keys(modifiedGroup).forEach(key => {
                if (modifiedGroup[key].type === PARAMETER) {
                    modifiedGroup[key].checked = false;
                    modifiedGroup[key].finalPath = modifiedGroup.pathName + "." + key
                }
            });
            return modifiedGroup;
        });
        output = modifiedObject.sort((a, b) => { return a['order'] - b['order'] });
        return output;
    };

    /**
     * To handle parameter checkBox change
    */
    const parametercheckedChange = (e) => {
        const modifiedObject = parameter.map(group => {
            const modifiedGroup = { ...group };
            Object.keys(modifiedGroup).forEach(key => {
                if (modifiedGroup[key].type === PARAMETER && modifiedGroup[key].displayName === e.target.value) {
                    modifiedGroup[key].checked = !modifiedGroup[key].checked;
                }
            });
            return modifiedGroup;
        });
        setParameter(modifiedObject);
        const selectedParameter = getSelectedParameter(modifiedObject);
        setValue("parameter", selectedParameter, { shouldValidate: true });
        setIsDirty(true);
    }

    /**
     * To Submit form data
    */
    const onSubmit = (e) => {
        const selectedParameter = getSelectedParameter(parameter);
        const error = Object.keys(errors).length
        if (error) {
            return;
        }
        else{
            if(taskSelected ,selectSubTaskChecked.length > 0, selectedParameter.length > 0){
                handlePanel();
                props.closeDialog();
                setIsDirty(false);
            }
        }
        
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
    * Function to close Dialog on Dirty check
    */
    const onMinMaxCloseClick = () => {
        if (isDirty) {
            setConfirmationDialog(true);
        }
        else {
            props.closeDialog();
        }
    }

    /**
    * Function to close confirmation popup
    */
    const onConfirmationClick = () => {
        setIsDirty(true);
        props.closeDialog();
    }

           /**
    * * To get the selected parameter on control panel
    */

           let ValueArr = [];
           const getSelectedData = (parameter) => {
               const modifiedObject = parameter.map(group => {
                   const modifiedGroup = { ...group };
                   Object.keys(modifiedGroup).forEach(key => {
                       if (modifiedGroup[key].type === PARAMETER && modifiedGroup[key].checked ) {                 
                           const getAllValue = {
                               "name": key,
                               "bindingPath": modifiedGroup[key].finalPath,
                               "description": modifiedGroup[key].description
                           }
                           ValueArr.push(getAllValue);
                       }
                   })
               });
               return ValueArr;
           }
    
           const sorceNodeIds = selectSubTask.map(getId => getId.id);
           const taskIds = selectSubTask.map(getTaskId => getTaskId.taskid);
           const Label = selectSubTask.map(getLabel => getLabel.label);
           const selectedParameters = getSelectedData(parameter);
         
           const payload =
           {
               "taskId": props.taskId,
               "workspaceId": props.workspaceId,
               "taskInstanceId": props.taskInstanceId,
               "taskInfo": {
                   "taskInstances": selectSubTask.filter(item => item.selected).map(d => ({ name: d.label, sourceNodeId: d.id })),
                   "parameters": selectedParameters
               }
           }
           const handlePanel = async (data) => {
            props.setIsMMTSubmit(true)
               getToken(instance, sasApiRequest).then((data) => {
                   const token = data?.accessToken;
                   props.setIsLoading(true);
                   postUpdateMinMaxToleranceRequest(token, payload)
                       .then((response) => {
                           props.handleApiResponse(response);
                       })
                       props.setIsMMTSubmit(false)
               })
           };

    return {
        onMinMaxCloseClick,
        task, handleTaskChange,
        handleSubTaskChange, selectSubTask,
        parameter, openSubTask, handleCloseDropDown,
        handleOpenDropDown, selectSubTaskChecked,
        handleSubmit, onSubmit, control,
        parseStatus, parseStatusMessage,
        setValue, taskSelected,
        parametercheckedChange, loading,
        openConfirmationDialog,
        setConfirmationDialog,
        setIsDirty, onConfirmationClick, handlePanel
    };
}

export default useMinMaxDialog;