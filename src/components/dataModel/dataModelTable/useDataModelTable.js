import React, { useState, useMemo } from "react";
import { HvButton, HvCheckBox, HvDropdown, HvInput, HvStack, hvTextColumn, HvTypography } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import { Drag, DropRightXS } from "@hitachivantara/uikit-react-icons"
import { dataModelInputTypeEnum } from "../../../core/enums";
import { ICONS } from "../../../assets/icons/icons";

const useDataModelTable = (props, classes) => {
    const { t } = useTranslation();

    const { tableData, updateModel, type } = props;
    const [data, setData] = useState(tableData ?? []);
    const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
    const [unitValue, setUnitValue] = useState([]);
    const [title, setTitle] = useState("");
    const [boundResult, setBoundResult] = useState({});
    const [selectedCellId, setSelectedCellId] = useState(null);

    const handleDataBinding = () => {
        setOpenDataBindingDialog(true);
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
            style: { minWidth: 120, paddingLeft: "23px" },
        }),
        hvTextColumn({
            Header: "link",
            variant: "Checkbox",
            cellType: "alpha-numeric",
            style: { minWidth: 120, paddingLeft: "23px" },
            Cell: (cellData) => {
                return (
                    <>
                        <img className={classes.WarningImg} src={ICONS.ADDLINK} />
                        <img className={classes.linkImg} src={ICONS.LINKBROKEN} />
                        {/* {type == 'input' &&
                            <img className={classes.WarningImg} src={ICONS.BIND} onClick={() => {
                                handleDataBinding();
                                setTitle(cellData.cell.row.original.displayName);
                                cellData.cell.row.original.guiunit.options.map((val, index) => {
                                    setUnitValue(prevValue => [...prevValue, { id: index, label: val, selected: index === 0 && true }]);
                                });
                            }} />
                        } */}
                    </>
                );
            }
        }),
        hvTextColumn({
            Header: "boundBtn",
            variant: "Checkbox",
            cellType: "alpha-numeric",
            style: {
                borderLeft: "none",
                width: 60,
                maxWidth: 60,
            },
            Cell: (cellData) => {
                return (
                    <>
                        {type == 'input' && <div className={classes.bindingBtnStyle}>
                            {/* {console.log(Object.keys(boundResult).length !== 0 && selectedCellId === cellData.cell.row.id, boundResult, selectedCellId, cellData.cell.row.id)} */}
                            {Object.keys(boundResult).length !== 0 && selectedCellId === cellData.cell.row.id ?
                                (
                                    <HvTypography variant="vizText" customIcon={<img src={ICONS.BINDTITLE} />} > Data Bounded</HvTypography>
                                ) : (<HvButton
                                    category="ghost"
                                    startIcon={<img src={ICONS.BIND} />}
                                    onClick={() => {
                                        handleDataBinding();
                                        setSelectedCellId(cellData.cell.row.id);
                                        setTitle(cellData.cell.row.original.displayName);
                                        cellData.cell.row.original.guiunit.options.map((val, index) => {
                                            setUnitValue(prevValue => [...prevValue, { id: index, label: val, selected: index === 0 && true }]);
                                        });
                                    }}
                                >
                                </HvButton>)}

                        </div>}
                    </>
                );
            },
        }),
        hvTextColumn({
            Header: "Description",
            accessor: "description",
            cellType: "alpha-numeric",
            Cell: (cellData) => {
                return (
                    <>
                        <HvStack item direction="row" spacing={0} className={classes.rightBase}>
                            {cellData.row.original.props.map((item, index) => {
                                return (
                                    <div className={classes.inputInlineEdit} key={index}>
                                        {item.ui_type == dataModelInputTypeEnum.checkBox && <div className={classes.checkBoxProperty}>
                                            <HvCheckBox checked disabled={!item.isEnabled} />
                                        </div>}
                                        {item.ui_type == dataModelInputTypeEnum.Textbox && <div className={classes.inputProperty}>
                                            <HvInput
                                                className={classes.modelInputStyle}
                                                disabled={!item.isEnabled}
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
                                        </div>}
                                        {item.ui_type == dataModelInputTypeEnum.Dropdown && <div className={classes.dropdownProperty}>
                                            <HvDropdown
                                                disabled={!item.isEnabled}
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

                        </HvStack>
                    </>
                );
            }
        }),
        hvTextColumn({
            id: "secundaryActions",
            variant: "actions",
            style: { minWidth: 90, paddingLeft: "23px" },
            Cell: () => {
                return (
                    <>
                        <img className={classes.WarningImg} src={ICONS.LINKBROKEN} />
                        <img className={classes.linkImg} src={ICONS.WARNINGTRIANGLE} />
                    </>
                );
            },
        }),

    ];

    const columns = useMemo(() => tableRowsColumns(), []);

    return { columns, data, openDataBindingDialog, setOpenDataBindingDialog, handleDataBinding, unitValue, setUnitValue, title, setBoundResult };
};

export default useDataModelTable;