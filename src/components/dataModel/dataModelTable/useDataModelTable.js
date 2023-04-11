import React, { useState, useMemo, useEffect } from "react";
import { HvBadge, HvButton, HvCheckBox, HvDropdown, HvInput, HvStack, hvTextColumn, HvTypography, HvOverflowTooltip, HvTooltip } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import { Drag, DropRightXS, Caution } from "@hitachivantara/uikit-react-icons"
import { dataModelInputTypeEnum, taskExecutionStatus } from "../../../core/enums";
import { ICONS } from "../../../assets/icons/icons";
import { OUTPUT, ERROR, CLICK_AWAY, MAX_CHAR_CTRL_PANAL_INPUT, BINDING, FLOAT, EMPTY_VAL, AMPERSAND } from "../../../core/constants";
import { useDispatch } from "react-redux";
import { setControlPanelStatus } from "../../../pages/workflowManagement/useWorkspaceManagementSlice";
import { checkVector } from "../../../core/utilities/misc";
import { useSelector } from 'react-redux';

const useDataModelTable = (props, classes) => {
    const { t } = useTranslation();
    const { tableData, updateModel, type, updateBindingDataInJson } = props;
    const [data, setData] = useState(tableData ?? []);
    const dispatch = useDispatch();
    const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
    const [unitValue, setUnitValue] = useState([]);
    const [title, setTitle] = useState("");
    const [boundedPath, setBoundedPath] = useState({});
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState('default');
    const [snackMessage, setSnackMessage] = useState('');
    const [anchorEl, setAnchorEl] = useState(null);
    const [bindingItemData, setBindingItemData] = useState({});
    const [sourceNodeName, setSourceNodeName] = useState("");

    // Check current executing status
    let currentExecutingStatus = (props.executionStatus === taskExecutionStatus.Initiated || props.executionStatus === taskExecutionStatus.Queued || props.executionStatus === taskExecutionStatus.Calculating);

    let isexcutionSuccessorFailed = (props.executionStatus === taskExecutionStatus.Success || props.executionStatus === taskExecutionStatus.Failed)

    const getCanvasDetails = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
    
    useEffect(() => {
        if (!props.hidePopper) {
            setAnchorEl(null);
        }
    }, [props.hidePopper]);

    // Get data from binding component and update the json
    const boundDataCallBack = (data, boundpath, sourceParamValue, sourceParamUnitValue, sourceNodeId, taskName) => {
        if(isNaN(sourceParamValue) && sourceParamValue !== EMPTY_VAL){
            setVariant(ERROR);
            setSnackMessage(t("BindingDataTypeErrorMsg"));
            setOpenSnack(true);
            return;
        }
        const path = boundedPath?.split(".");
        const sPath = boundpath?.split(".");
        const sourceParamName = sPath[sPath.length -1];
        let pathWithOutNodeLabel;
        if(taskName !== "" && taskName !== undefined ){
            let taskIndex = boundpath.indexOf(taskName); 
            if (taskIndex !== -1) {
                pathWithOutNodeLabel = boundpath.slice(taskIndex + taskName.length);
            }
            let index = pathWithOutNodeLabel.indexOf("."); 
            if (index !== -1) {
                pathWithOutNodeLabel = pathWithOutNodeLabel.slice(0, index) + pathWithOutNodeLabel.slice(index + 1); // Removes the character at the found index
            }
        }
        const value = {"sourceNodeId":sourceNodeId ? sourceNodeId : "",
                       "path": pathWithOutNodeLabel ? pathWithOutNodeLabel : "",
                       "targetUnitValue": data?.Unit ? data?.Unit : "",
                       "unit_conversion":{
                            "operator": data?.targetUnitOperatorValue ? data?.targetUnitOperatorValue : "" ,
                            "operand": data?.targetUnitValue ? data?.targetUnitValue : data?.targetUnitValue === 0 ? 0 : "",
                            "sourceUnit": sourceParamUnitValue ? sourceParamUnitValue : "",
                            "sourceValue": sourceParamValue ? sourceParamValue : sourceParamValue === 0 ? 0 :"",
                            "sourceParamName" : sourceParamName
                        }
                      };
        updateBindingDataInJson(path, BINDING, value); 
        handleIsDirty();
        setUnitValue([]);
        setOpenDataBindingDialog(false);
    };

    // Calculate the unit conversion value
    const boundedValue= (item)=>{
        if(item?.isVectorGenerated){
            return item.value;
        }
        let outPut;
        if(item?.binding?.unit_conversion?.sourceValue !== EMPTY_VAL && !isNaN(item?.binding?.unit_conversion?.operand) && item?.binding?.unit_conversion?.operator !== undefined && item?.binding?.unit_conversion?.operator !== "" && item?.binding?.unit_conversion?.operand !== undefined && item?.binding?.unit_conversion?.operand !== ""){
            try{
                outPut = eval(item?.binding?.unit_conversion?.sourceValue + item?.binding?.unit_conversion?.operator + parseFloat(item?.binding?.unit_conversion?.operand));
            }catch(error){
            };
        }else{
            outPut = item?.binding?.unit_conversion?.sourceValue;
        }
        return outPut;
    };

    // get the source node object value
    const sourceNodePathName = (item)=>{
       const result =  props.nodes.find((data)=>{
            return data?.id === item?.binding?.sourceNodeId;
        });
        return result;
    };
    
    // Navigate the binding source and open the control panel
    const handleBindNavigation = (e, item)=>{
        const selectedNodeData = sourceNodePathName(item);
        props.openControlPanelClick(e, selectedNodeData);
        getCanvasDetails.removeUnsavedEdges()
    };

    //get the completed bounded path
    const boundedPathValue = (item)=>{
        const result = sourceNodePathName(item);
        return `${result?.data?.label}.${item?.binding?.path}(${item?.binding?.unit_conversion?.sourceValue} ${item?.binding?.unit_conversion?.sourceUnit})`
        
    };

    // Open the data bidning dialog
    const handleDataBinding = () => {
        setOpenDataBindingDialog(true);
    };

    // Set the required states value on binding button click and open the dialog 
    const handleBinidngBtnClick = (item, cellData) =>{
        if ( item.value_type !== FLOAT ) {
            setVariant(ERROR);
            setSnackMessage(t("BindingDataTypeErrorMsg"));
            setOpenSnack(true);
        } else {
            setBindingItemData({});
            setSourceNodeName("");
            setBoundedPath(item?.path)
            handleDataBinding();
            setTitle(cellData?.cell?.row?.original?.displayName);
            const selectedUnitVal = cellData?.cell?.row?.original?.guiunit.value;
            cellData?.cell?.row?.original?.guiunit?.options.map((val, index) => {
                setUnitValue(prevValue => [...prevValue, { id: index, label: val, selected: selectedUnitVal === val && true }]);
            });
        }
    }

    // On Right Click open edit/delete popup
    const handleBindingRightClick = (event, cellData, item)=>{
        event.preventDefault();
        setBoundedPath(item.path)
        props.setHidePopper(true);
        setTitle(cellData?.cell?.row?.original?.displayName);
        const selectedUnitVal = cellData?.cell?.row?.original?.value?.binding?.targetUnitValue;
        cellData?.cell?.row?.original?.guiunit?.options.map((val, index) => {
            setUnitValue(prevValue => [...prevValue, { id: index, label: val, selected: selectedUnitVal === val && true }]);
        });
        setAnchorEl(event.target.parentElement);
        setSourceNodeName(sourceNodePathName(item)?.data?.label);
        setBindingItemData(item)
    }

    const getToolTip = (errorMessages) => {
        return <div>
            <div className={classes.headerStyles}><Caution /><HvTypography variant="xsTitle">Data Validation</HvTypography></div>
            {errorMessages.map((e) => (<div className={classes.bodyStyles}><HvTypography style={{ color: "#CC0000" }} className={classes.bodyTextStyles}>{e}</HvTypography></div>))}
        </div>;
    }
    const hasBinding = (item) => {
        return item.binding?.path || item?.isVectorGenerated;
    }
    /**
     * 
     * @param {*}
     * function to dispatch action when isDirty and projectIcon clicked are true 
     */
    const handleIsDirty = () => {
        props.setIsDirty(true);
        dispatch(setControlPanelStatus(true));
        window.addEventListener("beforeunload", function (e) {
            var confirmationMessage = t("WorkspaceDirtyWarningMsg");
        
            (e || window.event).returnValue = confirmationMessage; 
            return confirmationMessage;
        });
    }

    const tableRowsColumns = () => [
        hvTextColumn({
            id: "dragAndDrop",
            variant: "Checkbox",
            align: "left",
            style: {
                borderLeft: "none",
                padding: 0,
                width: 34,
                maxWidth: 34,
            },
            Cell: ({ dragHandleProps }) => {
                return (
                    <HvButton
                        icon
                        className={classes.dragBase}
                        category="ghost"
                        aria-label="Drag"
                        {...{ component: "div" }}
                        {...dragHandleProps}
                    >
                        <Drag />
                    </HvButton>
                );
            },
        }),
        hvTextColumn({
            Header: "Title",
            accessor: "displayName",
            variant: "Checkbox",
            style: { minWidth: 200, paddingLeft: "23px" },
            Cell:(cellData) =>{
                return(
                    <HvTooltip title={<HvTypography>{cellData?.row?.original?.description}</HvTypography>} className={classes.descriptionTooltip} >
                        <HvTypography>{cellData?.row?.original?.displayName}</HvTypography>
                    </HvTooltip>
                )
            }
        }),

        hvTextColumn({
            Header: "Description",
            accessor: "description",
            cellType: "alpha-numeric",
            Cell: (cellData) => {
                return (
                    <>
                        <HvStack item direction="row" spacing={0} className={classes.rightBase}>
                            {cellData?.row?.original?.props.map((item, index) => {
                                return (
                                    <div className={classes.inputInlineEdit} key={index}>
                                        {item.ui_type == dataModelInputTypeEnum.Checkbox && <div className={
                                            !Object.keys(cellData?.row?.original).includes("value") && !Object.keys(cellData?.row?.original).includes("guiunit") ? classes.checkBox : classes.checkBoxProperty}>
                                            <HvCheckBox checked={item.value} onChange={(e) => {
                                                const value = e.target.checked;
                                                updateModel(item.path + '.value', value, false, item.rules);
                                            }} disabled={(currentExecutingStatus || props.isProjectArchived) ? true : !item.isEnabled} readOnly={isexcutionSuccessorFailed?true:false}/>
                                        </div>}
                                        {item.ui_type == dataModelInputTypeEnum.Dropdown && !item.path.includes(".guiunit") && <div className={!Object.keys(cellData?.row?.original).includes("value") && !Object.keys(cellData?.row?.original).includes("guiunit") ? classes.singleDropDown : classes.dropdownProperty}>
                                            <HvDropdown
                                                disabled={(currentExecutingStatus || props.isProjectArchived) ? true : type == 'input' && !item.isEnabled}
                                                readOnly={props.isProjectArchived || isexcutionSuccessorFailed ? true : type != 'input' && !item.isEnabled}
                                                value={item.value}
                                                title={item.value}
                                                values={item.options.map(option => {
                                                    return { label: option, selected: option === item.value }
                                                })}
                                                classes={{
                                                    rootList: classes.dropdownListContainerInner
                                                }}
                                                hasTooltips={true}
                                                disablePortal={false}
                                                onChange={(e) => {
                                                    const value = e.label;
                                                    updateModel(item.path + '.value', value, false, item.rules);                                                   
                                                    handleIsDirty();
                                                }}
                                            />
                                        </div>}
                                    </div>
                                )
                            })}
                            {Object.keys(cellData?.row?.original).includes("value") && cellData?.row?.original?.props.map((item, index) => {
                                return (
                                    <div className={!hasBinding(item) ? classes.inputInlineEdit : classes.inputInlineBinding } key={index}>
                                        {item.ui_type == dataModelInputTypeEnum.Textbox &&
                                        <>
                                            {(!props.isProjectArchived || hasBinding(item)) && props.type !== OUTPUT &&
                                                <>
                                                {!hasBinding(item) ? 
                                                    (<HvButton
                                                        category="ghost"
                                                        className={`${classes.bindingBtnStyle} ${(currentExecutingStatus || item?.value_type !== FLOAT || !item.isEnabled) ? classes.opacityClass : ""}`}
                                                        startIcon={<img src={ICONS.BIND} />}
                                                        disabled={currentExecutingStatus || item?.value_type !== FLOAT || !item.isEnabled || isexcutionSuccessorFailed}
                                                        onClick = {()=>{handleBinidngBtnClick(item, cellData)}}
                                                    >
                                                    </HvButton>)
                                                    :(
                                                        <>
                                                        { item.binding?.path && (<HvTooltip
                                                            className={`${classes.bindingStyle} ${classes.bindingBtnStyle}`}
                                                            title={ 
                                                                <HvTypography>
                                                                    {boundedPathValue(item)}
                                                                </HvTypography> 
                                                            }>
                                                            <HvTypography variant="link"
                                                                onClick={(e)=>{handleBindNavigation(e, item)}} 
                                                                onContextMenu={(event)=>{ 
                                                                    if(!isexcutionSuccessorFailed){ handleBindingRightClick(event, cellData, item)}}}>
                                                                {AMPERSAND}</HvTypography>
                                                        </HvTooltip>)}
                                                        {item?.isVectorGenerated && 
                                                        (<HvBadge
                                                            category="ghost"
                                                            className={`${item?.value_type !== FLOAT ? "" : ""} ${classes.vectoriconStyle}` }
                                                            icon={<img src={ICONS.VECTORGENERATED} />}
                                                            disabled={item?.value_type !== FLOAT}
                                                        >
                                                        </HvBadge>)}
                                                        </>
                                                    )}
                                                    {

                                                    }
                                                </>
                                            }
                                            <div className={props.type===OUTPUT?!Object.keys(cellData?.row?.original).includes("guiunit")?classes. singleOutTextbox:classes.outputProperty : !Object.keys(cellData?.row?.original).includes("guiunit")? classes.singleTextbox:classes.inputProperty}>
                                                <>
                                                    {!hasBinding(item) ?  
                                                    (<HvTooltip
                                                        title={ 
                                                            item.value?.toString()?.length > MAX_CHAR_CTRL_PANAL_INPUT ?
                                                            <HvTypography>
                                                             {checkVector(item)}
                                                            </HvTypography> : ''
                                                        }
                                                        >
                                                            <div>
                                                            <HvInput
                                                                className={classes.modelInputStyle}
                                                                classes={{input: classes.outputStyle}}
                                                                disabled={(currentExecutingStatus || props.isProjectArchived) ? true : type === 'input' && !item.isEnabled}
                                                                readOnly={props.isProjectArchived || isexcutionSuccessorFailed ? true : type != 'input' && !item.isEnabled}

                                                                value={checkVector(item)}
                                                                onChange={(e) => {
                                                                    const value = e.target.value;
                                                                    updateModel(item.path + '.value', value);
                                                                    handleIsDirty();
                                                                }}
                                                                onBlur={(e) => {
                                                                    if(props.type !== OUTPUT) {
                                                                        const value = e.target.value;
                                                                        updateModel(item, value, true);
                                                                    }                                                    
                                                                }}
                                                                disableClear={true}
                                                                endAdornment={<DropRightXS className={classes.inputEditIconStyle} onClick={() => {
                                                                    props.handleEditTextClick(item,cellData?.row?.original.displayName);
                                            
                                                                }} />}
                                                            />
                                                        </div>    
                                                    </HvTooltip>):
                                                    item?.isVectorGenerated ? (<div className={classes.vectoroutputStyle}>
                                                        <HvInput
                                                            className={classes.modelInputStyle}
                                                            classes={{input: classes.outputStyle}}
                                                            readOnly={true}
                                                            value={boundedValue(item)}
                                                            endAdornment={<DropRightXS className={classes.inputEditIconStyle} onClick={() => {
                                                                props.handleEditTextClick({...item,isEnabled:false});
                                                            }} />}
                                                        />
                                                    </div>) :
                                                    (<HvTypography variant="link" className={classes.bindingStyle}>
                                                        <HvOverflowTooltip data={boundedValue(item)} />
                                                    </HvTypography>)}
                                                </>
                                            </div>
                                        </>
                                        }
                                    </div>
                                )
                            })}
                            {Object.keys(cellData?.row?.original).includes("guiunit") ? cellData?.row?.original?.props.map((item, index) => {
                                return (
                                    <div className={classes.inputInlineEdit} key={index}>
                                        {item.ui_type == dataModelInputTypeEnum.Dropdown  && item.path.includes(".guiunit") && <div className={classes.dropdownProperty}>
                                            {
                                                props.type === OUTPUT ? 
                                                <HvTooltip title={<HvTypography>{item.value}</HvTypography>}>
                                                    <HvTypography className={classes.outputArea} nowrap={true}>{item.value}</HvTypography>
                                                </HvTooltip> 
                                                :
                                                <HvDropdown
                                                disabled={(currentExecutingStatus || props.isProjectArchived) ? true : type == 'input' && !item.isEnabled}
                                                readOnly={props.isProjectArchived || isexcutionSuccessorFailed? true : type != 'input' && !item.isEnabled}
                                                title={item.value}
                                                value={cellData?.row?.original?.value?.binding?.targetUnitValue ? cellData?.row?.original?.value?.binding?.targetUnitValue : item.value}
                                                values={item.options.map(option => {
                                                    const unitVal = cellData?.row?.original?.value?.binding?.targetUnitValue;
                                                    if(unitVal){
                                                        return { label: option, selected: option === unitVal }
                                                    }else{
                                                        return { label: option, selected: option === item.value }
                                                    }
                                                })}
                                                classes={{
                                                    rootList: classes.dropdownListContainerInner
                                                }}
                                                hasTooltips={true}
                                                disablePortal={false}
                                                onChange={(e) => {
                                                    const value = e.label;
                                                    if(cellData?.row?.original?.value?.binding){
                                                     const bCompletePath = `${cellData?.row?.original?.value?.path}.binding`;
                                                     const sPath = bCompletePath.split(".");updateBindingDataInJson(sPath, t("targetUnitValue"), value); 
                                                }
                                                    updateModel(item.path + '.value', value, false, item.rules);
                                                    handleIsDirty();
                                                }}
                                            />
                                            }
                                            
                                        </div>}
                                    </div>
                                )
                            }):<div className={props.type !== OUTPUT ? classes.unitSpace : ''}></div>}
                        </HvStack>
                    </>
                );
            }
        }),
        hvTextColumn({
            id: "secundaryActions",
            variant: "actions",
            style: { minWidth: props.type === OUTPUT ? 0 : 30, paddingLeft: "2px", display:props.type === OUTPUT ? "none" : "revert" },
            Cell: (cellData) => {
                return (
                    <>
                        {props.type !== OUTPUT &&
                            <>
                                {(cellData.row.original.isErrorMessages && cellData.row.original.isErrorMessages.length)? <HvTooltip title={getToolTip(cellData.row.original.isErrorMessages)}>
                                    <img className={classes.linkImg} src={ICONS.WARNINGTRIANGLE} />
                                </HvTooltip> :""
                                }
                            </>
                        }
                    </>
                );
            },
        }),

    ];

    const handleSnackClose = (event, reason) => {
        if (reason === CLICK_AWAY) return;
        setOpenSnack(false);
    };

    const columns = useMemo(() => tableRowsColumns(), [props.executionStatus]);
    return {
        columns, data, openDataBindingDialog, setOpenDataBindingDialog, handleDataBinding, unitValue, setUnitValue, title, boundDataCallBack, handleSnackClose, openSnack, variant,
        snackMessage, anchorEl, setAnchorEl, bindingItemData, sourceNodeName, setBindingItemData, setSourceNodeName, boundedPath, handleIsDirty
    };
};

export default useDataModelTable;