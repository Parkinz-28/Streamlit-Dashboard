import React, { useState, useMemo } from "react";
import { HvButton, HvCheckBox, HvDropdown, HvInput, HvStack, hvTextColumn } from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import { Drag, DropRightXS } from "@hitachivantara/uikit-react-icons"
import { dataModelInputTypeEnum } from "../../../core/enums";
import { ICONS } from "../../../assets/icons/icons";

const useDataModelTable = (props, classes) => {
    const { t } = useTranslation();

    const { tableData, updateModel } = props;
    const [data, setData] = useState(tableData ?? []);

    const inputRowsColumns = () => [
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
            Cell: () => {
                return (
                    <>
                        <img className={classes.WarningImg} src={ICONS.ADDLINK} />
                        <img className={classes.linkImg} src={ICONS.LINKBROKEN} />
                    </>
                );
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
    const outputRowsColumns = () => [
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
          Header: "Description",
          accessor: "description",
          cellType: "alpha-numeric",
          Cell: (cellData) => {
            return (
              <>
                <HvStack
                  item
                  direction="row"
                  spacing={0}
                  className={classes.rightBase}
                >
                  {cellData.row.original.props.map((prop) => {
                    return (
                      <div>
                        {prop.ui_type == dataModelInputTypeEnum.checkBox && (
                          <div>
                            <HvCheckBox checked disabled={!prop.isEnabled} />
                          </div>
                        )}
                        {prop.ui_type == dataModelInputTypeEnum.Textbox && (
                          <div className={classes.inputProperty}>
                            <HvInput
                              disabled={!prop.isEnabled}
                              readOnly
                              value={prop.value}
                              placeholder={t("TextAreaPlaceHolder")}
                              onChange={(e) => {
                                const value = e.target.value;
                                updateModel(prop.path, value);
                              }}
                            />
                          </div>
                        )}
                        {prop.ui_type == dataModelInputTypeEnum.Dropdown && (
                          <div className={classes.dropdownProperty}>
                            <HvDropdown
                              disabled={!prop.isEnabled}
                              readOnly
                              value={prop.value}
                              values={prop.options.map((option) => {
                                return {
                                  label: option,
                                  selected: option === prop.value,
                                };
                              })}
                              classes={{
                                rootList: classes.dropdownListContainerInner,
                              }}
                              hasTooltips={true}
                              onChange={(e) => {
                                const value = e.label;
                                updateModel(prop.path, value);
                              }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </HvStack>
              </>
            );
          },
        }),
      ];
    const columns = useMemo(() => {
        if (props.type === "output") {
          return outputRowsColumns();
        } else {
          return inputRowsColumns();
        }
      }, []);

    return { columns, data };
};

export default useDataModelTable;