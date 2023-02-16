import React, { useState, useMemo } from "react";
import { HvTypography, HvTooltip, HvButton, HvCheckBox, HvDropdown, HvInput, HvStack, hvTextColumn } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import { Drag, DropRightXS } from "@hitachivantara/uikit-react-icons"
import { dataModelInputTypeEnum } from "../../../core/enums";
import { ICONS } from "../../../assets/icons/icons";
import { OUTPUT, MAX_CHAR_CTRL_PANAL_INPUT } from "../../../core/constants";
import Tooltip from "@hitachivantara/uikit-react-core/dist/Tooltip";

const useDataModelTable = (props, classes) => {
    const { t } = useTranslation();
    const { tableData, updateModel } = props;
    const [data, setData] = useState(tableData ?? []);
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
            style: { minWidth: 160, paddingLeft: "23px" },
            Cell: (cellData) =>{ 
                return(
                <Tooltip title={<HvTypography>{cellData?.row?.original?.description}</HvTypography>} style={{width: "160px"}}>
                    <HvTypography>{cellData.row.original.displayName}</HvTypography>
                </Tooltip>
                )
            }
        }),
        hvTextColumn({
            Header: "Description",
            accessor: "description",
            cellType: "alpha-numeric",
            Cell: (cellData) => {
                {{console.log(cellData.row.original)}}
                return (
                    <>
                        <HvStack item direction="row" spacing={0} className={classes.rightBase}>
                        {cellData.row.original.props.map((item, index) => {
                               return (
                                   <div className={classes.inputInlineEdit} key={index}>
                                    {item.ui_type == dataModelInputTypeEnum.Checkbox && <div className={
                                        !Object.keys(cellData.row.original).includes("value")&& !Object.keys(cellData.row.original).includes("guiunit")?classes.checkBox:classes.checkBoxProperty}>
                                            <HvCheckBox checked disabled={!item.isEnabled} />
                                        </div>}
                                      {item.ui_type == dataModelInputTypeEnum.Dropdown && item.path.endsWith("dat")  && <div className={  !Object.keys(cellData.row.original).includes("value")&& !Object.keys(cellData.row.original).includes("guiunit")?classes.singleDropDown:classes.dropdownProperty}>
                                           <HvDropdown
                                               readOnly = {!item.isEnabled}
                                               value={item.value}
                                               values={item.options.map(option => {
                                                   return { label: option, selected: option === item.value }
                                               })}
                                               classes={{
                                                   rootList: classes.dropdownListContainerInner
                                               }}
                                               hasTooltips={true}
                                               onChange={(e) => {
                                                   const value = e.label;
                                                   updateModel(item.path, value);
                                               }}
                                           />
                                       </div>}
                                       </div>
                               )
                           })} 
                            {Object.keys(cellData.row.original).includes("value") && cellData.row.original.props.map((item, index) => {
                                return (
                                    <div className={classes.inputInlineEdit} key={index}>
                                        {item.ui_type == dataModelInputTypeEnum.Textbox && <div className={props.type===OUTPUT?!Object.keys(cellData.row.original).includes("guiunit")?classes. singleOutTextbox:classes.outputProperty : !Object.keys(cellData.row.original).includes("guiunit")? classes.singleTextbox:classes.inputProperty}>
                                        <HvTooltip
                                            title={ 
                                                item.value?.toString()?.length > MAX_CHAR_CTRL_PANAL_INPUT ?
                                                <HvTypography>
                                                {item.value}
                                                </HvTypography> : ''
                                            }
                                            >
                                            <HvInput
                                                className={classes.modelInputStyle}
                                                readOnly = {!item.isEnabled}
                                                
                                                value={item.value}
                                                placeholder={t('TextAreaPlaceHolder')}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    updateModel(item.path, value);
                                                }}
                                                disableClear={true}
                                                endAdornment={<DropRightXS className={classes.inputEditIconStyle} onClick={() => {
                                                    props.handleEditTextClick(item.path, item);
                                                }} />}
                                            />
                                        </HvTooltip>
                                        </div>}
                                    </div>
                                )
                            })} 
                            {Object.keys(cellData.row.original).includes("guiunit") && cellData.row.original.props.map((item, index) => {
                               
                               return (
                                   <div className={classes.inputInlineEdit} key={index}>
                                       {item.ui_type == dataModelInputTypeEnum.Dropdown && !item.path.endsWith("dat") && <div className={classes.dropdownProperty}> 
                                           <HvDropdown
                                               readOnly = {!item.isEnabled}
                                               value={item.value}
                                               values={item.options.map(option => {
                                                   return { label: option, selected: option === item.value }
                                               })}
                                               classes={{
                                                   rootList: classes.dropdownListContainerInner
                                               }}
                                               hasTooltips={true}
                                                disablePortal={true}
                                               onChange={(e) => {
                                                   const value = e.label;
                                                   updateModel(item.path, value);
                                               }}
                                           />
                                       </div>}
                                   </div>
                               )
                           })}
                        </HvStack>
                    </>
                );
            }
        }),
        hvTextColumn({
            id: "secundaryActions",
            variant: "actions",
            style:{ minWidth: props.type === OUTPUT?0:30 , paddingLeft: "1px", display: props.type === OUTPUT?"none":"revert"},
            Cell: () => {
                return (
                      <>
                      {props.type !== OUTPUT &&
                      <>
                        <img className={classes.linkImg} src={ICONS.WARNINGTRIANGLE} style={{visibility:"hidden"}}/>
                        </>
                    }
                      </>
                );
            },
        }),

    ];
    const columns = useMemo(() => tableRowsColumns(), []);

    return { columns, data };
};

export default useDataModelTable;