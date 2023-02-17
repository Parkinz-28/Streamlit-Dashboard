import React, { useState, useMemo } from "react";
import { HvButton, HvCheckBox, HvDropdown, HvInput, HvStack, hvTextColumn, HvTypography, HvOverflowTooltip, HvTooltip } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import { Drag, DropRightXS } from "@hitachivantara/uikit-react-icons"
import { dataModelInputTypeEnum } from "../../../core/enums";
import { ICONS } from "../../../assets/icons/icons";
import { OUTPUT, ERROR, CLICK_AWAY, VECTOR, MAX_CHAR_CTRL_PANAL_INPUT, INPUT } from "../../../core/constants";
import { checkInputType } from "../../../core/utilities/valueTypeValidation";

const useDataModelTable = (props, classes) => {
    const { t } = useTranslation();
    const { tableData, updateModel, type } = props;
    const [data, setData] = useState(tableData ?? []);
    const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
    const [unitValue, setUnitValue] = useState([]);
    const [title, setTitle] = useState("");
    const [boundResult, setBoundResult] = useState({});
    const [selectedCellId, setSelectedCellId] = useState(null);
    const [boundedPath, setBoundedPath] = useState({});
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState('default');
    const [snackMessage, setSnackMessage] = useState('');

    const boundDataCallBack = (data, path) => {
        const value = data.boundValue ? data.boundValue : null;
        const boundValue = `@${path}(${value} ${data.unit})`;
        updateModel(boundedPath, value);
        updateModel(boundedPath, boundValue, 'binding_expression');
    }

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
            style: { minWidth: 80, paddingLeft: "10px", marginRight: 1 },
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
                                        {
                                            item.ui_type == dataModelInputTypeEnum.Textbox &&
                                            <>
                                                {type == INPUT && <div>
                                                    {item.binding_expression === "" ?
                                                        (<HvButton
                                                            category="ghost"
                                                            className={classes.bindingBtnStyle}
                                                            startIcon={<img src={ICONS.BIND} />}
                                                            onClick={() => {
                                                                if (checkInputType(item.value) == VECTOR) {
                                                                    setVariant(ERROR);
                                                                    setSnackMessage(t("BindingDataTypeErrorMsg"));
                                                                    setOpenSnack(true);
                                                                } else {
                                                                    setBoundedPath(item.path)
                                                                    handleDataBinding();
                                                                    setSelectedCellId(cellData.cell.row.id);
                                                                    setTitle(cellData.cell.row.original.displayName);
                                                                    cellData.cell.row.original.guiunit.options.map((val, index) => {
                                                                        setUnitValue(prevValue => [...prevValue, { id: index, label: val, selected: index === 0 && true }]);
                                                                    });
                                                                }
                                                            }}
                                                        >
                                                        </HvButton>) : (
                                                            <HvTypography variant="link" className={classes.bindingStyle}>
                                                                <HvOverflowTooltip data={item.binding_expression.replace(/null/g, "--")} />
                                                            </HvTypography>
                                                        )}
                                                </div>}
                                                <div className={type == INPUT && item.binding_expression !== "" ? classes.inputBindingPro : type == INPUT ? classes.inputBindingProperty : classes.inputProperty}>
                                                    {item.binding_expression === "" ?
                                                        (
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
                                                                    readOnly={!item.isEnabled}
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
                                                            </HvTooltip>) : (<HvTypography variant="link" className={classes.linkStyle}>
                                                                <HvOverflowTooltip data={item.value} />
                                                            </HvTypography>)}
                                                </div>
                                            </>
                                        }
                                        {
                                            item.ui_type == dataModelInputTypeEnum.Dropdown && <div className={classes.dropdownProperty}>
                                                <HvDropdown
                                                    readOnly={!item.isEnabled}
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
                                            </div>
                                        }
                                    </div >
                                )
                            })}

                        </HvStack >
                    </>
                );
            }
        }),
        hvTextColumn({
            id: "secundaryActions",
            variant: "actions",
            style: { minWidth: props.type === OUTPUT ? 0 : 20, paddingLeft: "2px" },
            Cell: () => {
                return (
                    <>
                        {props.type !== OUTPUT &&
                            <>
                                <img className={classes.linkImg} src={ICONS.WARNINGTRIANGLE} />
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

    const columns = useMemo(() => tableRowsColumns(), []);
    return {
        columns, data, openDataBindingDialog, setOpenDataBindingDialog, handleDataBinding, unitValue, setUnitValue, title, boundDataCallBack, handleSnackClose, openSnack, variant,
        snackMessage,
    };
};

export default useDataModelTable;