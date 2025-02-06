import React, { useState, useRef, useEffect } from "react";
import {
  HvTableHead,
  HvTableHeader,
  HvTableRow,
  HvButton,
  HvDropDownMenu,
  HvTypography,
  HvStack,
  theme,
} from "@hitachivantara/uikit-react-core";
import { Edit, Delete, Up, Down } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { columns } from "../../components/constants";
import { css } from "@emotion/react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import useSnackBarService from "@core/utilities/useSnackBarService";
import CreateEditGroupView from "@pages/studyManagement/groupManagement/components/dialogs/createEditGroupView";
import DeleteGroupView from "@pages/studyManagement/groupManagement/components/dialogs/deleteGroupView";

const styles = {
  parentCell: css({
    paddingLeft: "8px",
  }),
  customRowHeight: css({
    height: "32px !important",
  }),
  rootTableHeaderAlign: css({
    paddingLeft: 5,
    height: "32px !important",
    "& .HvTableRow-head .HvTableRow-variantListHead": {
      height: "32px !important",
    }
  }),
};

function GroupHeaderRow({ group, expanded, setExpanded, onMoveGroup }) {
  const { t } = useTranslation();

  const [showDeleteGroupConfirmation, setShowDeleteGroupConfirmation] = useState(false);
  const [showGroupActionDialog, setShowGroupActionDialog] = useState(null);
  const { displayErrorSnackBar } = useSnackBarService();
  const tableHeaderRef = useRef(null);
  const tableHeaderNameRef = useRef(null);

  useEffect(() => {
    if (tableHeaderRef.current) {
      const headerContent = tableHeaderRef.current.querySelector(".HvTableHeader-headerContent");
      if (headerContent) {
        headerContent.style.display = "flex";
        headerContent.style.justifyContent = "flex-end";
        headerContent.style.alignItems = "center";
      }
    }
    if (tableHeaderNameRef.current) {
      const headerContent = tableHeaderNameRef.current.querySelector(".HvTableHeader-root");
      if (headerContent) {
        headerContent.style.paddingLeft = "0px";
      }
    }
  }, []);

  const handleGroupActions = (action) => {
    switch (action) {
      case "edit":
        setShowGroupActionDialog({ isEdit: true });
        break;
      case "delete":
        if (group?.children.length > 0) {
          displayErrorSnackBar(t("SnackBar.GroupDeletionError"));
        } else {
          setShowDeleteGroupConfirmation(true);
        }
        break;
    }
  };

  const renderCellValue = (column, value, isGroupInAllStudies) => {
    if (column.accessor === "name" && isGroupInAllStudies === null) {
      return (
        <>
          {value}{" "}
          <HvTypography variant="placeholderText" style={{ display: "inline" }}>
            {t("StudyManagement.AvailableForStudies")}
          </HvTypography>
        </>
      );
    }
    return value;
  };

  const groupDropdownOptions = [
    { id: "edit", label: t("StudyManagement.EditGroupLabel"), icon: <Edit /> },
    { id: "delete", label: t("StudyManagement.DeleteGroupLabel"), icon: <Delete color={[theme.colors.brand, theme.colors.secondary]} /> },
  ];
  const isGroupInAllStudies = group.studyId === null;

  return (
    <>
      <HvTableHead>
        <HvTableRow className={styles.customRowHeight} ref={tableHeaderNameRef}>
          {columns.map((column) => (
            <HvTableHeader
              key={column.accessor}
              classes={{
                root: styles.rootTableHeaderAlign,
              }}
            >
              {renderCellValue(column, group[column.accessor], group.studyId)}
            </HvTableHeader>
          ))}
          <HvTableHeader ref={tableHeaderRef}>
            <HvStack direction="row">
              {!isGroupInAllStudies && (
                <>
                  <HvDropDownMenu
                    id="dropdown-menu-parent"
                    onClick={(_, item) => handleGroupActions(item.id)}
                    dataList={groupDropdownOptions}
                    keepOpened={false}
                  />
                  <HvButton
                    variant="secondaryGhost"
                    onClick={() => onMoveGroup(group.id, "up")}
                    icon
                  >
                    <img alt="" src={ICONS.UPARROW} />
                  </HvButton>
                  <HvButton
                    variant="secondaryGhost"
                    onClick={() => onMoveGroup(group.id, "down")}
                    icon
                  >
                    <img alt="" src={ICONS.DOWNARROW} />
                  </HvButton>
                </>
              )}
              <HvButton
                variant="secondaryGhost"
                onClick={() => setExpanded(!expanded)}
                icon
              >
                {expanded ? <Up /> : <Down />}
              </HvButton>
            </HvStack>
          </HvTableHeader>
        </HvTableRow>
      </HvTableHead>
      {showDeleteGroupConfirmation && (
        <DeleteGroupView
          onClose={() => setShowDeleteGroupConfirmation(false)}
          groupId={group.id}
        />
      )}
      {showGroupActionDialog && (
        <CreateEditGroupView
          onClose={() => setShowGroupActionDialog(null)}
          isEdit={showGroupActionDialog.isEdit}
          groupDetails={{
            groupId: group.id,
            groupName: group.name
          }}
        />
      )}
    </>
  );
}

GroupHeaderRow.propTypes = {
  group: PropTypes.object,
  onMoveGroup: PropTypes.func,
  expanded: PropTypes.bool,
  setExpanded: PropTypes.func,
};

export default React.memo(GroupHeaderRow);