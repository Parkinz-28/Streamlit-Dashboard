import React, { useState, useMemo } from "react";
import { HvButton, HvCheckBox, HvDropdown, HvDropDownMenu, HvInput, HvStack, hvTextColumn } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import { Delete, Edit, Duplicate, Drag } from "@hitachivantara/uikit-react-icons"
import { EDIT, DUPLICATE, DELETE } from "../../../../../../../../core/constants";
import { dataModelInputTypeEnum } from "../../../../../../../../core/enums";


const useDataModelParametersTable = (props, classes) => {
    const { t } = useTranslation();

    const { tableData } = props;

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
            accessor: "display_name",
            variant: "Checkbox",
            style: { minWidth: 300, paddingLeft: "23px" },
        }),
        hvTextColumn({
            Header: "Severity",
            accessor: "system_name",
            cellType: "alpha-numeric",
            Cell: (cellData) => {
                return (
                    <>
                        <HvStack item direction="row" spacing={0} className={classes.rightBase}>
                            {cellData.row.original.props.map(prop => {
                                return (
                                    <div>
                                        {prop.prop_type == dataModelInputTypeEnum.checkBox && <div style={{ marginLeft: "5px" }}>
                                            <HvCheckBox checked disabled />
                                        </div>}
                                        {prop.prop_type == dataModelInputTypeEnum.Number && <div className={classes.inputProperty}>
                                            <HvInput
                                                disabled
                                                disableClear
                                                placeholder={t('TextAreaPlaceHolder')}
                                            />
                                        </div>}
                                        {prop.prop_type == dataModelInputTypeEnum.dropdown && <div className={classes.dropdownProperty}>
                                            <HvDropdown
                                                disabled
                                                values={prop.options.map(option => {
                                                    return { id: option, label: option }
                                                })}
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
            style: { width: 32, },
            Cell: () => {
                return (
                    <HvDropDownMenu
                        keepOpened={false}
                        placement="left"
                        className={classes.actionsDropdown}
                        onClick={(e, item) => alert(item.label)}
                        dataList={[
                            { id: "edit", label: EDIT, icon: <Edit /> },
                            { id: "duplicate", label: DUPLICATE, icon: <Duplicate /> },
                            { id: "delete", label: DELETE, icon: <Delete /> },
                        ]}
                    />
                );
            },
        }),

    ];

    const columns = useMemo(() => tableRowsColumns(), []);

    return { columns, data };
};

export default useDataModelParametersTable;